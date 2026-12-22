<div align="center">

<img src="https://raw.githubusercontent.com/Pfillip/HA-RadioBlock/main/custom_components/radioblock/brand/icon.png" alt="" width="96">

# RadioBlock for Home Assistant

**Connects Home Assistant to your RadioBlock server: see what every station plays, which song replaces the ads, and steer the stations – with song covers, three dashboard cards and no YAML needed.**

[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://hacs.xyz/docs/faq/custom_repositories)
[![Release](https://img.shields.io/github/v/release/Pfillip/HA-RadioBlock)](https://github.com/Pfillip/HA-RadioBlock/releases/latest)
[![Validate](https://github.com/Pfillip/HA-RadioBlock/actions/workflows/validate.yml/badge.svg)](https://github.com/Pfillip/HA-RadioBlock/actions/workflows/validate.yml)
[![License: MIT](https://img.shields.io/github/license/Pfillip/HA-RadioBlock)](LICENSE)

[Requirements](#requirements) · [Installation](#installation) · [Setup](#setup) · [Cards](#cards) · [Entities](#entities) · [Troubleshooting](#troubleshooting)

</div>

> [!IMPORTANT]
> **This integration does not filter any ads itself.** It only connects Home Assistant to a **RadioBlock server**, which you
> install and run **separately** in your network (for example with Docker on a home server). Without a running RadioBlock
> server there is nothing to connect to: the integration cannot be set up and the cards stay empty.
>
> **RadioBlock itself is not publicly available yet.** This repository only holds the Home Assistant side; a link to the
> server will follow here once it is published.

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="https://raw.githubusercontent.com/Pfillip/HA-RadioBlock/main/docs/images/station-dark.png" alt="Station card in a dark theme during an ad break: the replacement song with its cover, a red badge Instead of ads for 0:45 by AI, rating buttons, what is live on air, the buttons Ad now, Ad over and Turn filter off, the lead time and the last decision">
      <p align="center"><b>During an ad break</b><br><sub>the replacement song and its cover</sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="https://raw.githubusercontent.com/Pfillip/HA-RadioBlock/main/docs/images/station-light.png" alt="Station card in a light theme with the station's own programme, the song rated good, and the song that is live on air 61 seconds ahead">
      <p align="center"><b>Programme</b><br><sub>colors follow your Home Assistant theme</sub></p>
    </td>
  </tr>
  <tr>
    <td colspan="2" valign="top" align="center">
      <img src="https://raw.githubusercontent.com/Pfillip/HA-RadioBlock/main/docs/images/overview.png" alt="Overview card with three stations, one replacing an ad, one playing its programme, one with news and the filter off; below it the card with today's numbers" width="50%">
      <p align="center"><b>Overview and today's numbers</b></p>
    </td>
  </tr>
</table>

<sub>All pictures use simulated stations and songs; the covers are drawn for the pictures.</sub>

## Requirements

| You need | |
|---|---|
| **A RadioBlock server** | A separate application, **not part of this repository and not installed by it**. It runs on its own computer or container in your network and does the actual work. It is **not publicly available yet**. |
| Home Assistant | 2025.1 or later, able to reach the RadioBlock web interface (host and port) in your network |
| An API key | Only if your RadioBlock is protected |

### What RadioBlock is – and what this integration is

**RadioBlock** is a server for your home network that takes web radio streams, detects the ads (station markers, recognised spots, an AI that learns from your reports) and replaces them with music. You listen to its streams on any player – Sonos, HomePods, VLC, Home Assistant.

**This integration** is only the bridge: it reads from RadioBlock what is happening and sends your commands (filter, report an ad, rating) back to it. Everything else – the streams, the ad detection, the replacement music, the covers – comes from the RadioBlock server.

## Features

- 📻 **A device per station** – state, what you hear, what replaces the ads, lead time, news, ads and the last decision, each as an entity for your automations.
- 🖼️ **Song covers** – the cover of what the stream sends right now, also of the replacement song, as an image entity that works away from home too.
- 🎛️ **Control** – turn the ad filter on and off, report an ad and its end, rate the song you hear 👍 😐 👎.
- 🃏 **Three cards** – a station card in the style of a media player, an overview of all stations and today's numbers. The integration loads them itself, no resource to add; set up in the visual editor.
- 📊 **Today's numbers** – ads skipped, breaks replaced, cuts, listeners and problems of the server.
- 🌍 **English and German** – entities, states, errors and cards.
- 🔐 **API keys** – works with a protected RadioBlock; enter the key when you add the integration, change it later.

<!-- ha-marketplace:exclude-start -->
## Installation

### Marketplace / HACS (recommended)

[![Open your Home Assistant instance and open this repository in the Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=Pfillip&repository=HA-RadioBlock&category=integration)
[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=Pfillip&repository=HA-RadioBlock&category=integration)

The first button opens the Marketplace (Home Assistant 2026.11 and later), the second one HACS – it also reaches the Marketplace on newer versions. If RadioBlock is not listed yet, both offer to add it as a custom repository.

Or by hand: Marketplace (or HACS) → ⋮ → **Custom repositories** → add `https://github.com/Pfillip/HA-RadioBlock` with type **Integration**, then download **RadioBlock** and restart Home Assistant.

<details>
<summary>Manual installation</summary>

1. Download the source of the [latest release](https://github.com/Pfillip/HA-RadioBlock/releases/latest).
2. Copy `custom_components/radioblock` to `config/custom_components/radioblock`.
3. Restart Home Assistant.

</details>

Requires Home Assistant 2025.1 or later and a **RadioBlock server that already runs in your network** – see [Requirements](#requirements).
<!-- ha-marketplace:exclude-end -->

## Setup

First make sure your RadioBlock server runs and its web interface opens in a browser. Then:

**Settings → Devices & services → Add integration → RadioBlock**

| Field | Example | |
|---|---|---|
| Host | `192.168.1.20` | The computer RadioBlock runs on, without `http://` |
| Port | `8080` | Port of the RadioBlock web interface |
| API key | `rb_…` | Only if RadioBlock is protected (RadioBlock → Access). Best create a key of its own named "Home Assistant" |

Change or remove the key later under **Configure**. If RadioBlock stops accepting it, Home Assistant asks for a new one.

## Quick start

The three cards come with the integration – nothing else to install. After adding RadioBlock, reload the browser once, then choose **Add card** in a dashboard and look for **RadioBlock**. Or in YAML:

```yaml
type: custom:radioblock-station-card
entity: sensor.sunset_radio_state     # any entity of the station
```

```yaml
type: custom:radioblock-overview-card
title: Radio
```

```yaml
type: custom:radioblock-stats-card
```

## Cards

### Station card

The station's name with two chips – *Programme*, *Ad* or *News*, and *Filter on/off* – then the title you hear, large. Below it the cover, blurred as the background too, with the rating buttons on the right. While an ad is replaced, the title is the replacement song (♪) and a red badge says since when and who found the ad (AI, recognised, marker, jingle, reported). At the bottom of the picture, what is live on air right now and how far ahead. Then **Ad now!**, **Ad over** and **Turn filter off/on**, the lead time with its target and the cuts, and the last decision RadioBlock made, for example *Replacement planned: "…" · 124 BPM / 122 BPM · Tempo +1.6 % · on the beat, 1.5 s fade · 86 candidates*.

A second tap on the chosen rating takes it back. Tap the title, a chip or a line for its more-info dialog.

| Option | Type | Default | What it does |
|---|---|---|---|
| `entity` | entity | – | Any entity of the station, for example its state sensor |
| `name` | text | name of the station | Your own title |
| `image` | URL | – | A picture for songs without a cover, for example a station logo in `config/www/` (`/local/logo.png`) |
| `hide_report` | boolean | `false` | Hide **Ad now!** and **Ad over** |
| `hide_details` | boolean | `false` | Hide the lead time and the last decision |
| `keep_case` | boolean | `false` | Keep ALL-CAPS titles as the station sends them |

### Overview card

One row per station: an icon in the color of what is happening (red ad, blue news, grey filter off), the title or the replacement, and the filter switch.

| Option | Type | Default | What it does |
|---|---|---|---|
| `title` | text | – | Heading |
| `keep_case` | boolean | `false` | Keep ALL-CAPS titles |

### Today card

Ads skipped, breaks replaced, cut, listeners, and a note when RadioBlock reports problems.

| Option | Type | Default | What it does |
|---|---|---|---|
| `title` | text | *RadioBlock today* | Heading; an empty text hides it |

## Entities

Each station is a device; the names follow the language of Home Assistant.

| Entity | Type | What it shows |
|---|---|---|
| State | sensor | Starting, buffering, playing, underrun. Attributes: `mode`, `last_error`, `public_url` … |
| Now playing | sensor | The title that reaches the listener. Attributes: `live_title` (live, before the lead time), `rating` |
| Replacement | sensor | The song that runs instead of the ad (empty otherwise) |
| Lead time | sensor (s) | How far behind the live stream you listen. Attributes: `target`, `min`, `max`, `adjusting`, `cuts` |
| Last decision | sensor | Replacement planned, ad cut out, extra song, replacement started, song skipped. Attributes: `text`, `time`, `title`, `program_bpm`, `song_bpm`, `factor`, `fade`, `pool` |
| Cover | image | Cover of the title sent right now. Attributes: `title`, `has_cover` |
| Ad | binary sensor | On while an ad runs. Attributes: `started`, `source`, `replacement`, `reported` |
| News | binary sensor | On during the news |
| Stream connected | binary sensor | Connection to the source stream (diagnostic) |
| Ad filter | switch | On = filter, off = bypass |
| Report ad / Ad over | button | Report an ad from now on, and its end |
| Rating | select | 👍 good / 😐 okay / 👎 bad / – none for the song you hear |

A device **RadioBlock** for the server adds *Replaced today*, *Cut today*, *Ads skipped today* (min), *Listeners* and *Problems*.

A station you switch off in RadioBlock becomes unavailable; a new one shows up by itself.

### Automation example

```yaml
# Dim the living room lights while an ad is replaced
triggers:
  - trigger: state
    entity_id: binary_sensor.sunset_radio_ad
    to: "on"
actions:
  - action: light.turn_on
    target: { entity_id: light.living_room }
    data: { brightness_pct: 30 }
```

## How it works

Home Assistant asks RadioBlock every 5 seconds for all stations (`GET /api/stations`) and for each station's last decision (`GET /api/stations/{id}/events`), and every minute for today's numbers (`GET /api/summary`). RadioBlock finds the covers itself, ahead of time, and says in the station status whether it has one; Home Assistant then only fetches the finished picture (`GET /api/cover?…&cached=1`) and serves it, so it also works away from home. Everything stays in your network.

## Troubleshooting

- **"Custom element doesn't exist: radioblock-…-card".** The cards come with the integration and load once RadioBlock is added under *Devices & services*. Reload the browser page (or restart the Home Assistant app) once after installing or updating; they are also listed under **Settings → Dashboards → Resources**.
- **The cards still look like the old version after an update.** Reload the page with an empty cache, or restart the Home Assistant app.
- **"Last decision" or the cover stay empty.** Your RadioBlock server is older than these features; the rest works. Home Assistant asks again every 10 minutes, so after an update they appear by themselves.
- **"RadioBlock cannot be reached".** The integration needs a RadioBlock server that already runs – it does not bring one along. Check host and port: the RadioBlock web interface must open at `http://<host>:<port>` from the Home Assistant machine.
- **"The API key is wrong".** Create a new key in RadioBlock → Access and enter it under **Configure**.

<!-- ha-marketplace:exclude-start -->
## Development

The integration is plain Python in `custom_components/radioblock/`; the cards are one JavaScript file without a build step, `custom_components/radioblock/www/radioblock-cards.js`, which the integration serves and loads on every dashboard.

- Test in a container: `docker run -d -p 8123:8123 -v "$PWD/config:/config" -v "$PWD/custom_components/radioblock:/config/custom_components/radioblock:ro" ghcr.io/home-assistant/home-assistant:stable`
- Validate like the catalog: `docker run --rm -v "$PWD:/github/workspace:ro" ghcr.io/home-assistant/hassfest`; GitHub runs hassfest and the HACS action on every push.
- `docs/make-images.ps1` renders the pictures of this README and the social preview from `docs/shot.html` with simulated stations (needs Edge or Chrome).

Releases: bump `version` in `manifest.json`, then publish a release with a matching tag like `v0.4.1`.
<!-- ha-marketplace:exclude-end -->

## License

MIT, see [LICENSE](LICENSE).
