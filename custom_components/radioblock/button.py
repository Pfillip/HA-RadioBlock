"""Buttons: report an ad now, report its end."""
from __future__ import annotations

from homeassistant.components.button import ButtonEntity
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from . import RadioBlockConfigEntry
from .api import RadioBlockError
from .const import DOMAIN
from .entity import StationEntity, track_stations


class AdButton(StationEntity, ButtonEntity):
    def __init__(self, coordinator, sid, key, icon):
        super().__init__(coordinator, sid, key)
        self._attr_icon = icon

    async def async_press(self) -> None:
        api = self.coordinator.api
        try:
            await (api.ad_start(self.sid) if self._attr_translation_key == "ad_start" else api.ad_end(self.sid))
        except RadioBlockError as err:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="api_error",
                                     translation_placeholders={"error": str(err)}) from err
        await self.coordinator.async_request_refresh()


async def async_setup_entry(hass: HomeAssistant, entry: RadioBlockConfigEntry, async_add_entities: AddEntitiesCallback) -> None:
    c = entry.runtime_data.stations
    track_stations(c, async_add_entities, lambda sid: [
        AdButton(c, sid, "ad_start", "mdi:bullhorn"),
        AdButton(c, sid, "ad_end", "mdi:bullhorn-variant-outline"),
    ])
