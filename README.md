<div align="center">

<img src="https://raw.githubusercontent.com/Pfillip/HA-RadioBlock/main/custom_components/radioblock/brand/icon.png" alt="" width="96">

# RadioBlock for Home Assistant

**Connects Home Assistant to your RadioBlock server: see what every station plays, which song replaces the ads, and steer the stations, the party stream and your speakers – with song covers, five dashboard cards and no YAML needed.**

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
  <tr>
    <td colspan="2" valign="top" align="center">
      <img src="https://raw.githubusercontent.com/Pfillip/HA-RadioBlock/main/docs/images/party.png" alt="Party card with the song now, its cover, progress, the next song, guest wishes with one waiting for approval, and the party settings; next to it the speakers card with a Sonos group playing the party, a speaker on another station, an AirPlay speaker that is off and a speaker on another source">
      <p align="center"><b>Party and speakers</b></p>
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
- 🎛️ **Control** – switch stations on and off, turn the ad filter on and off, report an ad and its end, rate the song you hear 👍 😐 👎.
- 🎵 **Your song – now** – pick a song and it plays on the station at once, whole, with a crossfade in and out; the programme waits and goes on where it was. From the station card or as an action.
- 🎉 **Party** – start and stop RadioBlock's party stream, skip, sleep timer, guest wishes (approve, decline, remove), add songs from its pool, energy curve, megamix and DJ announcements.
- 🔊 **Speakers** – the Sonos and AirPlay speakers RadioBlock plays on, as media players: station as source, volume, Sonos groups (join, leave, group volume). Or *play only*: no queries to the speakers, actions only.
- 🃏 **Five cards** – a station card in the style of a media player, an overview of all stations, today's numbers, the party and the speakers. The integration loads them itself, no resource to add; set up in the visual editor.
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
| Speakers: play only | off | RadioBlock only plays on your speakers and asks them nothing – for speakers that stutter when asked. There are no media players then; the actions choose the speakers from a list |

Change the key or *play only* later under **Configure**. If RadioBlock stops accepting it, Home Assistant asks for a new one.

## Quick start

The cards come with the integration – nothing else to install. After adding RadioBlock, reload the browser once, then choose **Add card** in a dashboard and look for **RadioBlock**. Or in YAML:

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

```yaml
type: custom:radioblock-party-card
```

```yaml
type: custom:radioblock-speakers-card
```

## Cards

### Station card

The station's name with two chips – *Programme*, *Ad* or *News*, and *Filter on/off* – then the title you hear, large. Below it the cover, blurred as the background too, with the rating buttons on the right. While an ad is replaced, the title is the replacement song (♪) and a red badge says since when and who found the ad (AI, recognised, marker, jingle, reported). At the bottom of the picture, what is live on air right now and how far ahead. Then **Ad now!**, **Ad over** and **Turn filter off/on**, the lead time with its target and the cuts, and the last decision RadioBlock made, for example *Replacement planned: "…" · 124 BPM / 122 BPM · Tempo +1.6 % · on the beat, 1.5 s fade · 86 candidates*.

**Your song – now** opens a search over the songs of all stations (fill folders and archives); tap a hit and it plays at once, whole, then the programme goes on where it was. While it plays, the chip and the badge say *Your song* and the button is locked – one song at a time. The button needs a RadioBlock with this feature.

**Skip the news** shows up once RadioBlock has detected news – already while they are still in the lead time, before they reach you, and until they are over: *Skip the coming news (in m:ss)*, then *Skip the news* while they run. One tap skips exactly these news once, like an ad: cut out if the lead time allows it, otherwise songs. Only for stations that keep their news, with the ad filter on (RadioBlock 0.7.0 or later).

A second tap on the chosen rating takes it back. Tap the title, a chip or a line for its more-info dialog.

| Option | Type | Default | What it does |
|---|---|---|---|
| `entity` | entity | – | Any entity of the station, for example its state sensor |
| `name` | text | name of the station | Your own title |
| `image` | URL | – | A picture for songs without a cover, for example a station logo in `config/www/` (`/local/logo.png`) |
| `hide_report` | boolean | `false` | Hide **Ad now!** and **Ad over** |
| `hide_details` | boolean | `false` | Hide the lead time and the last decision |
| `hide_song` | boolean | `false` | Hide **Your song – now** |
| `hide_news_skip` | boolean | `false` | Hide **Skip the news** |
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

### Party card

The party stream: song with cover, progress, BPM and who wished it; stop/start, next song and the sleep timer; up next; guest wishes with **approve** / **decline** / **remove**; energy curve and mode; guest wishes, approval and DJ announcements on or off; which speakers play the party. **Add song** searches the party's song pool, **Play on speaker** sends the party to a speaker.

| Option | Type | Default | What it does |
|---|---|---|---|
| `title` | text | *Party* | Heading |
| `keep_case` | boolean | `false` | Keep ALL-CAPS titles |

### Speakers card

All speakers RadioBlock knows, Sonos groups as one row. A speaker that plays shows its station (to change it), the volume (of the whole group for a group) and the group members: **✕** takes one out, **Add speaker** joins another Sonos speaker. A speaker that plays something else shows *Other source*; play takes it over. **Stop all** stops every speaker that plays a RadioBlock stream.

| Option | Type | Default | What it does |
|---|---|---|---|
| `title` | text | *Speakers* | Heading |
| `keep_case` | boolean | `false` | Keep ALL-CAPS titles |

## Entities

Each station is a device; the names follow the language of Home Assistant.

| Entity | Type | What it shows |
|---|---|---|
| State | sensor | Starting, start song, buffering, playing, underrun. Attributes: `mode`, `last_error`, `public_url`, `intro` (title of the start song) … |
| Now playing | sensor | The title that reaches the listener. Attributes: `live_title` (live, before the lead time), `rating` |
| Replacement | sensor | The song that runs instead of the ad (empty otherwise) |
| Lead time | sensor (s) | How far behind the live stream you listen. Attributes: `target`, `min`, `max`, `adjusting`, `cuts` |
| Last decision | sensor | Replacement planned, ad cut out, extra song, replacement started, song skipped. Attributes: `text`, `time`, `title`, `program_bpm`, `song_bpm`, `factor`, `fade`, `pool` |
| Cover | image | Cover of the title sent right now. Attributes: `title`, `has_cover` |
| Ad | binary sensor | On while an ad runs. Attributes: `started`, `source`, `replacement`, `reported` |
| News | binary sensor | On during the news. Attributes: `news_mode`, `next_start` (when the next news reach you), `skippable`, `skip_asked`, `skipping` |
| Your song | binary sensor | On while a song chosen with *your song – now* plays. Attribute: `title` |
| Stream connected | binary sensor | Connection to the source stream (diagnostic) |
| Station on | switch | Switches the station on and off in RadioBlock. Stays available while the station is off |
| Ad filter | switch | On = filter, off = bypass |
| Report ad / Ad over | button | Report an ad from now on, and its end |
| Skip news | button | Skip the news running now or coming next, once. Available only while there are news to skip |
| Rating | select | 👍 good / 😐 okay / 👎 bad / – none for the song you hear |

A device **RadioBlock** for the server adds *Replaced today*, *Cut today*, *Ads skipped today* (min), *Listeners* and *Problems*.

While a station is switched off, its entities are unavailable – except **Station on**, which switches it back on. A new station shows up by itself. Switching needs a RadioBlock that can change a single setting (PATCH, from 1b0d7e0 on); with an older one the switch is not there. Right after switching on, a station plays its start song (state *start song*) while its lead time fills, if one is set up.

### Party

If your RadioBlock has the party mode, a device **Party** comes along:

| Entity | Type | What it shows |
|---|---|---|
| Party | switch | The party stream runs. Attributes: `since`, `ends` (sleep timer), `songs` (size of the pool) |
| Song now | sensor | `ARTIST - TITLE` while the party runs. Attributes: `bpm`, `tempo`, `position`, `duration`, `wish_by`, `next`, `queue`, `pending`, `history`, `skip_votes`, `ends` |
| Cover | image | Cover of the party's song |
| Next song | button | Skip to the next song |
| Energy curve | select | Steady, warm-up → peak, full energy, relaxed |
| Mode | select | Whole songs or megamix |
| Guest wishes / Wishes need approval / DJ announcements | switch | Settings of the party (configuration) |

### Speakers

If RadioBlock's speaker service runs, every Sonos and AirPlay speaker becomes a **media player** with a device of its own: the source is the station (the party too – choosing it starts the party if it is off), with volume and – for Sonos – grouping (`media_player.join` / `unjoin`). The RadioBlock device adds **Search speakers** (button).

With **Speakers: play only** (under *Configure*) RadioBlock asks the speakers nothing. Home Assistant then makes no media players for them – their state would be unknown anyway – and fetches only the list of names, every 10 minutes. Play, stop and the volume work through the actions below; the speakers card says that play only is set.

### Actions

| Action | Target | Data |
|---|---|---|
| `radioblock.party_sleep_timer` | the party switch | `minutes` (0 = off) |
| `radioblock.party_search` | the party switch | `query`; returns `songs` with `id`, `title`, `bpm` |
| `radioblock.party_add` | the party switch | `song_id` from `party_search` |
| `radioblock.party_approve` | the party switch | `wish_id` from the `pending` attribute, `approve` (true/false) |
| `radioblock.party_remove` | the party switch | `wish_id` from `queue` or `pending` |
| `radioblock.play_station` | speakers (also by device or area), or none | `speakers` (from the list), `station` (from the list; the party is listed too and starts by itself), optional `volume` (%) and `group` (Sonos: play together, the first speaker leads) |
| `radioblock.stop_speakers` | speakers, or none | `speakers` (from the list) |
| `radioblock.set_speaker_volume` | speakers, or none | `speakers` (from the list), `volume` (%) |
| `radioblock.set_group_volume` | a speaker | `volume_level` 0–1, for its whole Sonos group |
| `radioblock.play_song` | a station (any of its entities), or none | `station` (from the list, if no target), `song` (search words – the best hit plays) or `song_id`; returns `title`, `seconds` and `missed` (seconds of programme that ran on unheard) |

The `speakers` list holds every speaker RadioBlock knows, also with *play only*, where there are no media players to target. In YAML it takes the speaker's name or id; list and target can be combined.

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

```yaml
# Party in the living room and the kitchen at 7 pm on Saturdays, as one Sonos group
triggers:
  - trigger: time
    at: "19:00:00"
conditions:
  - condition: time
    weekday: sat
actions:
  - action: radioblock.play_station
    data:
      speakers: [Living room, Kitchen]   # or as target: media_player.living_room, …
      station: Party
      volume: 25
      group: true
  - action: radioblock.party_sleep_timer
    target: { entity_id: switch.party }
    data: { minutes: 240 }
```

## How it works

Home Assistant asks RadioBlock every 5 seconds for all stations (`GET /api/stations`) and for each station's last decision (`GET /api/stations/{id}/events`), and every minute for today's numbers (`GET /api/summary`). The party is asked every 5 seconds (`GET /api/party`). The speakers only every 30 seconds and right after a command (`GET /api/speakers`, `/api/speakers/groups`): each look asks every speaker in the network, and some speakers stutter when they are asked too often – with **play only** RadioBlock asks them nothing at all, and Home Assistant fetches only their names, every 10 minutes. RadioBlock finds the covers itself, ahead of time, and says in the station status whether it has one; Home Assistant then only fetches the finished picture (`GET /api/cover?…&cached=1`) and serves it, so it also works away from home. Everything stays in your network.

## Troubleshooting

- **"Custom element doesn't exist: radioblock-…-card".** The cards come with the integration and load once RadioBlock is added under *Devices & services*. Reload the browser page (or restart the Home Assistant app) once after installing or updating; they are also listed under **Settings → Dashboards → Resources**.
- **The cards still look like the old version after an update.** Reload the page with an empty cache, or restart the Home Assistant app.
- **"Last decision" or the cover stay empty.** Your RadioBlock server is older than these features; the rest works. Home Assistant asks again every 10 minutes, so after an update they appear by themselves.
- **No party or speakers.** They appear when your RadioBlock has the party mode and its speaker service set up. After you set them up in RadioBlock, reload the integration once (*Devices & services → RadioBlock → ⋮ → Reload*).
- **A speaker shows "State unknown".** *Play only* was switched on in RadioBlock itself: it does not ask the Sonos speakers then. Switch *play only* on under **Configure** instead – then there are no media players, only the actions.
- **No media players for the speakers.** *Play only* is set under **Configure**; use the actions with the `speakers` list, or switch it off.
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
