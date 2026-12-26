"""Sensors: state, what you hear, replacement, lead time; today's numbers on the hub; the party's song."""
from __future__ import annotations

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity, SensorStateClass
from homeassistant.const import EntityCategory, UnitOfTime
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.util import dt as dt_util

from . import RadioBlockConfigEntry
from .const import API_TO_RATING, STATES
from .entity import HubEntity, PartyEntity, StationEntity, track_stations


class StateSensor(StationEntity, SensorEntity):
    _attr_device_class = SensorDeviceClass.ENUM
    _attr_options = STATES

    def __init__(self, coordinator, sid):
        super().__init__(coordinator, sid, "state")

    @property
    def native_value(self):
        st = self.station.get("state")
        return st if st in STATES else None

    @property
    def extra_state_attributes(self):
        s = self.station
        return {"station_id": self.sid, "mode": s.get("mode"), "replace": s.get("replace"),
                "connected": s.get("connected"), "output_ok": s.get("output_ok"), "last_error": s.get("last_error"),
                "underruns": s.get("underruns"), "public_url": s.get("public_url") or None,
                "announcing": s.get("announcing"), "intro": s.get("intro") or None}


class NowPlayingSensor(StationEntity, SensorEntity):
    _attr_icon = "mdi:music-note"

    def __init__(self, coordinator, sid):
        super().__init__(coordinator, sid, "now_playing")

    @property
    def native_value(self):
        return (self.station.get("listen_title") or "")[:255] or None

    @property
    def extra_state_attributes(self):
        s = self.station
        return {"live_title": s.get("live_title") or None, "rating": API_TO_RATING.get(s.get("listen_rating"), "none"),
                "in_dislike": s.get("in_dislike")}


class ReplacementSensor(StationEntity, SensorEntity):
    _attr_icon = "mdi:swap-horizontal"

    def __init__(self, coordinator, sid):
        super().__init__(coordinator, sid, "replacement")

    @property
    def native_value(self):
        r = self.station.get("replacement")
        return (r.get("title") or "")[:255] or None if r else None

    @property
    def extra_state_attributes(self):
        r = self.station.get("replacement") or {}
        ad = self.station.get("current_ad") or {}
        return {"kind": r.get("kind"), "ad_since": ad.get("start"), "ad_source": ad.get("source")}


class LeadSensor(StationEntity, SensorEntity):
    _attr_device_class = SensorDeviceClass.DURATION
    _attr_native_unit_of_measurement = UnitOfTime.SECONDS
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_suggested_display_precision = 0
    _attr_icon = "mdi:timer-sand"

    def __init__(self, coordinator, sid):
        super().__init__(coordinator, sid, "lead")

    @property
    def native_value(self):
        return self.station.get("buffered")

    @property
    def extra_state_attributes(self):
        s = self.station
        whole = s.get("max_delay") is not None
        cut = s.get("cut") or {}
        return {"target": round(s["mid_delay"]) if whole and s.get("mid_delay") is not None else s.get("delay"),
                "min": s.get("delay") if whole else None, "max": s.get("max_delay"),
                "adjusting": s.get("delay_adjusting"), "cuts": cut.get("count", 0), "cut_seconds": cut.get("seconds", 0),
                "underruns": s.get("underruns"), "output_ok": s.get("output_ok")}


DECISION_KINDS = ["plan", "cut", "insert", "replace", "skip"]


class DecisionSensor(StationEntity, SensorEntity):
    """The newest replacement decision; the state is its kind (translated), details in the attributes."""
    _attr_device_class = SensorDeviceClass.ENUM
    _attr_options = DECISION_KINDS
    _attr_icon = "mdi:source-branch"

    def __init__(self, coordinator, sid):
        super().__init__(coordinator, sid, "last_decision")

    @property
    def _ev(self) -> dict:
        return self.station.get("_decision") or {}

    @property
    def native_value(self):
        k = self._ev.get("kind")
        return k if k in DECISION_KINDS else None

    @property
    def extra_state_attributes(self):
        ev, d = self._ev, self._ev.get("data") or {}
        if not ev:
            return {}
        ref = d.get("ref") or {}
        wall = ev.get("wall")
        return {"text": (ev.get("text") or "")[:300], "id": ev.get("id"),
                "time": dt_util.utc_from_timestamp(wall).isoformat(timespec="seconds") if wall else None,
                "title": d.get("title"), "song_kind": d.get("kind"), "seconds": d.get("seconds"),
                "program_bpm": ref.get("bpm"), "song_bpm": d.get("song_bpm"), "factor": d.get("factor"),
                "fade": d.get("fade"), "pool": d.get("pool"), "source": d.get("source"), "end_known": d.get("end_known")}


class HubSensor(HubEntity, SensorEntity):
    def __init__(self, coordinator, key, getter, *, unit=None, device_class=None, icon=None, category=None):
        super().__init__(coordinator, key)
        self._get = getter
        self._attr_native_unit_of_measurement = unit
        self._attr_device_class = device_class
        self._attr_icon = icon
        self._attr_entity_category = category
        self._attr_state_class = SensorStateClass.MEASUREMENT if key in ("listeners", "problems") else \
            SensorStateClass.TOTAL_INCREASING

    @property
    def native_value(self):
        try:
            return self._get(self.coordinator.data or {})
        except (KeyError, TypeError):
            return None


def _wish(w: dict) -> dict:
    return {"id": w.get("wid"), "title": w.get("title"), "name": w.get("name") or None}


class PartyNowSensor(PartyEntity, SensorEntity):
    """The party's song now ("ARTIST - TITLE"); the next one, wishes and the timer in the attributes."""
    _attr_icon = "mdi:music-note"
    _unrecorded_attributes = frozenset({"position", "position_at", "queue", "pending", "history", "next", "next_bpm"})

    def __init__(self, coordinator):
        super().__init__(coordinator, "party_now")

    @property
    def available(self) -> bool:
        return super().available and bool(self.party.get("running"))

    @property
    def native_value(self):
        now = self.party.get("now") or {}
        return (now.get("title") or "")[:255] or None

    @property
    def extra_state_attributes(self):
        p, now, nxt, s = self.party, self.party.get("now") or {}, self.party.get("next") or {}, self.settings
        at = p.get("_at")
        return {
            "bpm": now.get("bpm"), "tempo": round((now.get("factor") or 1) * 100 - 100, 1),
            "position": now.get("pos"), "position_at": dt_util.utc_from_timestamp(at).isoformat() if at else None,
            "duration": now.get("length"), "wish_by": (now.get("wish") or {}).get("name") or None,
            "next": nxt.get("title"), "next_bpm": nxt.get("bpm"),
            "queue": [_wish(w) for w in p.get("queue") or []], "pending": [_wish(w) for w in p.get("pending") or []],
            "history": [h.get("title") for h in (p.get("history") or [])[:8]],
            "announcing": p.get("announcing"), "skip_votes": p.get("votes"), "skip_votes_needed": s.get("skip_votes"),
            "bars": s.get("bars"), "tempo_match": s.get("tempo_match"), "dj_every": s.get("dj_every"),
            "ends": dt_util.utc_from_timestamp(p["end_at"]).isoformat() if p.get("end_at") else None,
        }


async def async_setup_entry(hass: HomeAssistant, entry: RadioBlockConfigEntry, async_add_entities: AddEntitiesCallback) -> None:
    data = entry.runtime_data
    track_stations(data.stations, async_add_entities, lambda sid: [
        StateSensor(data.stations, sid), NowPlayingSensor(data.stations, sid),
        ReplacementSensor(data.stations, sid), LeadSensor(data.stations, sid),
        DecisionSensor(data.stations, sid)])
    s = data.summary
    async_add_entities([
        HubSensor(s, "replaced_today", lambda d: d["today"]["replaced"], icon="mdi:playlist-music"),
        HubSensor(s, "cut_today", lambda d: d["today"]["cut"], icon="mdi:content-cut"),
        HubSensor(s, "saved_today", lambda d: round(d["today"]["saved_seconds"] / 60, 1),
                  unit=UnitOfTime.MINUTES, device_class=SensorDeviceClass.DURATION, icon="mdi:timer-check"),
        HubSensor(s, "listeners", lambda d: d["listeners"], icon="mdi:headphones"),
        HubSensor(s, "problems", lambda d: d["problems"]["n"] if d.get("problems") else 0,
                  icon="mdi:alert-circle-outline", category=EntityCategory.DIAGNOSTIC),
    ])
    if data.party.data is not None:
        async_add_entities([PartyNowSensor(data.party)])
