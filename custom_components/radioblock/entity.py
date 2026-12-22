"""Base entities: one device per station, one hub device for the whole server."""
from __future__ import annotations

from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN
from .coordinator import StationsCoordinator, SummaryCoordinator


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


class HubEntity(CoordinatorEntity[SummaryCoordinator]):
    _attr_has_entity_name = True

    def __init__(self, coordinator: SummaryCoordinator, key: str) -> None:
        super().__init__(coordinator)
        hub = hub_id(coordinator)
        self._attr_unique_id = f"{hub}:{key}"
        self._attr_translation_key = key
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, hub)}, name="RadioBlock", manufacturer="RadioBlock", model="Server",
            configuration_url=coordinator.api.base)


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
