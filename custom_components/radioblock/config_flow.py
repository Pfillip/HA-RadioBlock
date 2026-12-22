"""Config flow: where RadioBlock runs, and optionally an API key."""
from __future__ import annotations

from collections.abc import Mapping
from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.const import CONF_HOST, CONF_PORT
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .api import RadioBlockApi, RadioBlockAuthError, RadioBlockError
from .const import CONF_API_KEY, DEFAULT_PORT, DOMAIN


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
            errors = await _check(self.hass, host, port, key)
            if not errors:
                data = {CONF_HOST: host, CONF_PORT: port}
                if key:
                    data[CONF_API_KEY] = key
                return self.async_create_entry(title=f"RadioBlock ({host})", data=data)
        schema = vol.Schema({
            vol.Required(CONF_HOST, default=(user_input or {}).get(CONF_HOST, "")): str,
            vol.Required(CONF_PORT, default=(user_input or {}).get(CONF_PORT, DEFAULT_PORT)): vol.Coerce(int),
            vol.Optional(CONF_API_KEY): str,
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
                                    data_schema=vol.Schema({vol.Optional(CONF_API_KEY): str}))

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return RadioBlockOptionsFlow()


class RadioBlockOptionsFlow(OptionsFlow):
    """Change or remove the API key later."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        entry = self.config_entry
        errors: dict[str, str] = {}
        if user_input is not None:
            key = (user_input.get(CONF_API_KEY) or "").strip()
            errors = await _check(self.hass, entry.data[CONF_HOST], entry.data[CONF_PORT], key or None)
            if not errors:
                return self.async_create_entry(data={CONF_API_KEY: key})
        return self.async_show_form(step_id="init", errors=errors,
                                    data_schema=vol.Schema({vol.Optional(CONF_API_KEY): str}))
