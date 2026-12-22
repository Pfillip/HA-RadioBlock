"""Images: the cover of what a stream sends right now (the replacement song while one runs), and of the party's song.

RadioBlock looks covers up by itself ahead of time and says in the station status whether it has one
(`out_title`, `out_cover`); this entity only fetches what is already on disk."""
from __future__ import annotations

import re

from homeassistant.components.image import ImageEntity
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.util import dt as dt_util

from . import RadioBlockConfigEntry
from .api import RadioBlockError
from .entity import PartyEntity, StationEntity, track_stations

SONG = re.compile(r"\S\s+[-–]\s+\S")


class CoverImage(StationEntity, ImageEntity):
    _attr_content_type = "image/jpeg"
    _attr_icon = "mdi:album"

    def __init__(self, coordinator, sid, hass: HomeAssistant):
        StationEntity.__init__(self, coordinator, sid, "cover")
        ImageEntity.__init__(self, hass)
        self._title: str | None = None
        self._want: tuple[str | None, bool] | None = None
        self._bytes: bytes | None = None

    def _wanted(self) -> tuple[str | None, bool]:
        """(title sent now, whether RadioBlock has its cover); a cover found later changes the second part."""
        s = self.station
        t = s.get("out_title") or None
        return (t if t and SONG.search(t) else None), s.get("out_cover") is True

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        self._check()

    @callback
    def _handle_coordinator_update(self) -> None:
        self._check()
        super()._handle_coordinator_update()

    @callback
    def _check(self) -> None:
        want = self._wanted()
        if want != self._want:
            self._want = want
            self._title = want[0]
            self.coordinator.config_entry.async_create_background_task(
                self.hass, self._load(want), f"radioblock cover {self.sid}")

    async def _load(self, want: tuple[str | None, bool]) -> None:
        title, has = want
        data = None
        if title and has:
            try:
                data = await self.coordinator.api.cover(title)
            except RadioBlockError:
                data = None
        if want != self._want:                       # the song changed meanwhile
            return
        self._bytes = data
        self._attr_image_last_updated = dt_util.utcnow()
        self.async_write_ha_state()

    async def async_image(self) -> bytes | None:
        return self._bytes

    @property
    def extra_state_attributes(self):
        return {"title": self._title, "has_cover": self._bytes is not None}


class PartyCover(PartyEntity, ImageEntity):
    """The cover of the party's song now. RadioBlock looks it up once and keeps it."""
    _attr_content_type = "image/jpeg"
    _attr_icon = "mdi:album"

    def __init__(self, coordinator, hass: HomeAssistant):
        PartyEntity.__init__(self, coordinator, "party_cover")
        ImageEntity.__init__(self, hass)
        self._title: str | None = None
        self._bytes: bytes | None = None

    def _wanted(self) -> str | None:
        p = self.party
        t = (p.get("now") or {}).get("title") if p.get("running") else None
        return t if t and SONG.search(t) else None

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        self._check()

    @callback
    def _handle_coordinator_update(self) -> None:
        self._check()
        super()._handle_coordinator_update()

    @callback
    def _check(self) -> None:
        want = self._wanted()
        if want != self._title:
            self._title = want
            self.coordinator.config_entry.async_create_background_task(
                self.hass, self._load(want), "radioblock party cover")

    async def _load(self, title: str | None) -> None:
        data = None
        if title:
            try:
                data = await self.coordinator.api.cover(title, cached=False)
            except RadioBlockError:
                data = None
        if title != self._title:
            return
        self._bytes = data
        self._attr_image_last_updated = dt_util.utcnow()
        self.async_write_ha_state()

    async def async_image(self) -> bytes | None:
        return self._bytes

    @property
    def extra_state_attributes(self):
        return {"title": self._title, "has_cover": self._bytes is not None}


async def async_setup_entry(hass: HomeAssistant, entry: RadioBlockConfigEntry, async_add_entities: AddEntitiesCallback) -> None:
    c = entry.runtime_data.stations
    track_stations(c, async_add_entities, lambda sid: [CoverImage(c, sid, hass)])
    if entry.runtime_data.party.data is not None:
        async_add_entities([PartyCover(entry.runtime_data.party, hass)])
