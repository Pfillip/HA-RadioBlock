"""Actions for automations that are not bound to one entity: play a station on speakers, stop them, set their volume;
play a song on a station now ("your song, now").

The speakers come from the target (media players), from the "speakers" list, or both; the list also works with
"play only", where there are no media players. The lists of stations and speakers in the action editor follow
what RadioBlock reports."""
from __future__ import annotations

import copy
import inspect
from pathlib import Path

import voluptuous as vol

from homeassistant.config_entries import ConfigEntryState
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, ServiceCall, ServiceResponse, SupportsResponse, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import config_validation as cv, entity_registry as er
from homeassistant.helpers.service import async_extract_entity_ids, async_set_service_schema
from homeassistant.util.yaml import load_yaml

from .const import DOMAIN, PARTY_SOURCE_ID
from .api import RadioBlockError
from .entity import api_call

MARK = ":speaker:"

_TARGET = getattr(cv, "ENTITY_SERVICE_FIELDS", None) or {
    vol.Optional("entity_id"): cv.comp_entity_ids,
    **{vol.Optional(k): vol.All(cv.ensure_list, [cv.string]) for k in ("device_id", "area_id", "floor_id", "label_id")},
}
_SPEAKERS = vol.All(cv.ensure_list, [cv.string])


def _schema(fields: dict) -> vol.Schema:
    """Target and speaker list are both optional; at least one speaker is checked when the action runs."""
    return vol.Schema({vol.Remove("metadata"): dict, vol.Optional("speakers"): _SPEAKERS, **fields, **_TARGET})


PLAY_STATION_SCHEMA = _schema({
    vol.Required("station"): cv.string,
    vol.Optional("volume"): vol.All(vol.Coerce(int), vol.Range(min=0, max=100)),
    vol.Optional("group", default=False): cv.boolean,
})
STOP_SCHEMA = _schema({})
VOLUME_SCHEMA = _schema({vol.Required("volume"): vol.All(vol.Coerce(int), vol.Range(min=0, max=100))})


PLAY_SONG_SCHEMA = vol.Schema({vol.Remove("metadata"): dict, **_TARGET,
                               vol.Optional("station"): cv.string,
                               vol.Optional("song"): cv.string,
                               vol.Optional("song_id"): cv.string})


def _loaded(hass: HomeAssistant) -> list:
    """The data of each RadioBlock that is set up (or being set up right now)."""
    return [e.runtime_data for e in hass.config_entries.async_entries(DOMAIN)
            if e.state in (ConfigEntryState.LOADED, ConfigEntryState.SETUP_IN_PROGRESS)
            and getattr(e, "runtime_data", None) is not None]


def _listed(hass: HomeAssistant, wanted: list[str]) -> list[tuple[object, str]]:
    """(the entry's data, speaker id) for each entry of the speaker list: an id, or a name (case ignored)."""
    out = []
    for w in wanted:
        key = w.strip().lower()
        hit = next(((d, sid) for d in _loaded(hass) for sid, sp in ((d.speakers.data or {}).get("speakers") or {}).items()
                    if key in (sid.lower(), str(sp.get("name") or "").lower())), None)
        if hit is None:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="unknown_speaker",
                                     translation_placeholders={"speaker": w})
        out.append(hit)
    return out


async def _speakers(hass: HomeAssistant, call: ServiceCall) -> list[tuple[object, str]]:
    """(the entry's data, speaker id) for each speaker of the list and the target, without repeats.

    The list keeps its order, then speakers named one by one in the target (the first of all leads a group);
    those found through an area or a device follow by name. Other entities in an area are left out; a
    non-RadioBlock entity named directly is refused."""
    out = _listed(hass, call.data.get("speakers") or [])
    reg = er.async_get(hass)
    named = cv.ensure_list(call.data.get("entity_id"))
    if any(call.data.get(k) for k in ("entity_id", "device_id", "area_id", "floor_id", "label_id")):
        # Home Assistant 2025.x takes (hass, call), newer versions only (call)
        first = next(iter(inspect.signature(async_extract_entity_ids).parameters))
        ids = await (async_extract_entity_ids(hass, call) if first == "hass" else async_extract_entity_ids(call))
    else:
        ids = set()
    found = sorted(e for e in ids if e not in named)
    for eid in named + found:
        ent = reg.async_get(eid)
        entry = hass.config_entries.async_get_entry(ent.config_entry_id) if ent and ent.config_entry_id else None
        if ent is None or ent.platform != DOMAIN or MARK not in (ent.unique_id or "") or entry is None \
                or getattr(entry, "runtime_data", None) is None:
            if eid in named:
                raise HomeAssistantError(translation_domain=DOMAIN, translation_key="not_our_speaker",
                                         translation_placeholders={"entity": eid})
            continue
        out.append((entry.runtime_data, ent.unique_id.split(MARK, 1)[1]))
    seen, unique = set(), []
    for data, sid in out:
        if (id(data), sid) not in seen:
            seen.add((id(data), sid))
            unique.append((data, sid))
    if not unique:
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="no_speaker")
    if any(d is not unique[0][0] for d, _ in unique):
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="one_server")
    return unique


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
    api, wanted = data.api, call.data["station"]
    station = station_id(data, wanted)
    if station is None:
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="unknown_station",
                                 translation_placeholders={"station": wanted})
    if station == PARTY_SOURCE_ID:
        await ensure_party(data)                 # the party starts on the way

    sids = [sid for _, sid in targets]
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


async def _stop(hass: HomeAssistant, call: ServiceCall) -> None:
    targets = await _speakers(hass, call)
    for data, sid in targets:
        await api_call(data.api.speaker_stop(sid))
    await targets[0][0].speakers.after_command()


async def _volume(hass: HomeAssistant, call: ServiceCall) -> None:
    targets = await _speakers(hass, call)
    for data, sid in targets:
        await api_call(data.api.speaker_volume(sid, call.data["volume"]))
    await targets[0][0].speakers.after_command()


def _station_of_entity(hass: HomeAssistant, eid: str) -> tuple[object, str] | None:
    """(the entry's data, station id) of any entity of a RadioBlock station."""
    ent = er.async_get(hass).async_get(eid)
    entry = hass.config_entries.async_get_entry(ent.config_entry_id) if ent and ent.config_entry_id else None
    if ent is None or ent.platform != DOMAIN or entry is None or getattr(entry, "runtime_data", None) is None:
        return None
    hub = entry.unique_id or entry.entry_id
    rest = (ent.unique_id or "").removeprefix(f"{hub}:")
    sid = rest.rsplit(":", 1)[0] if ":" in rest else ""
    return (entry.runtime_data, sid) if sid in (entry.runtime_data.stations.data or {}) else None


async def _station(hass: HomeAssistant, call: ServiceCall) -> tuple[object, str]:
    """The one station of the target (an entity of it) or of the "station" field (its name or id)."""
    found: list[tuple[object, str]] = []
    if any(call.data.get(k) for k in ("entity_id", "device_id", "area_id", "floor_id", "label_id")):
        first = next(iter(inspect.signature(async_extract_entity_ids).parameters))
        ids = await (async_extract_entity_ids(hass, call) if first == "hass" else async_extract_entity_ids(call))
        for eid in sorted(ids):
            hit = _station_of_entity(hass, eid)
            if hit and not any(d is hit[0] and sid == hit[1] for d, sid in found):
                found.append(hit)
    wanted = (call.data.get("station") or "").strip().lower()
    if wanted:
        for d in _loaded(hass):
            for sid, row in (d.stations.data or {}).items():
                if wanted in (sid.lower(), str(row.get("name") or "").lower()) \
                        and not any(x is d and y == sid for x, y in found):
                    found.append((d, sid))
    if not found:
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="no_station",
                                 translation_placeholders={"station": call.data.get("station") or ""})
    if len(found) > 1:
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="one_station")
    return found[0]


def best_song(items: list[dict], query: str) -> dict | None:
    """The hit that fits a search best: same title first, then playable, complete, not rated bad, shortest title."""
    q = " ".join(query.lower().split())
    def rank(i: dict):
        title = " ".join(str(i.get("title") or "").lower().split())
        return (title != q, i.get("enabled") is False, bool(i.get("incomplete")), i.get("rating") == -1, len(title))
    return min(items, key=rank) if items else None


async def _play_song(hass: HomeAssistant, call: ServiceCall) -> ServiceResponse:
    data, sid = await _station(hass, call)
    song_id = (call.data.get("song_id") or "").strip()
    if not song_id:
        query = (call.data.get("song") or "").strip()
        if not query:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="no_song_given")
        hit = best_song(await api_call(data.api.song_search(query)), query)
        if hit is None:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="no_song",
                                     translation_placeholders={"song": query})
        song_id = hit["id"]
    res = await api_call(data.api.station_wish(sid, song_id))
    await data.stations.async_request_refresh()
    return {"station": sid, "title": res.get("title"), "seconds": res.get("seconds"), "missed": res.get("missed") or 0}


ACTIONS = {"play_station": (_play_station, PLAY_STATION_SCHEMA), "stop_speakers": (_stop, STOP_SCHEMA),
           "set_speaker_volume": (_volume, VOLUME_SCHEMA), "play_song": (_play_song, PLAY_SONG_SCHEMA)}
RESPONSE = {"play_song": SupportsResponse.OPTIONAL}
_YAML = "services_yaml"
_SHOWN = "services_shown"


def async_register(hass: HomeAssistant) -> None:
    if hass.services.has_service(DOMAIN, "play_station"):
        return
    for name, (handler, schema) in ACTIONS.items():
        async def run(call: ServiceCall, handler=handler):
            return await handler(hass, call)

        hass.services.async_register(DOMAIN, name, run, schema=schema,
                                     supports_response=RESPONSE.get(name, SupportsResponse.NONE))
    websocket_api.async_register_command(hass, ws_song_search)


@websocket_api.websocket_command({vol.Required("type"): "radioblock/song_search", vol.Required("entity_id"): cv.entity_id,
                                  vol.Optional("query", default=""): cv.string,
                                  vol.Optional("limit", default=40): vol.All(int, vol.Range(min=1, max=200))})
@websocket_api.async_response
async def ws_song_search(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict) -> None:
    """Song search for the station card: songs of the RadioBlock the station (any of its entities) belongs to."""
    hit = _station_of_entity(hass, msg["entity_id"])
    if hit is None:
        connection.send_error(msg["id"], "not_found", "not a RadioBlock station")
        return
    try:
        items = await hit[0].api.song_search(msg["query"], msg["limit"])
    except RadioBlockError as err:
        connection.send_error(msg["id"], "radioblock", str(err))
        return
    keep = ("id", "title", "seconds", "source", "station_name", "incomplete", "enabled", "rating", "bpm")
    connection.send_result(msg["id"], {"items": [{k: i.get(k) for k in keep} for i in items]})


async def _yaml(hass: HomeAssistant) -> dict:
    store = hass.data.setdefault(DOMAIN, {})
    if _YAML not in store:
        store[_YAML] = await hass.async_add_executor_job(load_yaml, str(Path(__file__).parent / "services.yaml"))
    return store[_YAML]


@callback
def async_update_schemas(hass: HomeAssistant) -> None:
    """Fill the stations and speakers RadioBlock knows into the action editor's lists."""
    hass.async_create_task(_update_schemas(hass), eager_start=True)


async def _update_schemas(hass: HomeAssistant) -> None:
    datas = _loaded(hass)
    stations: list[str] = []
    speakers: dict[str, str] = {}
    for d in datas:
        for st in (d.speakers.data or {}).get("stations") or []:
            if st.get("name") and st["name"] not in stations:
                stations.append(str(st["name"]))
        party = party_name(d)
        if party and party not in stations:
            stations.append(party)
        for sid, sp in sorted(((d.speakers.data or {}).get("speakers") or {}).items(),
                              key=lambda kv: str(kv[1].get("name") or kv[0]).lower()):
            speakers.setdefault(sid, str(sp.get("name") or sid))
    channels: list[str] = []                          # the stations themselves, for play_song
    for d in datas:
        for row in (d.stations.data or {}).values():
            if row.get("name") and row["name"] not in channels:
                channels.append(str(row["name"]))
    shown = (tuple(stations), tuple(speakers.items()), tuple(channels))
    store = hass.data.setdefault(DOMAIN, {})
    if store.get(_SHOWN) == shown:
        return
    store[_SHOWN] = shown
    described = await _yaml(hass)
    speaker_opts = [{"value": sid, "label": name} for sid, name in speakers.items()]
    for name in ACTIONS:
        desc = copy.deepcopy(described[name])
        fields = desc.setdefault("fields", {})
        if "speakers" in fields:
            fields["speakers"]["selector"] = {"select": {"options": speaker_opts, "multiple": True}}
        if "station" in fields:
            fields["station"]["selector"] = {"select": {"options": channels if name == "play_song" else stations,
                                                        "custom_value": True}}
        async_set_service_schema(hass, DOMAIN, name, desc)
