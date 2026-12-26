"""Buttons: report an ad now, report its end, skip the news; next party song; search speakers again."""
from __future__ import annotations

from homeassistant.components.button import ButtonEntity
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from . import RadioBlockConfigEntry
from .api import RadioBlockError
from .const import DOMAIN
from .entity import PartyEntity, SpeakersHubEntity, StationEntity, api_call, track_stations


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


class NewsSkipButton(StationEntity, ButtonEntity):
    """Skip the news running now, or the next ones as soon as they are detected - once. Available only while
    there are news to skip (filter on, news kept) and their skip is not asked for yet."""
    _attr_icon = "mdi:skip-forward"

    def __init__(self, coordinator, sid):
        super().__init__(coordinator, sid, "news_skip")

    @property
    def available(self) -> bool:
        s = self.station
        return super().available and s.get("news_next") is not None and not s.get("news_skip_asked")

    async def async_press(self) -> None:
        await api_call(self.coordinator.api.news_skip(self.sid))
        await self.coordinator.async_request_refresh()


async def async_setup_entry(hass: HomeAssistant, entry: RadioBlockConfigEntry, async_add_entities: AddEntitiesCallback) -> None:
    c = entry.runtime_data.stations
    track_stations(c, async_add_entities, lambda sid: [
        AdButton(c, sid, "ad_start", "mdi:bullhorn"),
        AdButton(c, sid, "ad_end", "mdi:bullhorn-variant-outline"),
    ] + ([NewsSkipButton(c, sid)] if "news_next" in (c.data.get(sid) or {}) else []))   # RadioBlock 0.7.0 and later
    if entry.runtime_data.party.data is not None:
        async_add_entities([PartySkipButton(entry.runtime_data.party)])
    if entry.runtime_data.speakers.data is not None:
        async_add_entities([DiscoverButton(entry.runtime_data.speakers)])


class PartySkipButton(PartyEntity, ButtonEntity):
    _attr_icon = "mdi:skip-next"

    def __init__(self, coordinator):
        super().__init__(coordinator, "party_skip")

    @property
    def available(self) -> bool:
        return super().available and bool(self.party.get("running"))

    async def async_press(self) -> None:
        await api_call(self.coordinator.api.party_skip())
        await self.coordinator.async_request_refresh()


class DiscoverButton(SpeakersHubEntity, ButtonEntity):
    """Search the network for speakers again."""
    _attr_icon = "mdi:refresh"
    _attr_entity_category = EntityCategory.CONFIG

    def __init__(self, coordinator):
        super().__init__(coordinator, "speakers_discover")

    async def async_press(self) -> None:
        await api_call(self.coordinator.api.speakers_discover())
        await self.coordinator.after_command()
