"""Binary sensors: ad running, news, your song playing, stream connected."""
from __future__ import annotations

from datetime import timedelta

from homeassistant.components.binary_sensor import BinarySensorDeviceClass, BinarySensorEntity
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.util import dt as dt_util

from . import RadioBlockConfigEntry
from .entity import StationEntity, track_stations


class StationBinary(StationEntity, BinarySensorEntity):
    def __init__(self, coordinator, sid, key, field, *, icon=None, device_class=None, category=None):
        super().__init__(coordinator, sid, key)
        self._field = field
        self._attr_icon = icon
        self._attr_device_class = device_class
        self._attr_entity_category = category

    @property
    def is_on(self):
        return bool(self.station.get(self._field))


class AdBinary(StationBinary):
    _started: tuple[int | None, str | None] = (None, None)

    def _started_at(self, ad: dict) -> str | None:
        """Wall-clock start of the ad you hear (stream time -> now minus its age); fixed per ad, so the
        attribute does not change on every poll."""
        if not ad or ad.get("start") is None or self.station.get("listen_time") is None:
            return None
        if self._started[0] != ad.get("id"):
            age = max(0.0, float(self.station["listen_time"]) - float(ad["start"]))
            self._started = (ad.get("id"), (dt_util.utcnow() - timedelta(seconds=round(age))).isoformat(timespec="seconds"))
        return self._started[1]

    @property
    def extra_state_attributes(self):
        ad = self.station.get("current_ad") or {}
        rep = self.station.get("replacement") or {}
        return {"started": self._started_at(ad), "source": ad.get("source"), "kind": ad.get("kind"),
                "replacement": rep.get("title"), "reported": bool(self.station.get("open_report"))}


class WishBinary(StationBinary):
    """"Your song, now": on while a chosen song plays on the station instead of the programme."""

    def __init__(self, coordinator, sid):
        super().__init__(coordinator, sid, "wish", "wish", icon="mdi:music-note-plus")

    @property
    def extra_state_attributes(self):
        title = self.station.get("wish")
        return {"title": None if title in (None, "…") else title}


async def async_setup_entry(hass: HomeAssistant, entry: RadioBlockConfigEntry, async_add_entities: AddEntitiesCallback) -> None:
    c = entry.runtime_data.stations
    track_stations(c, async_add_entities, lambda sid: [
        AdBinary(c, sid, "ad", "in_ad", icon="mdi:advertisements"),
        StationBinary(c, sid, "news", "in_news", icon="mdi:newspaper-variant-outline"),
        StationBinary(c, sid, "connected", "connected", device_class=BinarySensorDeviceClass.CONNECTIVITY,
                      category=EntityCategory.DIAGNOSTIC),
    ] + ([WishBinary(c, sid)] if "wish" in (c.data.get(sid) or {}) else []))   # RadioBlock with "your song, now"
