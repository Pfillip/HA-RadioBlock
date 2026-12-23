"""Config flow: where RadioBlock runs, optionally an API key, and whether the speakers only play."""
from __future__ import annotations

from collections.abc import Mapping
from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.const import CONF_HOST, CONF_PORT
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.selector import TextSelector, TextSelectorConfig, TextSelectorType

from .api import RadioBlockApi, RadioBlockAuthError, RadioBlockError, RadioBlockMissing
from .const import CONF_API_KEY, CONF_PLAY_ONLY, DEFAULT_PORT, DOMAIN

SECRET = TextSelector(TextSelectorConfig(type=TextSelectorType.PASSWORD))


async def _check(hass: HomeAssistant, host: str, port: int, key: str | None) -> dict[str, str]:
    """Empty dict when RadioBlock answers and the key (if any, or if needed) works."""
    api = RadioBlockApi(async_get_clientsession(hass), host, port, key)
    try:
        access = await api.access()
        await api.stations()
        if key:
            await api.check_write()
        elif access.get("protected"):
            return {"base": "key_needed"}
    except RadioBlockAuthError:
        return {"base": "invalid_auth"}
    except RadioBlockError:
        return {"base": "cannot_connect"}
    return {}


async def _play_only(hass: HomeAssistant, host: str, port: int, key: str | None, on: bool) -> dict[str, str]:
    """Tell RadioBlock whether to ask the speakers; fine if it has no speaker service."""
    try:
        await RadioBlockApi(async_get_clientsession(hass), host, port, key).speakers_quiet(on)
    except RadioBlockMissing:
        pass
    except RadioBlockError:
        return {"base": "cannot_connect"}
    return {}


class RadioBlockConfigFlow(ConfigFlow, domain=DOMAIN):
    VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            host = user_input[CONF_HOST].strip().removeprefix("http://").rstrip("/")
            port = int(user_input[CONF_PORT])
            key = (user_input.get(CONF_API_KEY) or "").strip() or None
            await self.async_set_unique_id(f"{host}:{port}")
            self._abort_if_unique_id_configured()
            play_only = bool(user_input.get(CONF_PLAY_ONLY))
            errors = await _check(self.hass, host, port, key)
            if not errors and play_only:
                errors = await _play_only(self.hass, host, port, key, True)
            if not errors:
                data = {CONF_HOST: host, CONF_PORT: port}
                if key:
                    data[CONF_API_KEY] = key
                return self.async_create_entry(title=f"RadioBlock ({host})", data=data,
                                               options={CONF_PLAY_ONLY: play_only})
        schema = vol.Schema({
            vol.Required(CONF_HOST, default=(user_input or {}).get(CONF_HOST, "")): str,
            vol.Required(CONF_PORT, default=(user_input or {}).get(CONF_PORT, DEFAULT_PORT)): vol.Coerce(int),
            vol.Optional(CONF_API_KEY): SECRET,
            vol.Optional(CONF_PLAY_ONLY, default=(user_input or {}).get(CONF_PLAY_ONLY, False)): bool,
        })
        return self.async_show_form(step_id="user", data_schema=schema, errors=errors)

    async def async_step_reauth(self, entry_data: Mapping[str, Any]) -> ConfigFlowResult:
        return await self.async_step_reauth_confirm()

    async def async_step_reauth_confirm(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        entry = self._get_reauth_entry()
        errors: dict[str, str] = {}
        if user_input is not None:
            key = (user_input.get(CONF_API_KEY) or "").strip() or None
            errors = await _check(self.hass, entry.data[CONF_HOST], entry.data[CONF_PORT], key)
            if not errors:
                data = {k: v for k, v in entry.data.items() if k != CONF_API_KEY}
                if key:
                    data[CONF_API_KEY] = key
                self.hass.config_entries.async_update_entry(
                    entry, options={k: v for k, v in entry.options.items() if k != CONF_API_KEY})
                return self.async_update_reload_and_abort(entry, data=data)
        return self.async_show_form(step_id="reauth_confirm", errors=errors,
                                    data_schema=vol.Schema({vol.Optional(CONF_API_KEY): SECRET}))

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return RadioBlockOptionsFlow()


class RadioBlockOptionsFlow(OptionsFlow):
    """Change or remove the API key; speakers: play only, or with state and media players."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        entry = self.config_entry
        host, port = entry.data[CONF_HOST], entry.data[CONF_PORT]
        key_now = entry.options.get(CONF_API_KEY, entry.data.get(CONF_API_KEY)) or ""
        play_now = bool(entry.options.get(CONF_PLAY_ONLY, entry.data.get(CONF_PLAY_ONLY, False)))
        errors: dict[str, str] = {}
        if user_input is not None:
            key = (user_input.get(CONF_API_KEY) or "").strip()
            play_only = bool(user_input.get(CONF_PLAY_ONLY))
            errors = await _check(self.hass, host, port, key or None)
            if not errors and play_only != play_now:
                errors = await _play_only(self.hass, host, port, key or None, play_only)
            if not errors:
                return self.async_create_entry(data={CONF_API_KEY: key, CONF_PLAY_ONLY: play_only})
            key_now, play_now = key, play_only
        schema = vol.Schema({
            vol.Optional(CONF_API_KEY, description={"suggested_value": key_now}): SECRET,
            vol.Optional(CONF_PLAY_ONLY, default=play_now): bool,
        })
        return self.async_show_form(step_id="init", errors=errors, data_schema=schema)
