"""Selects: your verdict on the song you hear now; the party's energy curve and mode."""
from __future__ import annotations

from homeassistant.components.select import SelectEntity
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from . import RadioBlockConfigEntry
from .api import RadioBlockError
from .const import DOMAIN, API_TO_RATING, PARTY_CURVES, PARTY_MODES, RATING_OPTIONS, RATING_TO_API
from .entity import PartyEntity, StationEntity, api_call, track_stations


class RatingSelect(StationEntity, SelectEntity):
    _attr_options = RATING_OPTIONS
    _attr_icon = "mdi:thumbs-up-down"

    def __init__(self, coordinator, sid):
        super().__init__(coordinator, sid, "rating")

    @property
    def available(self) -> bool:
        return super().available and bool(self.station.get("listen_title"))

    @property
    def current_option(self):
        return API_TO_RATING.get(self.station.get("listen_rating"), "none")

    @property
    def extra_state_attributes(self):
        return {"title": self.station.get("listen_title") or None}

    async def async_select_option(self, option: str) -> None:
        title = self.station.get("listen_title")
        if not title:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="no_title")
        try:
            await self.coordinator.api.rate_song(title, RATING_TO_API[option])
        except RadioBlockError as err:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="api_error",
                                     translation_placeholders={"error": str(err)}) from err
        # show it at once; the next poll confirms it (a refresh right after would be held back by the debouncer)
        data = self.coordinator.data
        self.coordinator.async_set_updated_data({**data, self.sid: {**self.station, "listen_rating": RATING_TO_API[option]}})


class PartySelect(PartyEntity, SelectEntity):
    """How the party chooses its songs (curve) and whether it plays whole songs or a megamix (mode)."""

    def __init__(self, coordinator, key, setting, options, icon):
        super().__init__(coordinator, key)
        self._setting = setting
        self._attr_options = options
        self._attr_icon = icon

    @property
    def current_option(self):
        v = self.settings.get(self._setting)
        return v if v in self._attr_options else None

    async def async_select_option(self, option: str) -> None:
        settings = await api_call(self.coordinator.api.party_settings(**{self._setting: option}))
        self.coordinator.async_set_updated_data({**self.party, "settings": settings})


async def async_setup_entry(hass: HomeAssistant, entry: RadioBlockConfigEntry, async_add_entities: AddEntitiesCallback) -> None:
    c = entry.runtime_data.stations
    track_stations(c, async_add_entities, lambda sid: [RatingSelect(c, sid)])
    party = entry.runtime_data.party
    if party.data is not None:
        async_add_entities([
            PartySelect(party, "party_curve", "curve", PARTY_CURVES, "mdi:chart-bell-curve-cumulative"),
            PartySelect(party, "party_mode", "mode", PARTY_MODES, "mdi:playlist-music"),
        ])
