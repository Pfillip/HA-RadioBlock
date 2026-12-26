"""Switches: station on/off and ad filter per station; the party stream and its settings."""
from __future__ import annotations

import time

import voluptuous as vol

from homeassistant.components.switch import SwitchEntity
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant, SupportsResponse
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import config_validation as cv, entity_platform
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.util import dt as dt_util

from . import RadioBlockConfigEntry
from .api import RadioBlockError
from .const import DOMAIN
from .entity import PartyEntity, StationEntity, StationListEntity, api_call, track_station_list, track_stations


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


class StationOnSwitch(StationListEntity, SwitchEntity):
    """The station runs (on) or is switched off in RadioBlock (off). Stays available while it is off."""
    _attr_icon = "mdi:power"

    def __init__(self, coordinator, sid):
        super().__init__(coordinator, sid, "station_on")

    @property
    def is_on(self):
        return bool(self.listed.get("enabled"))

    async def _set(self, enabled: bool) -> None:
        row = await api_call(self.coordinator.api.station_enabled(self.sid, enabled))
        listed = {**self.listed, "enabled": row.get("enabled", True) is not False if isinstance(row, dict) else enabled}
        self.coordinator.async_set_updated_data({**(self.coordinator.data or {}), self.sid: listed})
        await self.coordinator.config_entry.runtime_data.stations.async_request_refresh()

    async def async_turn_on(self, **kwargs):
        await self._set(True)

    async def async_turn_off(self, **kwargs):
        await self._set(False)


async def async_setup_entry(hass: HomeAssistant, entry: RadioBlockConfigEntry, async_add_entities: AddEntitiesCallback) -> None:
    c = entry.runtime_data.stations
    track_stations(c, async_add_entities, lambda sid: [FilterSwitch(c, sid)])
    sl = entry.runtime_data.station_list
    track_station_list(sl, async_add_entities, lambda sid: [StationOnSwitch(sl, sid)])
    party = entry.runtime_data.party
    if party.data is not None:
        async_add_entities([
            PartySwitch(party),
            PartyOptionSwitch(party, "party_wishes", "wishes", "mdi:account-music"),
            PartyOptionSwitch(party, "party_approve", "approve", "mdi:account-check"),
            PartyOptionSwitch(party, "party_dj", "dj", "mdi:microphone-message"),
        ])
        platform = entity_platform.async_get_current_platform()
        for name, schema, method, response in PARTY_SERVICES:
            platform.async_register_entity_service(
                name, schema, _party_service(method),
                supports_response=SupportsResponse.ONLY if response else SupportsResponse.NONE)


class PartySwitch(PartyEntity, SwitchEntity):
    """The party stream runs (on) or not (off). Its services act on the party: timer, wishes, search."""
    _attr_icon = "mdi:party-popper"
    _attr_name = None                       # the device's own name: switch.party

    def __init__(self, coordinator):
        super().__init__(coordinator, "party")

    @property
    def is_on(self):
        return bool(self.party.get("running"))

    @property
    def extra_state_attributes(self):
        p = self.party
        return {"name": p.get("name"), "since": _iso(p.get("since")) if p.get("running") else None,
                "ends": _iso(p.get("end_at")), "mount": p.get("mount"), "error": p.get("error") or None,
                "songs": p.get("pool")}

    async def async_turn_on(self, **kwargs):
        self.coordinator.async_set_updated_data(await api_call(self.coordinator.api.party_start()) | {"_at": time.time()})
        await self._speakers_again()

    async def async_turn_off(self, **kwargs):
        self.coordinator.async_set_updated_data(await api_call(self.coordinator.api.party_stop()) | {"_at": time.time()})
        await self._speakers_again()

    async def _speakers_again(self) -> None:
        """The party comes and goes as a source of the speakers: let them know at once."""
        speakers = self.coordinator.config_entry.runtime_data.speakers
        if speakers.data is not None:
            await speakers.async_request_refresh()

    # --- services
    async def sleep_timer(self, minutes: float) -> None:
        await api_call(self.coordinator.api.party_timer(minutes))
        await self.coordinator.async_request_refresh()

    async def add_song(self, song_id: str) -> None:
        await api_call(self.coordinator.api.party_add(song_id))
        await self.coordinator.async_request_refresh()

    async def remove_wish(self, wish_id: int) -> None:
        await api_call(self.coordinator.api.party_remove(wish_id))
        await self.coordinator.async_request_refresh()

    async def approve_wish(self, wish_id: int, approve: bool = True) -> None:
        await api_call(self.coordinator.api.party_approve(wish_id, approve))
        await self.coordinator.async_request_refresh()

    async def search(self, query: str = "") -> dict:
        hits = await api_call(self.coordinator.api.party_pool(query))
        return {"songs": [{"id": h.get("id"), "title": h.get("title"), "bpm": h.get("bpm")} for h in hits[:40]]}


class PartyOptionSwitch(PartyEntity, SwitchEntity):
    """A yes/no setting of the party: guest wishes, wishes need approval, DJ announcements."""
    _attr_entity_category = EntityCategory.CONFIG

    def __init__(self, coordinator, key, setting, icon):
        super().__init__(coordinator, key)
        self._setting = setting
        self._attr_icon = icon

    @property
    def is_on(self):
        return bool(self.settings.get(self._setting))

    async def _set(self, value: bool) -> None:
        settings = await api_call(self.coordinator.api.party_settings(**{self._setting: value}))
        self.coordinator.async_set_updated_data({**self.party, "settings": settings})

    async def async_turn_on(self, **kwargs):
        await self._set(True)

    async def async_turn_off(self, **kwargs):
        await self._set(False)


TARGET_FIELDS = {"entity_id", "device_id", "area_id", "floor_id", "label_id"}
PARTY_SERVICES = [
    ("party_sleep_timer", {vol.Required("minutes"): vol.All(vol.Coerce(float), vol.Range(min=0, max=1440))}, "sleep_timer", False),
    ("party_add", {vol.Required("song_id"): cv.string}, "add_song", False),
    ("party_remove", {vol.Required("wish_id"): vol.Coerce(int)}, "remove_wish", False),
    ("party_approve", {vol.Required("wish_id"): vol.Coerce(int), vol.Optional("approve", default=True): cv.boolean}, "approve_wish", False),
    ("party_search", {vol.Optional("query", default=""): cv.string}, "search", True),
]


def _party_service(method: str):
    """The services belong to the party switch; other RadioBlock switches refuse them."""
    async def run(entity, call):
        if not isinstance(entity, PartySwitch):
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="not_party")
        return await getattr(entity, method)(**{k: v for k, v in call.data.items() if k not in TARGET_FIELDS})
    return run


def _iso(ts) -> str | None:
    return dt_util.utc_from_timestamp(ts).isoformat() if ts else None
