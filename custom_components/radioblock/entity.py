"""Base entities: one device per station, one hub device for the whole server."""
from __future__ import annotations

from typing import Any, Awaitable

from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .api import RadioBlockError
from .const import DOMAIN
from .coordinator import (
    PartyCoordinator,
    SpeakersCoordinator,
    StationListCoordinator,
    StationsCoordinator,
    SummaryCoordinator,
)


async def api_call(request: Awaitable[Any]) -> Any:
    """Run a RadioBlock request; its error message becomes the one Home Assistant shows."""
    try:
        return await request
    except RadioBlockError as err:
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="api_error",
                                 translation_placeholders={"error": str(err)}) from err


def hub_id(coordinator) -> str:
    return coordinator.config_entry.unique_id or coordinator.config_entry.entry_id


class StationEntity(CoordinatorEntity[StationsCoordinator]):
    _attr_has_entity_name = True

    def __init__(self, coordinator: StationsCoordinator, sid: str, key: str) -> None:
        super().__init__(coordinator)
        self.sid = sid
        hub = hub_id(coordinator)
        self._attr_unique_id = f"{hub}:{sid}:{key}"
        self._attr_translation_key = key
        name = (coordinator.data.get(sid) or {}).get("name") or sid
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, f"{hub}:{sid}")}, name=name, manufacturer="RadioBlock", model="Sender",
            configuration_url=coordinator.api.base)

    @property
    def station(self) -> dict:
        return self.coordinator.data.get(self.sid) or {}

    @property
    def available(self) -> bool:
        return super().available and self.sid in self.coordinator.data


class StationListEntity(CoordinatorEntity[StationListCoordinator]):
    """Part of a station's device that stays there while the station is switched off."""
    _attr_has_entity_name = True

    def __init__(self, coordinator: StationListCoordinator, sid: str, key: str) -> None:
        super().__init__(coordinator)
        self.sid = sid
        hub = hub_id(coordinator)
        self._attr_unique_id = f"{hub}:{sid}:{key}"
        self._attr_translation_key = key
        name = (coordinator.data or {}).get(sid, {}).get("name") or sid
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, f"{hub}:{sid}")}, name=name, manufacturer="RadioBlock", model="Sender",
            configuration_url=coordinator.api.base)

    @property
    def listed(self) -> dict:
        return (self.coordinator.data or {}).get(self.sid) or {}

    @property
    def available(self) -> bool:
        return super().available and bool(self.listed)


def track_station_list(coordinator: StationListCoordinator, async_add_entities, make) -> None:
    """Add entities for every configured station, running or not, now and later."""
    known: set[str] = set()

    def add_new() -> None:
        new = [sid for sid in coordinator.data or {} if sid not in known]
        if new:
            known.update(new)
            async_add_entities([e for sid in new for e in make(sid)])

    add_new()
    coordinator.config_entry.async_on_unload(coordinator.async_add_listener(add_new))


class HubEntity(CoordinatorEntity[SummaryCoordinator]):
    _attr_has_entity_name = True

    def __init__(self, coordinator: SummaryCoordinator, key: str) -> None:
        super().__init__(coordinator)
        hub = hub_id(coordinator)
        self._attr_unique_id = f"{hub}:{key}"
        self._attr_translation_key = key
        self._attr_device_info = hub_device(coordinator)


def hub_device(coordinator) -> DeviceInfo:
    return DeviceInfo(identifiers={(DOMAIN, hub_id(coordinator))}, name="RadioBlock", manufacturer="RadioBlock",
                      model="Server", configuration_url=coordinator.api.base)


class PartyEntity(CoordinatorEntity[PartyCoordinator]):
    """Part of the party stream: a device of its own next to the stations."""
    _attr_has_entity_name = True

    def __init__(self, coordinator: PartyCoordinator, key: str) -> None:
        super().__init__(coordinator)
        hub = hub_id(coordinator)
        self._attr_unique_id = f"{hub}:party:{key}"
        self._attr_translation_key = key
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, f"{hub}:party")}, name="Party", manufacturer="RadioBlock", model="Party",
            configuration_url=coordinator.api.base)

    @property
    def party(self) -> dict:
        return self.coordinator.data or {}

    @property
    def settings(self) -> dict:
        return self.party.get("settings") or {}

    @property
    def available(self) -> bool:
        return super().available and self.coordinator.data is not None


class SpeakersHubEntity(CoordinatorEntity[SpeakersCoordinator]):
    """A switch or button for all speakers, on the RadioBlock device."""
    _attr_has_entity_name = True

    def __init__(self, coordinator: SpeakersCoordinator, key: str) -> None:
        super().__init__(coordinator)
        self._attr_unique_id = f"{hub_id(coordinator)}:{key}"
        self._attr_translation_key = key
        self._attr_device_info = hub_device(coordinator)

    @property
    def available(self) -> bool:
        return super().available and self.coordinator.data is not None


def track_speakers(coordinator: SpeakersCoordinator, async_add_entities, make) -> None:
    """Add entities for every speaker now and for speakers found later."""
    known: set[str] = set()

    def add_new() -> None:
        new = [sid for sid in (coordinator.data or {}).get("speakers", {}) if sid not in known]
        if new:
            known.update(new)
            async_add_entities([e for sid in new for e in make(sid)])

    add_new()
    coordinator.config_entry.async_on_unload(coordinator.async_add_listener(add_new))


def track_stations(coordinator: StationsCoordinator, async_add_entities, make) -> None:
    """Add entities for every station now and for stations that appear later."""
    known: set[str] = set()

    def add_new() -> None:
        new = [sid for sid in coordinator.data if sid not in known]
        if new:
            known.update(new)
            async_add_entities([e for sid in new for e in make(sid)])

    add_new()
    coordinator.config_entry.async_on_unload(coordinator.async_add_listener(add_new))
