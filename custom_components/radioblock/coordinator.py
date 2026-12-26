"""Polling of the RadioBlock API."""
from __future__ import annotations

import asyncio
from datetime import timedelta
import logging
import time

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers.event import async_call_later
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .api import RadioBlockApi, RadioBlockAuthError, RadioBlockError, RadioBlockMissing
from .const import (
    CONF_PLAY_ONLY,
    DOMAIN,
    SCAN_INTERVAL_PARTY,
    SCAN_INTERVAL_SPEAKER_LIST,
    SCAN_INTERVAL_SPEAKERS,
    SCAN_INTERVAL_STATION_LIST,
    SCAN_INTERVAL_STATIONS,
    SCAN_INTERVAL_SUMMARY,
)

_LOGGER = logging.getLogger(__name__)
DECISIONS_RETRY = 600   # seconds


class StationsCoordinator(DataUpdateCoordinator[dict[str, dict]]):
    """Live state of all running stations, keyed by station id."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry, api: RadioBlockApi) -> None:
        super().__init__(hass, _LOGGER, config_entry=entry, name=f"{DOMAIN} stations",
                         update_interval=timedelta(seconds=SCAN_INTERVAL_STATIONS))
        self.api = api
        self._decisions_off_until = 0.0       # older RadioBlock versions lack /events: ask again after a while

    async def _decision(self, sid: str) -> dict | None:
        try:
            return await self.api.last_decision(sid)
        except RadioBlockError as err:
            if "endpoint missing" in str(err):         # maybe updated later: try again in 10 minutes
                self._decisions_off_until = time.monotonic() + DECISIONS_RETRY
            return None

    async def _async_update_data(self) -> dict[str, dict]:
        try:
            rows = await self.api.stations()
        except RadioBlockAuthError as err:
            raise ConfigEntryAuthFailed(str(err)) from err
        except RadioBlockError as err:
            raise UpdateFailed(str(err)) from err
        out = {r["id"]: r for r in rows if isinstance(r, dict) and r.get("id")}
        if out and time.monotonic() >= self._decisions_off_until:
            found = await asyncio.gather(*(self._decision(sid) for sid in out))
            for sid, ev in zip(out, found):
                out[sid]["_decision"] = ev
        return out


class StationListCoordinator(DataUpdateCoordinator[dict[str, dict] | None]):
    """All stations as configured, also the ones switched off: {id: {"name", "enabled"}}.

    None while RadioBlock cannot switch a single station (before 1b0d7e0): then there are no on/off switches."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry, api: RadioBlockApi) -> None:
        super().__init__(hass, _LOGGER, config_entry=entry, name=f"{DOMAIN} station list",
                         update_interval=timedelta(seconds=SCAN_INTERVAL_STATION_LIST))
        self.api = api
        self._ask_after = 0.0                    # when to ask again whether RadioBlock can switch stations

    async def _async_update_data(self) -> dict[str, dict] | None:
        try:
            if self._ask_after is not None:
                if time.monotonic() < self._ask_after:
                    return None
                if not await self.api.can_switch_stations():   # maybe RadioBlock is updated later
                    self._ask_after = time.monotonic() + DECISIONS_RETRY
                    return None
                self._ask_after = None
            data = await self.api.settings()
        except RadioBlockAuthError as err:
            raise ConfigEntryAuthFailed(str(err)) from err
        except RadioBlockError as err:
            raise UpdateFailed(str(err)) from err
        rows = data.get("stations") if isinstance(data, dict) else None
        return {s["id"]: {"name": s.get("name") or s["id"], "enabled": s.get("enabled", True) is not False}
                for s in rows or [] if isinstance(s, dict) and s.get("id")}


class SummaryCoordinator(DataUpdateCoordinator[dict]):
    """Today's numbers from /api/summary."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry, api: RadioBlockApi) -> None:
        super().__init__(hass, _LOGGER, config_entry=entry, name=f"{DOMAIN} summary",
                         update_interval=timedelta(seconds=SCAN_INTERVAL_SUMMARY))
        self.api = api

    async def _async_update_data(self) -> dict:
        try:
            return await self.api.summary()
        except RadioBlockAuthError as err:
            raise ConfigEntryAuthFailed(str(err)) from err
        except RadioBlockError as err:
            raise UpdateFailed(str(err)) from err


class PartyCoordinator(DataUpdateCoordinator[dict | None]):
    """The party stream from /api/party; None while RadioBlock has no party mode."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry, api: RadioBlockApi) -> None:
        super().__init__(hass, _LOGGER, config_entry=entry, name=f"{DOMAIN} party",
                         update_interval=timedelta(seconds=SCAN_INTERVAL_PARTY))
        self.api = api

    async def _async_update_data(self) -> dict | None:
        try:
            data = await self.api.party()
        except RadioBlockAuthError as err:
            raise ConfigEntryAuthFailed(str(err)) from err
        except RadioBlockMissing:
            return None
        except RadioBlockError as err:
            raise UpdateFailed(str(err)) from err
        if isinstance(data, dict):
            data["_at"] = time.time()          # when "pos" was true: the card moves the bar on from here
        return data if isinstance(data, dict) else None


class SpeakersCoordinator(DataUpdateCoordinator[dict | None]):
    """Sonos and AirPlay speakers with their Sonos groups; None while RadioBlock has no speaker service.

    Each look asks every speaker on the network, so it runs only every 30 s and right after a command.
    With "play only" (an option of the integration) only the names are needed: RadioBlock asks no speaker,
    the list is fetched every 10 minutes and there are no media players, only the actions."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry, api: RadioBlockApi) -> None:
        self.play_only = bool(entry.options.get(CONF_PLAY_ONLY, entry.data.get(CONF_PLAY_ONLY, False)))
        every = SCAN_INTERVAL_SPEAKER_LIST if self.play_only else SCAN_INTERVAL_SPEAKERS
        super().__init__(hass, _LOGGER, config_entry=entry, name=f"{DOMAIN} speakers",
                         update_interval=timedelta(seconds=every))
        self.api = api
        self._later = None

    async def _async_update_data(self) -> dict | None:
        try:
            data = await self.api.speakers()
            groups = [] if data.get("quiet") else await self.api.speaker_groups()
        except RadioBlockAuthError as err:
            raise ConfigEntryAuthFailed(str(err)) from err
        except RadioBlockMissing:
            return None
        except RadioBlockError as err:
            raise UpdateFailed(str(err)) from err
        speakers = {s["id"]: s for s in data.get("speakers") or [] if isinstance(s, dict) and s.get("id")}
        group_of = {m["id"]: g for g in groups for m in g.get("members") or []}
        return {"speakers": speakers, "groups": groups, "group_of": group_of,
                "stations": data.get("stations") or [], "quiet": bool(data.get("quiet"))}

    async def after_command(self) -> None:
        """Look again now, and once more a few seconds later: Sonos takes a moment to start or to regroup."""
        await self.async_request_refresh()
        if self.play_only:                      # no state to show: the list is all that may have changed
            return
        if self._later:
            self._later()

        async def again(_now) -> None:
            self._later = None
            await self.async_refresh()

        self._later = async_call_later(self.hass, 4, again)

    def cancel_later(self) -> None:
        if self._later:
            self._later()
            self._later = None
