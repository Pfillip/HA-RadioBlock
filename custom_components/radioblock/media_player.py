"""Media players: the Sonos and AirPlay speakers RadioBlock plays its ad-free stations on.

One device per speaker. The source is the station; Sonos speakers can be grouped (join/unjoin), and
radioblock.set_group_volume sets the volume of a whole group."""
from __future__ import annotations

import voluptuous as vol

from homeassistant.components.media_player import (
    MediaPlayerDeviceClass,
    MediaPlayerEntity,
    MediaPlayerEntityFeature,
    MediaPlayerState,
    MediaType,
)
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_platform, entity_registry as er
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from . import RadioBlockConfigEntry
from .const import DOMAIN, PARTY_SOURCE_ID
from .coordinator import SpeakersCoordinator
from .entity import api_call, hub_id, track_speakers
from .services import ensure_party, party_name, station_id

BASE = (MediaPlayerEntityFeature.PLAY | MediaPlayerEntityFeature.STOP | MediaPlayerEntityFeature.SELECT_SOURCE
        | MediaPlayerEntityFeature.VOLUME_SET | MediaPlayerEntityFeature.VOLUME_STEP)
STATES = {"playing": MediaPlayerState.PLAYING, "starting": MediaPlayerState.BUFFERING,
          "stopped": MediaPlayerState.IDLE, "error": MediaPlayerState.IDLE}
MARK = ":speaker:"


class SpeakerPlayer(CoordinatorEntity[SpeakersCoordinator], MediaPlayerEntity):
    _attr_has_entity_name = True
    _attr_name = None
    _attr_translation_key = "speaker"
    _attr_device_class = MediaPlayerDeviceClass.SPEAKER
    _attr_media_content_type = MediaType.MUSIC

    def __init__(self, coordinator: SpeakersCoordinator, sid: str) -> None:
        super().__init__(coordinator)
        self.sid = sid
        hub = hub_id(coordinator)
        self._attr_unique_id = f"{hub}{MARK}{sid}"
        sp = self.speaker
        self.kind = sp.get("kind") or sid.split(":", 1)[0]
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, f"{hub}{MARK}{sid}")}, name=sp.get("name") or sid,
            manufacturer="Sonos" if self.kind == "sonos" else "AirPlay", model=sp.get("model") or None)
        self._attr_supported_features = BASE | (MediaPlayerEntityFeature.GROUPING if self.kind == "sonos" else 0)
        self._last_station: str | None = sp.get("station")

    # --- what the speaker does
    @property
    def data(self) -> dict:
        return self.coordinator.data or {}

    @property
    def speaker(self) -> dict:
        return self.data.get("speakers", {}).get(self.sid) or {}

    @property
    def available(self) -> bool:
        return super().available and bool(self.speaker)

    @property
    def quiet_sonos(self) -> bool:
        """With "play only" RadioBlock does not ask Sonos speakers: their state is unknown."""
        return self.data.get("quiet", False) and self.kind == "sonos"

    @property
    def state(self):
        if self.quiet_sonos:
            return None
        return STATES.get(self.speaker.get("state"))

    @property
    def foreign(self) -> bool:
        sp = self.speaker
        return not self.quiet_sonos and sp.get("state") == "playing" and not sp.get("station")

    @property
    def source_list(self):
        names = [s["name"] for s in self.data.get("stations", []) if s.get("name")]
        party = party_name(self.coordinator.config_entry.runtime_data)
        if party and party not in names:          # listed while it is off too: choosing it starts it
            names.append(party)
        return names

    @property
    def source(self):
        st = self.speaker.get("station")
        return next((s["name"] for s in self.data.get("stations", []) if s.get("id") == st), None) if st else None

    @property
    def media_title(self):
        now = self.speaker.get("now") or ""
        return now.split(" - ", 1)[1].strip() if " - " in now else (now or None)

    @property
    def media_artist(self):
        now = self.speaker.get("now") or ""
        return now.split(" - ", 1)[0].strip() if " - " in now else None

    @property
    def volume_level(self):
        v = self.speaker.get("volume")
        return v / 100 if isinstance(v, (int, float)) else None

    @property
    def sonos_group(self) -> dict | None:
        return self.data.get("group_of", {}).get(self.sid)

    @property
    def group_members(self):
        if self.kind != "sonos":
            return None
        g = self.sonos_group
        if not g:
            return [self.entity_id] if self.entity_id else None
        reg = er.async_get(self.hass)
        hub = hub_id(self.coordinator)
        ids = [reg.async_get_entity_id("media_player", DOMAIN, f"{hub}{MARK}{m['id']}") for m in g.get("members") or []]
        return [i for i in ids if i] or None

    @property
    def extra_state_attributes(self):
        sp, g = self.speaker, self.sonos_group
        leader = bool(g and g.get("coordinator") == self.sid)
        return {"speaker_id": self.sid, "kind": self.kind, "station_id": sp.get("station"), "foreign": self.foreign,
                "group_leader": leader if g else None,
                "group_volume": g.get("volume") if leader and len(g.get("members") or []) > 1 else None,
                "error": sp.get("error") or None}

    def _station_id(self, name: str) -> str:
        sid = station_id(self.coordinator.config_entry.runtime_data, name)
        if sid is None:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="unknown_station",
                                     translation_placeholders={"station": name})
        return sid

    # --- commands
    async def _done(self) -> None:
        await self.coordinator.after_command()

    async def async_media_play(self) -> None:
        ids = [s["id"] for s in self.data.get("stations", [])]
        station = self.speaker.get("station") or (self._last_station if self._last_station in ids else None) \
            or next((i for i in ids if i != "party"), None) or (ids[0] if ids else None)
        if not station:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="no_stations")
        await self._play(station)

    async def _play(self, station: str) -> None:
        await api_call(self.coordinator.api.speaker_play(self.sid, station))
        self._last_station = station
        await self._done()

    async def async_select_source(self, source: str) -> None:
        station = self._station_id(source)
        if station == PARTY_SOURCE_ID:
            await ensure_party(self.coordinator.config_entry.runtime_data)
        await self._play(station)

    async def async_media_stop(self) -> None:
        if self.speaker.get("station"):
            self._last_station = self.speaker["station"]
        await api_call(self.coordinator.api.speaker_stop(self.sid))
        await self._done()

    async def async_set_volume_level(self, volume: float) -> None:
        await api_call(self.coordinator.api.speaker_volume(self.sid, round(volume * 100)))
        await self._done()

    async def async_join_players(self, group_members: list[str]) -> None:
        reg = er.async_get(self.hass)
        for eid in group_members:
            ent = reg.async_get(eid)
            if ent is None or ent.platform != DOMAIN or MARK not in (ent.unique_id or ""):
                raise HomeAssistantError(translation_domain=DOMAIN, translation_key="not_our_speaker",
                                         translation_placeholders={"entity": eid})
            other = ent.unique_id.split(MARK, 1)[1]
            if other != self.sid:
                await api_call(self.coordinator.api.speaker_join(other, self.sid))
        await self._done()

    async def async_unjoin_player(self) -> None:
        await api_call(self.coordinator.api.speaker_unjoin(self.sid))
        await self._done()

    async def set_group_volume(self, volume_level: float) -> None:
        await api_call(self.coordinator.api.speaker_group_volume(self.sid, round(volume_level * 100)))
        await self._done()


async def async_setup_entry(hass: HomeAssistant, entry: RadioBlockConfigEntry, async_add_entities: AddEntitiesCallback) -> None:
    c = entry.runtime_data.speakers
    if c.data is None or c.play_only:           # play only: the actions name the speakers, no entities
        return
    track_speakers(c, async_add_entities, lambda sid: [SpeakerPlayer(c, sid)])
    entity_platform.async_get_current_platform().async_register_entity_service(
        "set_group_volume", {vol.Required("volume_level"): vol.All(vol.Coerce(float), vol.Range(min=0, max=1))},
        "set_group_volume")
