"""Switch: ad filter on (filter) or off (bypass)."""
from __future__ import annotations

from homeassistant.components.switch import SwitchEntity
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from . import RadioBlockConfigEntry
from .api import RadioBlockError
from .const import DOMAIN
from .entity import StationEntity, track_stations


class FilterSwitch(StationEntity, SwitchEntity):
    _attr_icon = "mdi:filter"

    def __init__(self, coordinator, sid):
        super().__init__(coordinator, sid, "filter")

    @property
    def is_on(self):
        return self.station.get("mode") == "filter"

    async def _set(self, mode: str) -> None:
        try:
            row = await self.coordinator.api.set_mode(self.sid, mode)
        except RadioBlockError as err:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="api_error",
                                     translation_placeholders={"error": str(err)}) from err
        self.coordinator.async_set_updated_data({**self.coordinator.data, self.sid: row})

    async def async_turn_on(self, **kwargs):
        await self._set("filter")

    async def async_turn_off(self, **kwargs):
        await self._set("bypass")


async def async_setup_entry(hass: HomeAssistant, entry: RadioBlockConfigEntry, async_add_entities: AddEntitiesCallback) -> None:
    c = entry.runtime_data.stations
    track_stations(c, async_add_entities, lambda sid: [FilterSwitch(c, sid)])
