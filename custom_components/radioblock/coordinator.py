"""Polling of the RadioBlock API."""
from __future__ import annotations

import asyncio
from datetime import timedelta
import logging
import time

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .api import RadioBlockApi, RadioBlockAuthError, RadioBlockError
from .const import DOMAIN, SCAN_INTERVAL_STATIONS, SCAN_INTERVAL_SUMMARY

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
