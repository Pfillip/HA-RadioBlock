"""RadioBlock: ad-free web radio, seen and controlled from Home Assistant."""
from __future__ import annotations

from dataclasses import dataclass
import logging
from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CONF_HOST, CONF_PORT, Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.typing import ConfigType

from .api import RadioBlockApi
from .const import CARD_URL, CONF_API_KEY, DOMAIN
from . import services
from .coordinator import PartyCoordinator, SpeakersCoordinator, StationsCoordinator, SummaryCoordinator

PLATFORMS = [Platform.SENSOR, Platform.BINARY_SENSOR, Platform.SWITCH, Platform.BUTTON, Platform.SELECT, Platform.IMAGE,
             Platform.MEDIA_PLAYER]
VERSION = "0.5.0"
_LOGGER = logging.getLogger(__name__)


@dataclass
class RadioBlockData:
    api: RadioBlockApi
    stations: StationsCoordinator
    summary: SummaryCoordinator
    party: PartyCoordinator
    speakers: SpeakersCoordinator


type RadioBlockConfigEntry = ConfigEntry[RadioBlockData]


CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


def _lovelace_resources(hass: HomeAssistant):
    """The dashboard resources, when they are kept in storage (not in YAML); None otherwise."""
    data = hass.data.get("lovelace")
    res = getattr(data, "resources", None)
    if res is None and isinstance(data, dict):               # Home Assistant before 2025.2
        res = data.get("resources")
    return res if res is not None and hasattr(res, "async_create_item") else None


async def _ensure_resource(hass: HomeAssistant, url: str) -> None:
    """Add the cards to Settings › Dashboards › Resources, like HACS does for cards.

    Dashboards load their resources each time they are built, also in a browser or the app that was already
    open when the integration was installed or updated; an outdated entry of ours gets the new version."""
    res = _lovelace_resources(hass)
    if res is None:
        return
    try:
        if hasattr(res, "_async_ensure_loaded"):
            await res._async_ensure_loaded()
        elif not getattr(res, "loaded", True):
            await res.async_load()
            res.loaded = True
        ours = [i for i in res.async_items() if str(i.get("url", "")).startswith(CARD_URL)]
        if not ours:
            await res.async_create_item({"res_type": "module", "url": url})
        elif ours[0].get("url") != url:
            await res.async_update_item(ours[0]["id"], {"res_type": "module", "url": url})
    except Exception:                                         # noqa: BLE001 - the cards also load without it
        _LOGGER.warning("Could not add the RadioBlock cards to the dashboard resources", exc_info=True)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Serve the cards and load them on every dashboard, whether or not RadioBlock is reachable right now."""
    path = Path(__file__).parent / "www" / "radioblock-cards.js"
    mtime = await hass.async_add_executor_job(lambda: int(path.stat().st_mtime))   # no disk access in the event loop
    url = f"{CARD_URL}?v={VERSION}-{mtime}"
    await hass.http.async_register_static_paths([StaticPathConfig(CARD_URL, str(path), False)])
    add_extra_js_url(hass, url)                  # every page that is loaded from now on
    await _ensure_resource(hass, url)            # dashboards, also in pages that were already open
    services.async_register(hass)                # actions for automations
    return True


async def async_setup_entry(hass: HomeAssistant, entry: RadioBlockConfigEntry) -> bool:
    api = RadioBlockApi(async_get_clientsession(hass), entry.data[CONF_HOST], entry.data[CONF_PORT],
                        entry.options.get(CONF_API_KEY, entry.data.get(CONF_API_KEY)))
    stations = StationsCoordinator(hass, entry, api)
    summary = SummaryCoordinator(hass, entry, api)
    await stations.async_config_entry_first_refresh()
    await summary.async_config_entry_first_refresh()
    party = PartyCoordinator(hass, entry, api)               # data None: RadioBlock without party mode
    speakers = SpeakersCoordinator(hass, entry, api)         # data None: no speaker service set up
    await party.async_config_entry_first_refresh()
    await speakers.async_config_entry_first_refresh()
    entry.async_on_unload(speakers.cancel_later)
    entry.runtime_data = RadioBlockData(api, stations, summary, party, speakers)
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    entry.async_on_unload(entry.add_update_listener(_reload))
    return True


async def _reload(hass: HomeAssistant, entry: RadioBlockConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: RadioBlockConfigEntry) -> bool:
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)


async def async_remove_entry(hass: HomeAssistant, entry: RadioBlockConfigEntry) -> None:
    """The last RadioBlock removed: take the cards out of the dashboard resources again."""
    if any(e.entry_id != entry.entry_id for e in hass.config_entries.async_entries(DOMAIN)):
        return
    res = _lovelace_resources(hass)
    if res is None:
        return
    try:
        for item in list(res.async_items()):
            if str(item.get("url", "")).startswith(CARD_URL):
                await res.async_delete_item(item["id"])
    except Exception:                                         # noqa: BLE001
        _LOGGER.warning("Could not remove the RadioBlock cards from the dashboard resources", exc_info=True)
