"""Actions for automations that are not bound to one entity: radioblock.play_station."""
from __future__ import annotations

import inspect

import voluptuous as vol

from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import config_validation as cv, entity_registry as er
from homeassistant.helpers.service import async_extract_entity_ids

from .const import DOMAIN, PARTY_SOURCE_ID
from .entity import api_call

MARK = ":speaker:"

PLAY_STATION_SCHEMA = cv.make_entity_service_schema({
    vol.Required("station"): cv.string,
    vol.Optional("volume"): vol.All(vol.Coerce(int), vol.Range(min=0, max=100)),
    vol.Optional("group", default=False): cv.boolean,
})


async def _speakers(hass: HomeAssistant, call: ServiceCall) -> list[tuple[object, str, str]]:
    """(the entry's data, speaker id, entity id) for each RadioBlock speaker the target names.

    Speakers named one by one keep their order (the first leads a group); those found through an area or a
    device follow by name. Other entities in an area are left out; a non-RadioBlock entity named directly is refused."""
    reg = er.async_get(hass)
    named = cv.ensure_list(call.data.get("entity_id"))
    # Home Assistant 2025.x takes (hass, call), newer versions only (call)
    first = next(iter(inspect.signature(async_extract_entity_ids).parameters))
    ids = await (async_extract_entity_ids(hass, call) if first == "hass" else async_extract_entity_ids(call))
    found = sorted(e for e in ids if e not in named)

    out = []
    for eid in named + found:
        ent = reg.async_get(eid)
        entry = hass.config_entries.async_get_entry(ent.config_entry_id) if ent and ent.config_entry_id else None
        if ent is None or ent.platform != DOMAIN or MARK not in (ent.unique_id or "") or entry is None \
                or getattr(entry, "runtime_data", None) is None:
            if eid in named:
                raise HomeAssistantError(translation_domain=DOMAIN, translation_key="not_our_speaker",
                                         translation_placeholders={"entity": eid})
            continue
        out.append((entry.runtime_data, ent.unique_id.split(MARK, 1)[1], eid))
    if not out:
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="no_speaker")
    return out


def party_name(data) -> str | None:
    """The party as a source of the speakers (also while it is off); None without party mode."""
    if data.party.data is None:
        return None
    return str((data.party.data.get("settings") or {}).get("name") or "Party")


async def ensure_party(data) -> None:
    """Start the party if it is off, so a speaker can play it."""
    if not (data.party.data or {}).get("running"):
        data.party.async_set_updated_data(await api_call(data.api.party_start()))


def station_id(data, wanted: str) -> str | None:
    """Station by id or by name (case ignored); the party also by "party"."""
    w = wanted.strip().lower()
    for s in (data.speakers.data or {}).get("stations", []):
        if w in (str(s.get("id", "")).lower(), str(s.get("name", "")).lower()):
            return s["id"]
    name = party_name(data)
    if name is not None and w in (PARTY_SOURCE_ID, name.lower()):
        return PARTY_SOURCE_ID
    return None


async def _play_station(hass: HomeAssistant, call: ServiceCall) -> None:
    targets = await _speakers(hass, call)
    data = targets[0][0]
    if any(t[0] is not data for t in targets):
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="one_server")
    api, wanted = data.api, call.data["station"]
    station = station_id(data, wanted)
    if station is None:
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="unknown_station",
                                 translation_placeholders={"station": wanted})
    if station == PARTY_SOURCE_ID:
        await ensure_party(data)                 # the party starts on the way

    sids = [sid for _, sid, _ in targets]
    if call.data["group"] and len(sids) > 1:
        if any(not sid.startswith("sonos:") for sid in sids):
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="group_sonos_only")
        leader, members = sids[0], sids[1:]
        for sid in members:
            await api_call(api.speaker_join(sid, leader))
        await api_call(api.speaker_play(leader, station))
    else:
        for sid in sids:
            await api_call(api.speaker_play(sid, station))
    if "volume" in call.data:
        for sid in sids:
            await api_call(api.speaker_volume(sid, call.data["volume"]))
    await data.speakers.after_command()


def async_register(hass: HomeAssistant) -> None:
    if hass.services.has_service(DOMAIN, "play_station"):
        return

    async def play_station(call: ServiceCall) -> None:
        await _play_station(hass, call)

    hass.services.async_register(DOMAIN, "play_station", play_station, schema=PLAY_STATION_SCHEMA)
