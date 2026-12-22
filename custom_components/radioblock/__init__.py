"""RadioBlock: ad-free web radio, seen and controlled from Home Assistant."""
from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CONF_HOST, CONF_PORT, Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .api import RadioBlockApi
from .const import CARD_URL, CONF_API_KEY, DOMAIN
from .coordinator import StationsCoordinator, SummaryCoordinator

PLATFORMS = [Platform.SENSOR, Platform.BINARY_SENSOR, Platform.SWITCH, Platform.BUTTON, Platform.SELECT, Platform.IMAGE]
VERSION = "0.4.1"


@dataclass
class RadioBlockData:
    api: RadioBlockApi
    stations: StationsCoordinator
    summary: SummaryCoordinator


type RadioBlockConfigEntry = ConfigEntry[RadioBlockData]


async def _register_cards(hass: HomeAssistant) -> None:
    """Serve the Lovelace cards and load them on every dashboard (once per HA start)."""
    if hass.data.get(f"{DOMAIN}_cards"):
        return
    hass.data[f"{DOMAIN}_cards"] = True
    path = Path(__file__).parent / "www" / "radioblock-cards.js"
    mtime = await hass.async_add_executor_job(lambda: int(path.stat().st_mtime))   # no disk access in the event loop
    await hass.http.async_register_static_paths([StaticPathConfig(CARD_URL, str(path), False)])
    add_extra_js_url(hass, f"{CARD_URL}?v={VERSION}-{mtime}")


async def async_setup_entry(hass: HomeAssistant, entry: RadioBlockConfigEntry) -> bool:
    api = RadioBlockApi(async_get_clientsession(hass), entry.data[CONF_HOST], entry.data[CONF_PORT],
                        entry.options.get(CONF_API_KEY, entry.data.get(CONF_API_KEY)))
    stations = StationsCoordinator(hass, entry, api)
    summary = SummaryCoordinator(hass, entry, api)
    await stations.async_config_entry_first_refresh()
    await summary.async_config_entry_first_refresh()
    entry.runtime_data = RadioBlockData(api, stations, summary)
    await _register_cards(hass)
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    entry.async_on_unload(entry.add_update_listener(_reload))
    return True


async def _reload(hass: HomeAssistant, entry: RadioBlockConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: RadioBlockConfigEntry) -> bool:
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
