"""Small client for the RadioBlock web API."""
from __future__ import annotations

import asyncio
from typing import Any
from urllib.parse import quote, urlencode

import aiohttp


class RadioBlockError(Exception):
    """RadioBlock is not reachable or answered with an error."""


class RadioBlockAuthError(RadioBlockError):
    """The API key is missing or wrong."""


class RadioBlockMissing(RadioBlockError):
    """This part of RadioBlock is not there (older version, or the speaker service is not set up)."""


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
                        raise RadioBlockMissing("endpoint missing – is RadioBlock up to date?")
                    if resp.status == 503:
                        raise RadioBlockMissing(msg or "not available")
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

    async def cover(self, title: str, cached: bool = True) -> bytes | None:
        """JPEG cover of a song; None if there is none. cached: only what RadioBlock has on disk (it never asks
        iTunes then); otherwise RadioBlock looks it up once and keeps it."""
        headers = {"Authorization": f"Bearer {self._key}"} if self._key else {}
        try:
            async with self._session.get(self.base + "/api/cover", params={"title": title, "cached": "1"} if cached else {"title": title}, headers=headers,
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
    async def settings(self) -> dict:
        """All stations as configured, also those switched off (GET /api/stations lists only running ones)."""
        return await self._request("GET", "/api/settings")

    async def can_switch_stations(self) -> bool:
        """Whether RadioBlock can switch a single station on and off (PATCH, new in RadioBlock 1b0d7e0).

        Asks about a station that does not exist: a RadioBlock that knows PATCH answers 404 with its own
        message, an older one refuses the method. Nothing changes either way."""
        try:
            await self._request("PATCH", "/api/settings/stations/ha-probe-0", json={"enabled": True})
        except RadioBlockAuthError:          # writing needs a key: the switch will say so when used
            return True
        except RadioBlockMissing:            # 404 without a message: the route is not there
            return False
        except RadioBlockError as err:
            if err.__cause__ is not None:    # not reachable: no answer yet
                raise
            return not str(err).startswith("HTTP ")    # 404 with RadioBlock's message: PATCH is there
        return True

    async def station_enabled(self, sid: str, enabled: bool) -> dict:
        """Switch a station on or off. PATCH changes only this field; PUT would reset all the others."""
        try:
            return await self._request("PATCH", f"/api/settings/stations/{quote(sid)}", json={"enabled": enabled},
                                       timeout=30)
        except RadioBlockError as err:
            if str(err) == "HTTP 405":
                raise RadioBlockError("RadioBlock is too old to switch stations – please update it") from err
            raise

    async def set_mode(self, sid: str, mode: str) -> dict:
        return await self._request("POST", f"/api/stations/{sid}/mode", json={"mode": mode})

    async def ad_start(self, sid: str) -> dict:
        return await self._request("POST", f"/api/stations/{sid}/ad/start", json={"via": "homeassistant"})

    async def ad_end(self, sid: str) -> dict:
        return await self._request("POST", f"/api/stations/{sid}/ad/end")

    async def news_skip(self, sid: str) -> dict:
        """Skip the news running now, or the next ones, once (409 with RadioBlock's reason if there are none)."""
        return await self._request("POST", f"/api/stations/{quote(sid)}/news/skip")

    async def song_search(self, query: str, limit: int = 40) -> list[dict]:
        """Songs of the fill folders and archives of all stations (the most complete recording of each title)."""
        data = await self._request("GET", "/api/songs/search?" + urlencode({"q": query, "limit": limit}))
        items = data.get("items") if isinstance(data, dict) else None
        return [i for i in items or [] if isinstance(i, dict) and i.get("id")]

    async def station_wish(self, sid: str, song_id: str) -> dict:
        """"Your song, now": the song plays on the station at once, whole; then the programme goes on."""
        return await self._request("POST", f"/api/stations/{quote(sid)}/wish", json={"id": song_id}, timeout=30)

    async def rate_song(self, title: str, rating: int | None) -> dict:
        return await self._request("PUT", "/api/songs/rating", json={"title": title, "rating": rating})

    # --- party stream
    async def party(self) -> dict:
        return await self._request("GET", "/api/party")

    async def party_start(self) -> dict:
        return await self._request("POST", "/api/party/start", timeout=30)

    async def party_stop(self) -> dict:
        return await self._request("POST", "/api/party/stop", timeout=30)

    async def party_skip(self) -> dict:
        return await self._request("POST", "/api/party/skip")

    async def party_timer(self, minutes: float) -> dict:
        return await self._request("POST", "/api/party/timer", json={"minutes": minutes})

    async def party_settings(self, **changes: Any) -> dict:
        return await self._request("PUT", "/api/party/settings", json=changes)

    async def party_add(self, song_id: str) -> dict:
        return await self._request("POST", "/api/party/queue", json={"id": song_id, "name": "Home Assistant"})

    async def party_remove(self, wish_id: int) -> dict:
        return await self._request("DELETE", "/api/party/queue?" + urlencode({"wid": wish_id}))

    async def party_approve(self, wish_id: int, ok: bool) -> dict:
        return await self._request("POST", "/api/party/approve?" + urlencode({"wid": wish_id, "ok": int(ok)}))

    async def party_pool(self, query: str) -> list[dict]:
        return await self._request("GET", "/api/party/pool?" + urlencode({"q": query}))

    # --- speakers (RadioBlock passes these on to its speaker service)
    @staticmethod
    def _sp(sid: str) -> str:
        return "/api/speakers/" + quote(sid, safe=":")

    async def speakers(self) -> dict:
        return await self._request("GET", "/api/speakers", timeout=30)

    async def speaker_groups(self) -> list[dict]:
        data = await self._request("GET", "/api/speakers/groups", timeout=30)
        return (data.get("groups") or []) if isinstance(data, dict) else []

    async def speaker_play(self, sid: str, station: str) -> dict:
        return await self._request("POST", self._sp(sid) + "/play", json={"station": station}, timeout=30)

    async def speaker_stop(self, sid: str) -> dict:
        return await self._request("POST", self._sp(sid) + "/stop", timeout=30)

    async def speaker_volume(self, sid: str, volume: int) -> dict:
        return await self._request("POST", self._sp(sid) + "/volume", json={"volume": volume}, timeout=30)

    async def speaker_join(self, sid: str, to: str) -> dict:
        return await self._request("POST", self._sp(sid) + "/join", json={"to": to}, timeout=30)

    async def speaker_unjoin(self, sid: str) -> dict:
        return await self._request("POST", self._sp(sid) + "/unjoin", timeout=30)

    async def speaker_group_volume(self, sid: str, volume: int) -> dict:
        return await self._request("POST", self._sp(sid) + "/group-volume", json={"volume": volume}, timeout=30)

    async def speakers_quiet(self, quiet: bool) -> dict:
        return await self._request("POST", "/api/speakers/mode", json={"quiet": quiet})

    async def speakers_discover(self) -> dict:
        return await self._request("POST", "/api/speakers/discover", timeout=60)
