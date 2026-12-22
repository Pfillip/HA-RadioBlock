# RadioBlock für Home Assistant

[![Validate](https://github.com/Pfillip/HA-RadioBlock/actions/workflows/validate.yml/badge.svg)](https://github.com/Pfillip/HA-RadioBlock/actions/workflows/validate.yml)

Integration und Dashboard-Karten für **RadioBlock**, einen Server, der Werbung in Webradio-Streams erkennt und
durch Musik ersetzt. Du siehst jeden RadioBlock-Sender in Home Assistant und steuerst ihn: was gerade läuft
(mit Cover), ob Werbung ersetzt wird, den Werbefilter, „Werbung melden“ und die Bewertung des laufenden Songs.

*English:* Home Assistant integration and dashboard cards for RadioBlock, a server that detects ads in web radio
streams and replaces them with music. Entities and cards are available in English and German.

Voraussetzung ist ein laufender RadioBlock-Server im Netz. Cover und „Letzte Entscheidung“ brauchen einen aktuellen
Stand von RadioBlock; fehlen die Endpunkte, bleiben nur diese beiden Anzeigen leer.

## Installation

**Von Hand (geht immer):** Kopiere den Ordner `custom_components/radioblock` aus diesem Repo nach
`config/custom_components/radioblock` auf deinem Home Assistant und starte HA neu.

**Über den Marketplace / HACS:** Ab Home Assistant 2026.11 heißt HACS *Marketplace* (Einstellungen › Marketplace).
Dort oder in HACS (bis 2026.10) unter *Benutzerdefinierte Repositories* `https://github.com/Pfillip/HA-RadioBlock`
eintragen, Typ „Integration“, dann „RadioBlock“ herunterladen und HA neu starten. Mindestversion: Home Assistant 2025.1.

Das RadioBlock-Logo bringt die Integration selbst mit (`brand/`, ab Home Assistant 2026.x; ältere Versionen
zeigen stattdessen einen Platzhalter).

Danach unter *Einstellungen › Geräte & Dienste › Integration hinzufügen › RadioBlock*:

| Feld | Beispiel | |
|---|---|---|
| Host | `192.168.1.20` | Rechner, auf dem RadioBlock läuft, ohne `http://` |
| Port | `8080` | Port der RadioBlock-Weboberfläche |
| API-Schlüssel | `rb_…` | nur nötig, wenn in RadioBlock unter *Zugriff* Schlüssel angelegt sind |

Am besten legst du für Home Assistant einen eigenen Schlüssel an (RadioBlock › Zugriff › „Home Assistant“).
Diesen Schlüssel kannst du später in der Integration unter *Konfigurieren* ändern. Wird er in RadioBlock
gelöscht, fragt HA von selbst nach einem neuen.

Home Assistant fragt RadioBlock alle 5 Sekunden ab: `GET /api/stations` für alle Sender und je Sender
`GET /api/stations/{id}/events?…&limit=1` für die letzte Entscheidung (fehlt der Endpunkt bei einem älteren
RadioBlock, bleibt der Sensor einfach leer). Die Tageszahlen jede Minute (`GET /api/summary`). Bei jedem Songwechsel holt HA
das Cover über `GET /api/cover?title=…`. RadioBlock sucht es dafür **einmal** in der öffentlichen iTunes-Suche
von Apple (nur der Songtitel geht hinaus, vom RadioBlock-Server aus) und legt es unter `data/covers/` ab; Songs
ohne Treffer fragt es erst nach einer Woche wieder. Die Bilder liefert HA selbst aus, das klappt auch von unterwegs.

## Was du bekommst

Jeder laufende Sender wird ein Gerät. Namen der Entitäten, Zustände und Fehlermeldungen gibt es auf Deutsch
und Englisch, je nach Systemsprache von HA (die Tabelle zeigt die deutschen):

| Entität | Art | Inhalt |
|---|---|---|
| Zustand | Sensor | Startet / Puffert / Läuft / Aussetzer. Attribute: `mode`, `last_error`, `public_url` … |
| Du hörst | Sensor | Titel, der gerade beim Hörer ankommt. Attribute: `live_title` (live, noch vor dem Vorlauf), `rating` |
| Ersatz | Sensor | Song, der gerade statt Werbung läuft (sonst leer) |
| Vorlauf | Sensor (s) | wie weit du hinter dem Livestream hörst. Attribute: `target`, `min`, `max`, `adjusting`, `cuts`, `cut_seconds` |
| Letzte Entscheidung | Sensor | Ersatz geplant / Werbung geschnitten / Extra-Song / Ersatz läuft / Song ausgelassen. Attribute: `text`, `time`, `title`, `program_bpm`, `song_bpm`, `factor`, `fade`, `pool` |
| Werbung | Binärsensor | an, solange Werbung läuft. Attribute: `started` (Beginn als Uhrzeit), `source`, `replacement`, `reported` |
| Nachrichten | Binärsensor | an während der Nachrichten |
| Cover | Bild | Cover des Songs, den du hörst (beim Ersatz: des Ersatz-Songs). Attribute: `title`, `has_cover` |
| Stream verbunden | Binärsensor (Diagnose) | Verbindung zum Quell-Stream |
| Werbefilter | Schalter | an = filter, aus = bypass (wie der Knopf in der RadioBlock-Oberfläche) |
| Werbung melden / Werbung zu Ende | Buttons | wie „Werbung jetzt!“ und „Werbung vorbei“ (Meldung mit `via: homeassistant`) |
| Bewertung | Auswahl | 👍 Gut / 😐 Okay / 👎 Schlecht / – Keine für den Song unter „Du hörst“ |

Dazu kommt ein Gerät **RadioBlock** für den ganzen Server: *Ersetzt heute*, *Geschnitten heute*,
*Werbung erspart heute* (min), *Hörer* und *Probleme* (Diagnose).

Ein Sender, den du in RadioBlock ausschaltest, wird in HA „nicht verfügbar“. Ein neuer Sender taucht von
selbst auf.

## Karten

Die Integration lädt die Karten selbst. Du musst keine Ressource eintragen; beim ersten Mal nach der
Installation den Browser einmal neu laden. Im Dashboard findest du sie unter *Karte hinzufügen*, Suche
„RadioBlock“. Alle drei lassen sich im grafischen Editor einstellen und sprechen Deutsch oder Englisch,
je nach Sprache in deinem HA-Profil.

**Sender**: oben Sendername und zwei Chips (Programm / Werbung / Nachrichten und Filter an/aus), darunter groß
der Titel, den du hörst; während Werbung ersetzt wird, steht dort der Ersatz-Song (♪). Darunter das **Cover** dieses
Songs, unscharf auch als Hintergrund; rechts 👍 😐 👎 (ein zweiter Klick nimmt die Bewertung zurück), oben links bei
Werbung „Statt Werbung · seit 0:42 · KI“ und unten „Live beim Sender: … (60 s voraus)“. Ohne Cover (Ansagen,
Songs, die iTunes nicht kennt) steht dort ein ruhiger Platzhalter mit dem Sendernamen oder dein eigenes Bild,
z. B. ein Senderlogo in `config/www/` (`image: /local/bigfm.png`). Dann drei Knöpfe: **Werbung jetzt!**, **Werbung vorbei**,
**Filter aus-/einschalten**. Ganz unten **Vorlauf** (Ziel, Spanne, „stellt um“, wie oft geschnitten) und die
**letzte Entscheidung** (z. B. „Ersatz geplant: „…“ · 10:16:25 · 134 BPM / 127 BPM · Tempo +5,8 % · Takt-Einstieg,
1,5 s Blende · 234 Kandidaten“). Ein Klick auf Titel, Chips oder Zeilen öffnet die Details der Entität.

```yaml
type: custom:radioblock-station-card
entity: sensor.bigfm_2010er_zustand     # irgendeine Entität des Senders
name: bigFM                             # optional
image: /local/bigfm.png                 # optional: Bild, wenn es kein Cover gibt
hide_report: false                      # optional: „Werbung jetzt!“ / „vorbei“ ausblenden
hide_details: false                     # optional: Vorlauf und letzte Entscheidung ausblenden
keep_case: false                        # optional: GROSSGESCHRIEBENE Titel so lassen
```

**Übersicht**: alle Sender, je eine Zeile mit Symbol (rot = Werbung, blau = Nachrichten, grau = Filter aus),
Titel bzw. Ersatz und Werbefilter-Schalter.

```yaml
type: custom:radioblock-overview-card
title: Radio                            # optional
```

**Tageszahlen**: Werbung erspart, Pausen ersetzt, geschnitten, Hörer und ein Hinweis bei Problemen.

```yaml
type: custom:radioblock-stats-card
title: RadioBlock heute                 # optional, Standard je nach Sprache
```

## Automationen, Beispiele

```yaml
# Licht kurz rot, wenn auf einem Sender Werbung ersetzt wird
trigger:
  - platform: state
    entity_id: binary_sensor.bigfm_2010er_werbung
    to: "on"
action:
  - service: light.turn_on
    target: { entity_id: light.wohnzimmer }
    data: { color_name: red, brightness_pct: 30 }

# Werbung melden per Taster
trigger:
  - platform: device
    # … dein Taster …
action:
  - service: button.press
    target: { entity_id: button.bigfm_2010er_werbung_melden }
```

## Lokal testen

```sh
docker run -d --name rb-hatest -p 18123:8123 \
  -v "$PWD/ha-config:/config" \
  -v "$PWD/custom_components/radioblock:/config/custom_components/radioblock:ro" \
  ghcr.io/home-assistant/home-assistant:stable
```

RadioBlock erreichst du aus diesem Container unter `host.docker.internal` (Docker Desktop).
