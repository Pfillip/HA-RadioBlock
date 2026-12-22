"""Small client for the RadioBlock web API."""
from __future__ import annotations

import asyncio
from typing import Any

import aiohttp


class RadioBlockError(Exception):
    """RadioBlock is not reachable or answered with an error."""


class RadioBlockAuthError(RadioBlockError):
    """The API key is missing or wrong."""


class RadioBlockApi:
    def __init__(self, session: aiohttp.ClientSession, host: str, port: int, api_key: str | None = None) -> None:
        self._session = session
        self.base = f"http://{host}:{port}"
        self._key = api_key or None

    async def _request(self, method: str, path: str, json: Any = None, timeout: float = 10) -> Any:
        headers = {"Authorization": f"Bearer {self._key}"} if self._key else {}
        try:
            async with self._session.request(method, self.base + path, json=json, headers=headers,
                                             timeout=aiohttp.ClientTimeout(total=timeout)) as resp:
                if resp.status == 401:
                    raise RadioBlockAuthError("API key missing or wrong")
                try:
                    data = await resp.json(content_type=None)
                except ValueError:
                    data = None
                if resp.status >= 400:
                    msg = data.get("error") if isinstance(data, dict) else None
                    if resp.status == 404 and not msg:
                        msg = "endpoint missing – is RadioBlock up to date?"
                    raise RadioBlockError(msg or f"HTTP {resp.status}")
                if data is None:
                    raise RadioBlockError("no valid answer (not JSON)")
                return data
        except (aiohttp.ClientError, asyncio.TimeoutError) as err:
            raise RadioBlockError(f"{type(err).__name__}: {err}") from err

    # --- reading
    async def stations(self) -> list[dict]:
        return await self._request("GET", "/api/stations")

    async def last_decision(self, sid: str) -> dict | None:
        """Newest replacement decision of a station (plan, cut, extra song, replacement, skipped song)."""
        data = await self._request("GET", f"/api/stations/{sid}/events?kinds=plan,cut,insert,replace,skip&limit=1&hours=24")
        evs = data.get("events") if isinstance(data, dict) else None
        return evs[0] if evs else None

    async def cover(self, title: str) -> bytes | None:
        """JPEG cover of a song as RadioBlock has it on disk (never makes it ask iTunes); None if there is none."""
        headers = {"Authorization": f"Bearer {self._key}"} if self._key else {}
        try:
            async with self._session.get(self.base + "/api/cover", params={"title": title, "cached": "1"}, headers=headers,
                                         timeout=aiohttp.ClientTimeout(total=25)) as resp:
                if resp.status == 401:
                    raise RadioBlockAuthError("API key missing or wrong")
                if resp.status != 200 or not resp.headers.get("Content-Type", "").startswith("image/"):
                    return None
                return await resp.read()
        except (aiohttp.ClientError, asyncio.TimeoutError) as err:
            raise RadioBlockError(f"{type(err).__name__}: {err}") from err

    async def summary(self) -> dict:
        return await self._request("GET", "/api/summary", timeout=20)

    async def access(self) -> dict:
        return await self._request("GET", "/api/access")

    async def check_write(self) -> None:
        """A write request that changes nothing: proves the key may write."""
        await self._request("PUT", "/api/keys/settings", json={})

    # --- actions
    async def set_mode(self, sid: str, mode: str) -> dict:
        return await self._request("POST", f"/api/stations/{sid}/mode", json={"mode": mode})

    async def ad_start(self, sid: str) -> dict:
        return await self._request("POST", f"/api/stations/{sid}/ad/start", json={"via": "homeassistant"})

    async def ad_end(self, sid: str) -> dict:
        return await self._request("POST", f"/api/stations/{sid}/ad/end")

    async def rate_song(self, title: str, rating: int | None) -> dict:
        return await self._request("PUT", "/api/songs/rating", json={"title": title, "rating": rating})
