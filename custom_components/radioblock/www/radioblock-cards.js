/* RadioBlock – Lovelace cards (no build step). Language follows the Home Assistant user (German or English).
 *
 *   type: custom:radioblock-station-card   entity: <any entity of the station>
 *   type: custom:radioblock-overview-card  (all stations, one row each)
 *   type: custom:radioblock-stats-card     (today's numbers of the server)
 *   type: custom:radioblock-party-card     (the party stream: song, controls, wishes, settings)
 *   type: custom:radioblock-speakers-card  (Sonos and AirPlay speakers: station, volume, groups)
 *
 * The integration loads this file on every dashboard by itself; no resource needs to be added.
 */
const RB_VERSION = '0.9.0';
const DOMAIN = 'radioblock';

const I18N = {
  de: {
    state: { starting: 'Startet', intro: 'Start-Song', buffering: 'Puffert', playing: 'Läuft', underrun: 'Aussetzer' },
    offline: 'Offline', filter: 'Werbefilter', filter_off: 'Filter aus', news: 'Nachrichten',
    ad_replaced: 'Statt Werbung', ad_running: 'Werbung läuft', ad_quiet: 'Werbung, leise gestellt', since: 'seit',
    skipped: 'Übersprungen – schlecht bewertet', live: 'Live', live_tip: 'Läuft gerade live und kommt bei dir mit dem Vorlauf an',
    lead: 'Vorlauf', lead_tip: 'So weit hinter dem Livestream hörst du', target: 'Ziel',
    report: 'Werbung melden', end: 'Werbung zu Ende', good: 'Gut', okay: 'Okay', bad: 'Schlecht', unrate: 'Bewertung zurücknehmen',
    rate_off: 'Bewerten geht, wenn ein Song läuft', no_title: 'Kein Titel',
    source: { ml: 'KI', fingerprint: 'wiedererkannt', jingle: 'Jingle', metadata: 'Marker', user: 'gemeldet' },
    no_station: 'gehört zu keinem RadioBlock-Sender', no_stations: 'Keine RadioBlock-Sender gefunden', no_hub: 'RadioBlock nicht gefunden',
    today: 'RadioBlock heute', saved: 'Werbung erspart', replaced: 'Pausen ersetzt', cut: 'geschnitten', listeners: 'Hörer',
    problems: n => `${n} ${n === 1 ? 'Problem' : 'Probleme'} – siehe RadioBlock › System`,
    program: 'Programm', ad: 'Werbung', filter_on: 'Filter an', skipped_short: 'Übersprungen',
    report_now: 'Werbung jetzt!', reporting: 'Meldung läuft …', ad_over: 'Werbung vorbei',
    filter_turn_off: 'Filter ausschalten', filter_turn_on: 'Filter einschalten',
    live_at: 'Live beim Sender', ahead: n => `${n} s voraus`, adjusting: 'stellt um', underruns: n => `${n} Aussetzer`,
    out_off: 'Ausgang getrennt', cuts: (n, d) => `${n}× geschnitten (${d} min)`, decision: 'Letzte Entscheidung', none_yet: 'noch keine',
    dec: { plan: 'Ersatz geplant', plan_none: 'Kein Ersatz-Song gefunden', resume: 'Unterbrochener Song läuft weiter',
           cut: s => `Werbung herausgeschnitten: ${s} s`, insert: 'Extra-Song füllt Vorlauf auf', replace: 'Ersatz beginnt', skip: 'Song ausgelassen' },
    tempo: 'Tempo', beat_in: f => `Takt-Einstieg, ${f} s Blende`, candidates: n => `${n} Kandidaten`,
    wish: 'Dein Song', song_now: 'Dein Song – jetzt', song_playing: 'Dein Song läuft', song_search: 'Song suchen …',
    song_none: 'Nichts gefunden', song_incomplete: 'unvollständig', song_hint: 'Spielt sofort, ganz – danach geht das Programm weiter',
    ns_next: 'Kommende Nachrichten überspringen', ns_in: 'in', ns_now: 'Nachrichten überspringen', ns_asked: 'Wird übersprungen …', ns_skipping: 'Nachrichten übersprungen',
    ed: { entity: 'Sender (eine seiner Entitäten)', name: 'Name (optional)', hide_report: 'Knöpfe „Werbung jetzt!“ / „vorbei“ ausblenden', hide_details: 'Vorlauf und letzte Entscheidung ausblenden', hide_song: 'Knopf „Dein Song – jetzt“ ausblenden', hide_news_skip: 'Knopf „Nachrichten überspringen“ ausblenden', image: 'Bild statt Grafik (URL, z. B. /local/logo.png)',
          keep_case: 'Titel in GROSSBUCHSTABEN lassen', title: 'Überschrift (optional)' },
    cards: {
      station: ['RadioBlock: Sender', 'Ein Sender: Titel, Live, Werbung/Ersatz, Bewertung, Melden, Filter, Vorlauf, letzte Entscheidung'],
      overview: ['RadioBlock: Übersicht', 'Alle Sender, je eine Zeile mit Werbefilter'],
      stats: ['RadioBlock: Tageszahlen', 'Erspart, ersetzt, geschnitten, Hörer'] },
  },
  en: {
    state: { starting: 'Starting', intro: 'Start song', buffering: 'Buffering', playing: 'Playing', underrun: 'Underrun' },
    offline: 'Offline', filter: 'Ad filter', filter_off: 'Filter off', news: 'News',
    ad_replaced: 'Instead of ads', ad_running: 'Ad break', ad_quiet: 'Ad break, turned down', since: 'for',
    skipped: 'Skipped – rated bad', live: 'Live', live_tip: 'On air right now; reaches you after the lead time',
    lead: 'Lead', lead_tip: 'How far behind the live stream you listen', target: 'target',
    report: 'Report ad', end: 'Ad over', good: 'Good', okay: 'Okay', bad: 'Bad', unrate: 'Remove rating',
    rate_off: 'Rating works while a song plays', no_title: 'No title',
    source: { ml: 'AI', fingerprint: 'recognised', jingle: 'jingle', metadata: 'marker', user: 'reported' },
    no_station: 'is not part of a RadioBlock station', no_stations: 'No RadioBlock stations found', no_hub: 'RadioBlock not found',
    today: 'RadioBlock today', saved: 'Ads skipped', replaced: 'Breaks replaced', cut: 'Cut', listeners: 'Listeners',
    problems: n => `${n} ${n === 1 ? 'problem' : 'problems'} – see RadioBlock › System`,
    program: 'Programme', ad: 'Ad', filter_on: 'Filter on', skipped_short: 'Skipped',
    report_now: 'Ad now!', reporting: 'Report running …', ad_over: 'Ad over',
    filter_turn_off: 'Turn filter off', filter_turn_on: 'Turn filter on',
    live_at: 'Live on air', ahead: n => `${n} s ahead`, adjusting: 'adjusting', underruns: n => `${n} underruns`,
    out_off: 'output disconnected', cuts: (n, d) => `${n}× cut (${d} min)`, decision: 'Last decision', none_yet: 'none yet',
    dec: { plan: 'Replacement planned', plan_none: 'No replacement song found', resume: 'Interrupted song continues',
           cut: s => `Ad cut out: ${s} s`, insert: 'Extra song fills the lead', replace: 'Replacement starts', skip: 'Song skipped' },
    tempo: 'Tempo', beat_in: f => `on the beat, ${f} s fade`, candidates: n => `${n} candidates`,
    wish: 'Your song', song_now: 'Your song – now', song_playing: 'Your song is playing', song_search: 'Search song …',
    song_none: 'Nothing found', song_incomplete: 'incomplete', song_hint: 'Plays at once, whole – then the programme goes on',
    ns_next: 'Skip the coming news', ns_in: 'in', ns_now: 'Skip the news', ns_asked: 'Being skipped …', ns_skipping: 'News skipped',
    ed: { entity: 'Station (any of its entities)', name: 'Name (optional)', hide_report: 'Hide “ad now” / “ad over” buttons', hide_details: 'Hide lead time and last decision', hide_song: 'Hide the “your song – now” button', hide_news_skip: 'Hide the “skip the news” button', image: 'Picture instead of the graphic (URL, e.g. /local/logo.png)',
          keep_case: 'Keep ALL-CAPS titles as they are', title: 'Title (optional)' },
    cards: {
      station: ['RadioBlock: Station', 'One station: title, live, ad/replacement, rating, report, filter, lead, last decision'],
      overview: ['RadioBlock: Overview', 'All stations, one row each with the ad filter'],
      stats: ['RadioBlock: Today', 'Skipped, replaced, cut, listeners'] },
  },
};
const langOf = hass => (String(hass?.locale?.language || hass?.language || document.documentElement.lang || 'en').toLowerCase().startsWith('de') ? 'de' : 'en');
const T = hass => I18N[langOf(hass)];

/** All RadioBlock devices: {deviceId: {name, keys: {translation_key: entity_id}}} */
function rbDevices(hass) {
  const out = {};
  for (const [eid, e] of Object.entries(hass.entities || {})) {
    if (e.platform !== DOMAIN || !e.device_id) continue;
    const d = (out[e.device_id] ||= { id: e.device_id, keys: {} });
    if (e.translation_key) d.keys[e.translation_key] = eid;
  }
  for (const d of Object.values(out)) {
    const dev = hass.devices?.[d.id];
    d.name = dev?.name_by_user || dev?.name || d.id;
    d.hub = 'replaced_today' in d.keys;
  }
  return out;
}
function rbStations(hass) {
  const order = Object.keys(hass.entities || {});
  return Object.values(rbDevices(hass)).filter(d => !d.hub && d.keys.state)
    .sort((a, b) => order.indexOf(a.keys.state) - order.indexOf(b.keys.state));
}

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const st = (hass, eid) => (eid ? hass.states[eid] : undefined);
const val = (hass, eid) => { const s = st(hass, eid); return s && !['unavailable', 'unknown'].includes(s.state) ? s.state : null; };
const on = (hass, eid) => val(hass, eid) === 'on';

/** "LOGIC/ALESSIA CARA - 1-800 (RADIO EDIT)" -> "Logic/Alessia Cara - 1-800 (Radio Edit)"; mixed case stays as it is. */
function niceCase(s, enabled) {
  if (!enabled || !s || s !== s.toUpperCase() || !/\p{Lu}{2}/u.test(s)) return s;
  return s.toLowerCase().replace(/(^|[\s/(\-&.,"'+])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
}
/** "ARTIST - TITLE" -> [title, artist] */
function splitTitle(s) {
  if (!s) return [null, null];
  const i = s.indexOf(' - ');
  return i > 0 ? [s.slice(i + 3).trim(), s.slice(0, i).trim()] : [s, null];
}
// options are off by default; show_report / title_case: false (0.1 names) still work
const reportOn = c => !c.hide_report && c.show_report !== false;
const caseOn = c => !c.keep_case && c.title_case !== false;
const fmtNum = (x, lang, d = 0) => Number(x).toLocaleString(lang, { maximumFractionDigits: d, minimumFractionDigits: d });
const mmss = sec => { sec = Math.max(0, Math.round(sec)); const m = Math.floor(sec / 60); return m >= 60 ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}` : `${m}:${String(sec % 60).padStart(2, '0')}`; };

/* Make sure HA's own ha-switch is defined (it is loaded lazily with the entities rows). */
let switchLoading = null;
function ensureHaSwitch() {
  if (customElements.get('ha-switch')) return Promise.resolve();
  if (switchLoading) return switchLoading;
  switchLoading = (async () => {
    try {
      const helpers = await window.loadCardHelpers?.();
      helpers?.createRowElement({ entity: 'switch.radioblock_dummy' });
      await Promise.race([customElements.whenDefined('ha-switch'), new Promise(r => setTimeout(r, 4000))]);
    } catch (e) { /* fall back to our own toggle */ }
  })();
  return switchLoading;
}

const BASE_CSS = `
  :host { display: block; }
  ha-card { overflow: hidden; height: 100%; box-sizing: border-box; }
  .muted { color: var(--secondary-text-color); }
  .row { display: flex; align-items: center; gap: 8px; min-width: 0; }
  .ell { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
  .shape { --c: var(--state-inactive-color, var(--disabled-color, #9e9e9e)); position: relative; flex: none; width: 36px; height: 36px;
           border-radius: 50%; display: flex; align-items: center; justify-content: center; color: var(--c); }
  .shape::before { content: ''; position: absolute; inset: 0; border-radius: 50%; background: var(--c); opacity: .2; }
  .shape ha-icon { --mdc-icon-size: 20px; position: relative; }
  .c-ok { --c: var(--success-color, #43a047); } .c-ad { --c: var(--error-color, #db4437); }
  .c-news { --c: var(--info-color, #039be5); } .c-warn { --c: var(--warning-color, #ffa600); }
  .c-off { --c: var(--state-inactive-color, var(--disabled-color, #9e9e9e)); }
  .ib { all: unset; box-sizing: border-box; width: 40px; height: 40px; border-radius: 50%; display: inline-flex; align-items: center;
        justify-content: center; cursor: pointer; color: var(--secondary-text-color); position: relative; flex: none; }
  .ib::before { content: ''; position: absolute; inset: 0; border-radius: 50%; background: currentColor; opacity: 0; transition: opacity .15s; }
  .ib:hover::before, .ib:focus-visible::before { opacity: .12; }
  .ib.sel { color: var(--primary-color); } .ib.sel::before { opacity: .15; }
  .ib[disabled] { opacity: .35; cursor: default; pointer-events: none; }
  .ib ha-icon { --mdc-icon-size: 22px; }
  .tgl { position: relative; width: 34px; height: 14px; border-radius: 7px; border: none; padding: 0; margin: 0 4px; flex: none; cursor: pointer;
         background: var(--switch-unchecked-track-color, #9e9e9e); }
  .tgl::after { content: ''; position: absolute; top: -3px; left: -2px; width: 20px; height: 20px; border-radius: 50%; transition: left .15s;
                background: var(--switch-unchecked-button-color, #fafafa); box-shadow: 0 1px 3px rgba(0,0,0,.4); }
  .tgl.on { background: var(--switch-checked-track-color, var(--primary-color)); }
  .tgl.on::after { left: 16px; background: var(--switch-checked-button-color, var(--primary-color)); }
  .warnbox { color: var(--warning-color, #ffa600); padding: 16px; }
`;

/* Cards are updated in place, not rebuilt: a rebuilt ha-card is empty for a moment (it draws itself a little later),
   the dashboard shrinks, and the iOS app jumps back to the top of the page every few seconds. */
function syncAttrs(a, b) {
  for (const { name } of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name);
  for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
}
function syncProps(a, b) {
  const tag = a.localName;
  if (tag === 'input' && a.getRootNode().activeElement !== a && b.hasAttribute('value')) {
    if (a.value !== b.getAttribute('value')) a.value = b.getAttribute('value');
  } else if (tag === 'select') {
    const o = b.querySelector('option[selected]');
    if (o) { const v = o.getAttribute('value') ?? o.textContent; if (a.value !== v) a.value = v; }
  } else if (tag === 'ha-switch') {
    const on = b.hasAttribute('checked');
    if (a.checked !== on) a.checked = on;
  }
}
function morph(live, next) {
  const want = [...next.childNodes];
  want.forEach((nb, i) => {
    const na = live.childNodes[i];
    if (!na) { live.appendChild(nb); return; }
    if (na.nodeType !== nb.nodeType || na.nodeName !== nb.nodeName) { live.replaceChild(nb, na); return; }
    if (na.nodeType !== 1) { if (na.nodeValue !== nb.nodeValue) na.nodeValue = nb.nodeValue; return; }
    syncAttrs(na, nb);
    const tag = na.localName;
    if (tag === 'style') { if (na.textContent !== nb.textContent) na.textContent = nb.textContent; }
    else if (!tag.includes('-') || tag === 'ha-card') morph(na, nb);   // other custom elements keep their own insides
    syncProps(na, nb);
  });
  while (live.childNodes.length > want.length) live.lastChild.remove();
}

class RbBase extends HTMLElement {
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._sig = ''; }
  set hass(h) {
    this._hass = h;
    const sig = langOf(h) + '|' + this.signature(h);
    if (sig !== this._sig) { this._sig = sig; this.render(); }
  }
  get hass() { return this._hass; }
  get t() { return T(this._hass); }
  signature(h) {
    return this.watched(h).map(e => { const s = h.states[e]; return s ? s.state + JSON.stringify(s.attributes) : '-'; }).join('|');
  }
  connectedCallback() {
    if (!customElements.get('ha-switch')) ensureHaSwitch().then(() => { if (this._hass && customElements.get('ha-switch')) this.render(); });
  }
  call(domain, service, entity_id, data = {}) {
    if (!entity_id) return;
    this._hass.callService(domain, service, { entity_id, ...data }).catch(err => {
      this.dispatchEvent(new CustomEvent('hass-notification', { detail: { message: err.message || String(err) }, bubbles: true, composed: true }));
    });
  }
  moreInfo(entityId) { this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId }, bubbles: true, composed: true })); }
  patch(html) {
    const tpl = document.createElement('template');
    tpl.innerHTML = html;
    morph(this.shadowRoot, tpl.content);
  }
  /** One listener per element and purpose, kept across updates; it always runs the newest handler. */
  on(el, type, key, fn) {
    const m = (el._rb ||= {}), k = `${type}|${key}`;
    if (!(k in m)) el.addEventListener(type, ev => m[k](ev));
    m[k] = fn;
  }
  bind(sel, fn) {
    this.shadowRoot.querySelectorAll(sel).forEach(el => this.on(el, 'click', sel, ev => {
      if (!el.matches(sel)) return;                 // the element has become something else meanwhile
      ev.stopPropagation(); fn(el, ev);
    }));
  }
  /** HA switch where available, otherwise a look-alike. */
  switchHtml(cls, isOn, eid, label) {
    return customElements.get('ha-switch')
      ? `<ha-switch class="${cls}" data-e="${esc(eid)}" title="${esc(label)}" aria-label="${esc(label)}" ${isOn ? 'checked' : ''}></ha-switch>`
      : `<button class="tgl ${cls} ${isOn ? 'on' : ''}" data-e="${esc(eid)}" title="${esc(label)}" aria-label="${esc(label)}" aria-pressed="${isOn}"></button>`;
  }
  bindSwitches(sel) {
    this.shadowRoot.querySelectorAll(sel).forEach(el => {
      const ha = el.tagName === 'HA-SWITCH';
      this.on(el, ha ? 'change' : 'click', 'switch', ev => {
        ev.stopPropagation();
        const wantOn = ha ? el.checked : !el.classList.contains('on');        // ha-switch has flipped already
        this.call('switch', wantOn ? 'turn_on' : 'turn_off', el.dataset.e);
      });
      if (ha) this.on(el, 'click', 'switch-stop', ev => ev.stopPropagation());
    });
  }
}

/** Shared: no new picture while you type, choose or drag; the picture follows once you let go. */
class RbInteractive extends RbBase {
  busy() { const a = this.shadowRoot.activeElement; return a && ['INPUT', 'SELECT'].includes(a.tagName); }
  render() {
    if (this.busy()) { this._dirty = true; return; }
    this._dirty = false;
    this.draw();
  }
  afterDraw() {
    this.shadowRoot.querySelectorAll('input, select').forEach(el => this.on(el, 'blur', 'redraw', () => {
      setTimeout(() => { if (this._dirty && !this.busy()) this.render(); }, 50);
    }));
  }
  svc(domain, service, data = {}, target = {}) {
    return this._hass.callService(domain, service, data, target).catch(err => {
      this.dispatchEvent(new CustomEvent('hass-notification', { detail: { message: err.message || String(err) }, bubbles: true, composed: true }));
    });
  }
  panel(name) { this._panel = this._panel === name ? null : name; this.draw(); }
}

/* ---------- one station: header, big title, picture with live line and rating, actions, details ---------- */
class RadioBlockStationCard extends RbInteractive {
  static getConfigForm() {
    return {
      schema: [
        { name: 'entity', required: true, selector: { entity: { integration: DOMAIN } } },
        { name: 'name', selector: { text: {} } },
        { name: 'image', selector: { text: {} } },
        { name: 'hide_report', selector: { boolean: {} } },
        { name: 'hide_details', selector: { boolean: {} } },
        { name: 'hide_song', selector: { boolean: {} } },
        { name: 'hide_news_skip', selector: { boolean: {} } },
        { name: 'keep_case', selector: { boolean: {} } },
      ],
      computeLabel: s => T(document.querySelector('home-assistant')?.hass).ed[s.name],
    };
  }
  static getStubConfig(hass) {
    const s = rbStations(hass)[0];
    return { entity: s ? s.keys.state : '' };
  }
  setConfig(c) {
    if (!c.entity) throw new Error('entity: any entity of the station, e.g. its state sensor');
    this._cfg = c;
    this._sig = '';
    if (this._hass) this.render();
  }
  getCardSize() { return this._cfg?.hide_details ? 6 : 8; }
  getGridOptions() { return { columns: 12, min_columns: 6, rows: 'auto' }; }
  disconnectedCallback() { clearInterval(this._tick); this._tick = null; }
  station(h) {
    const dev = h.entities?.[this._cfg.entity]?.device_id;
    return dev ? rbDevices(h)[dev] : null;
  }
  watched(h) { const s = this.station(h); return s ? Object.values(s.keys) : [this._cfg.entity]; }

  decisionHtml(h, k) {
    const t = this.t, lang = langOf(h), ent = st(h, k.last_decision), kind = val(h, k.last_decision), a = ent?.attributes || {};
    const nice = x => niceCase(x, caseOn(this._cfg)), n1 = x => fmtNum(x, lang, 1);
    if (!kind) return { main: t.none_yet, sub: '' };
    let main;
    const q = x => (lang === 'de' ? `„${x}“` : `“${x}”`);
    if (kind === 'plan') main = !a.title ? t.dec.plan_none : `${a.song_kind === 'resume' ? t.dec.resume : t.dec.plan}: ${q(nice(a.title))}`;
    else if (kind === 'cut') main = t.dec.cut(n1(a.seconds));
    else if (kind === 'replace') main = t.dec.replace + (a.source && t.source[a.source] ? ` · ${t.source[a.source]}` : '');
    else if (lang === 'de' && a.text) main = a.text;          // extra song / skipped song: the server's own words (German)
    else main = t.dec[kind] + (a.seconds ? ` (${n1(a.seconds)} s)` : '');
    const bits = [a.time ? new Date(a.time).toLocaleTimeString(lang) : null];
    if (kind === 'plan' && a.title) {
      if (a.program_bpm || a.song_bpm) bits.push(`${a.program_bpm ? Math.round(a.program_bpm) : '–'} BPM / ${a.song_bpm ? Math.round(a.song_bpm) : '–'} BPM`);
      if (a.factor && a.factor !== 1) bits.push(`${t.tempo} ${a.factor > 1 ? '+' : '−'}${n1(Math.abs(a.factor - 1) * 100)} %`);
      if (a.fade) bits.push(t.beat_in(n1(a.fade)));
      if (a.pool) bits.push(t.candidates(a.pool));
    }
    return { main, sub: bits.filter(Boolean).join(' · ') };
  }

  /** "Your song, now": search as you type (a moment after the last key), via Home Assistant. */
  songSearch(eid, q) {
    clearTimeout(this._songT);
    this._songQ = q;
    if (q.trim().length < 2) { this._hits = null; this.draw(); return; }
    this._songT = setTimeout(() => this._hass.callWS({ type: 'radioblock/song_search', entity_id: eid, query: q, limit: 40 })
      .then(r => { if (this._songQ === q) { this._hits = r.items || []; this.draw(); } })
      .catch(err => this.dispatchEvent(new CustomEvent('hass-notification', { detail: { message: err.message || String(err) }, bubbles: true, composed: true }))), 300);
  }

  draw() {
    const h = this._hass, t = this.t, lang = langOf(h), s = this.station(h), cfg = this._cfg, nice = x => niceCase(x, caseOn(cfg));
    clearInterval(this._tick); this._tick = null;
    if (!s) {
      this.patch(`<style>${BASE_CSS}</style><ha-card><div class="warnbox">${esc(cfg.entity)} ${t.no_station}</div></ha-card>`);
      return;
    }
    const k = s.keys;
    const state = val(h, k.state), listen = val(h, k.now_playing), rep = val(h, k.replacement);
    const ad = on(h, k.ad), news = on(h, k.news), filter = on(h, k.filter);
    const adAttr = st(h, k.ad)?.attributes || {}, nowAttr = st(h, k.now_playing)?.attributes || {}, stAttr = st(h, k.state)?.attributes || {};
    const lead = val(h, k.lead), la = st(h, k.lead)?.attributes || {};
    const rating = val(h, k.rating), dislike = nowAttr.in_dislike, live = nowAttr.live_title, reported = !!adAttr.reported;
    const wishOn = on(h, k.wish), wishTitle = st(h, k.wish)?.attributes?.title;
    const canRate = rating !== null && !ad && !rep && !wishOn;
    const nsA = st(h, k.news)?.attributes || {}, nsSkipping = !!nsA.skipping;

    // what you hear: the replacement song while one runs, else the station's title
    const hearing = wishOn ? '♪ ' + (wishTitle || '…') : rep ? '♪ ' + rep : listen;
    const mood = wishOn ? 'wish' : ad ? 'ad' : dislike ? 'skip' : news ? 'news' : state && state !== 'playing' ? 'wait' : !state ? 'off' : 'prog';
    const modeChip = { wish: [t.wish, 'c-ok', 'mdi:music-note-plus'], ad: [t.ad, 'c-ad', 'mdi:advertisements'], skip: [t.skipped_short, 'c-warn', 'mdi:skip-next'],
      news: [t.news, 'c-news', 'mdi:newspaper-variant-outline'], wait: [t.state[state] || state, 'c-warn', 'mdi:timer-sand'],
      off: [t.offline, 'c-off', 'mdi:radio-off'], prog: [t.program, 'c-ok', 'mdi:radio'] }[mood];

    let flag = '';
    if (wishOn) {
      flag = `<div class="flag c-ok"><ha-icon icon="mdi:music-note-plus"></ha-icon><span>${t.wish}</span></div>`;
    } else if (ad) {
      const src = t.source[adAttr.source] || adAttr.source || '';
      flag = `<div class="flag c-ad"><ha-icon icon="mdi:advertisements-off"></ha-icon><span>${rep ? t.ad_replaced : t.ad_quiet}${adAttr.started
        ? ` · ${t.since} <span class="since">${mmss((Date.now() - Date.parse(adAttr.started)) / 1000)}</span>` : ''}${src ? ` · ${esc(src)}` : ''}</span></div>`;
    } else if (dislike) {
      flag = `<div class="flag c-warn"><ha-icon icon="mdi:thumb-down"></ha-icon><span class="ell">${t.skipped}: ${esc(nice(dislike))}</span></div>`;
    } else if (nsSkipping) {
      flag = `<div class="flag c-news"><ha-icon icon="mdi:skip-forward"></ha-icon><span>${t.ns_skipping}</span></div>`;
    } else if (news) {
      flag = `<div class="flag c-news"><ha-icon icon="mdi:newspaper-variant-outline"></ha-icon><span>${t.news}</span></div>`;
    }

    // the cover of what you hear; else your own picture; else a quiet placeholder
    const cov = st(h, k.cover), hasCover = !!(cov && cov.attributes.has_cover && cov.attributes.entity_picture);
    const coverUrl = hasCover ? `${cov.attributes.entity_picture}&v=${encodeURIComponent(cov.state)}` : null;
    const pic = coverUrl || cfg.image || null;
    const art = pic
      ? `<img class="cover" src="${esc(pic)}" alt="" data-e="${esc(k.cover || '')}">`
      : `<div class="art"><ha-icon icon="mdi:radio"></ha-icon><div class="artname ell">${esc(cfg.name || s.name)}</div></div>`;
    const bg = pic ? `<div class="bg" style="background-image:url('${esc(pic)}')"></div>` : '<div class="bg plain"></div>';
    const rateBtn = (o, ic, label) => `<button class="rb ${canRate && rating === o ? 'sel' : ''}" data-o="${o}" ${canRate ? '' : 'disabled'}
        title="${esc(rating === o ? t.unrate : canRate ? label : t.rate_off)}" aria-label="${esc(label)}"><ha-icon icon="${ic}"></ha-icon></button>`;

    // lead time
    const leadSub = [la.max != null ? `${t.target}: ${la.target} s (${la.min}–${la.max})` : la.target != null ? `${t.target}: ${la.target} s` : null,
      la.adjusting ? t.adjusting : null, la.underruns ? t.underruns(la.underruns) : null, la.output_ok === false ? t.out_off : null,
      la.cuts ? t.cuts(la.cuts, mmss(la.cut_seconds || 0)) : null].filter(Boolean).join(' · ');
    const dec = k.last_decision && val(h, k.last_decision) ? this.decisionHtml(h, k) : null;   // hidden while RadioBlock has none (or is older)

    // "skip the news": with RadioBlock 0.7.0, while news are on the way or running (filter on, news kept)
    const nsOn = !!k.news_skip && !cfg.hide_news_skip && (nsA.skippable || nsA.skip_asked || nsSkipping);
    const nsAsked = !!(nsA.skip_asked || nsSkipping), nsAt = nsA.next_start ? Date.parse(nsA.next_start) : null;
    const nsLeft = () => (nsAt ? Math.max(0, (nsAt - Date.now()) / 1000) : 0);
    const nsLabel = nsAsked ? t.ns_asked : news || nsLeft() < 1 ? t.ns_now
      : `${t.ns_next} (${t.ns_in} <span class="nsin">${mmss(nsLeft())}</span>)`;
    const nsBtn = nsOn ? `<button class="act nskip" ${nsAsked || !nsA.skippable ? 'disabled' : ''}><ha-icon icon="mdi:skip-forward"></ha-icon><span>${nsLabel}</span></button>` : '';

    // "your song, now": only with a RadioBlock that has it (the station then has the "your song" sensor)
    const songOn = !!k.wish && !cfg.hide_song;
    if (wishOn) this._songOpen = false;
    const hits = this._hits;
    const songPanel = songOn && this._songOpen ? `<div class="songp">
        <input class="search" type="search" placeholder="${esc(t.song_search)}" aria-label="${esc(t.song_search)}" value="${esc(this._songQ || '')}">
        <div class="s muted">${t.song_hint}</div>
        ${hits ? `<div class="hits">${hits.length ? hits.map(x => `<button class="hit" data-id="${esc(x.id)}">
            <ha-icon icon="${x.rating === -1 ? 'mdi:thumb-down-outline' : x.rating === 1 ? 'mdi:thumb-up-outline' : 'mdi:music-note'}"></ha-icon>
            <span class="ell"><span class="p ell">${esc(nice(x.title))}</span>
            <span class="s muted ell">${[x.seconds ? mmss(x.seconds) : null, x.station_name, x.incomplete ? t.song_incomplete : null].filter(Boolean).map(esc).join(' · ')}</span></span>
          </button>`).join('') : `<div class="s muted">${t.song_none}</div>`}</div>` : ''}
      </div>` : '';

    this.patch(`<style>${BASE_CSS}
      :host { container-type: inline-size; }
      ha-card { padding: 16px; display: flex; flex-direction: column; gap: 12px; }
      .head { justify-content: space-between; align-items: flex-start; flex-wrap: wrap; row-gap: 6px; }
      .name { font-size: 18px; line-height: 24px; cursor: pointer; flex: 1 1 140px; }
      .chips { display: flex; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
      .chip { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 500; line-height: 16px;
              padding: 4px 10px 4px 8px; border-radius: 14px; color: var(--c); position: relative; white-space: nowrap; cursor: pointer; }
      .chip::before { content: ''; position: absolute; inset: 0; border-radius: 14px; background: var(--c); opacity: .2; }
      .chip > * { position: relative; } .chip ha-icon { --mdc-icon-size: 15px; }
      .title { text-align: center; font-size: 22px; line-height: 28px; font-weight: 500; color: var(--primary-color); cursor: pointer;
               display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; padding: 2px 8px; }
      .title.empty { color: var(--secondary-text-color); font-weight: 400; }
      .hero { position: relative; height: 230px; border-radius: 12px; overflow: hidden; border: 1px solid var(--divider-color);
              background: #0d1016; --w1: #5e35b1; --n1: #ffb300; }
      .hero.ad { --w1: #e53935; --n1: #ff7043; }
      .hero.news { --w1: #1e88e5; --n1: #4fc3f7; }
      .hero.wait, .hero.off { --w1: #607d8b; --n1: #90a4ae; }
      .bg { position: absolute; inset: -30px; background: center / cover no-repeat; filter: blur(22px) saturate(1.4) brightness(.65); }
      .bg.plain { filter: none; inset: 0; background: radial-gradient(110% 140% at 50% 30%, var(--w1) 0%, #0d1016 75%); opacity: .55; }
      .cover { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -60%); width: 136px; height: 136px; object-fit: cover;
               border-radius: 10px; box-shadow: 0 10px 28px rgba(0,0,0,.6); cursor: pointer; background: #111; }
      .art { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -60%); width: 136px; height: 136px; border-radius: 10px;
             background: radial-gradient(120% 120% at 50% 0%, #2a3550 0%, #111723 75%); box-shadow: 0 10px 28px rgba(0,0,0,.5);
             display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; color: rgba(255,255,255,.8); }
      .art ha-icon { --mdc-icon-size: 48px; color: var(--n1); }
      .artname { font-size: 13px; font-weight: 600; max-width: 120px; }
      .rates { position: absolute; right: 10px; top: 50%; transform: translateY(-58%); display: flex; flex-direction: column; gap: 8px; }
      .rb { all: unset; box-sizing: border-box; width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center;
            cursor: pointer; color: #fff; background: rgba(20, 24, 32, .72); border: 1px solid rgba(255,255,255,.18); backdrop-filter: blur(4px); }
      .rb:hover { background: rgba(40, 46, 60, .85); }
      .rb.sel { background: var(--primary-color); border-color: var(--primary-color); }
      .rb[disabled] { opacity: .35; cursor: default; pointer-events: none; }
      .rb ha-icon { --mdc-icon-size: 20px; }
      .flag { position: absolute; left: 10px; top: 10px; max-width: calc(100% - 80px); display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 500;
              color: #fff; background: var(--c); padding: 5px 10px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,.4); }
      .flag ha-icon { --mdc-icon-size: 16px; flex: none; }
      .liveline { position: absolute; left: 0; right: 0; bottom: 0; display: flex; align-items: center; gap: 10px; padding: 24px 12px 10px;
                  background: linear-gradient(to top, rgba(8,10,14,.92) 30%, rgba(8,10,14,0)); color: #fff; cursor: pointer; }
      .liveline .ico { width: 34px; height: 34px; border-radius: 50%; flex: none; display: flex; align-items: center; justify-content: center;
                       background: rgba(255,255,255,.12); } .liveline .ico ha-icon { --mdc-icon-size: 18px; }
      .liveline .lbl { font-size: 11px; opacity: .7; line-height: 14px; }
      .liveline .lt { font-size: 13px; font-weight: 500; line-height: 18px; } .liveline .ahead { opacity: .65; font-weight: 400; }
      .actions { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 8px; }
      .act { all: unset; box-sizing: border-box; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; gap: 8px;
             font-size: 14px; font-weight: 500; line-height: 16px; cursor: pointer; border: 1px solid var(--divider-color); color: var(--primary-text-color); padding: 0 8px; text-align: center; min-width: 0; }
      @container (max-width: 420px) { .act { font-size: 12px; gap: 5px; height: 44px; } .act ha-icon { --mdc-icon-size: 16px; } }
      .act:hover { background: rgba(127,127,127,.12); }
      .act.hot { background: var(--rb-accent, #f4511e); border-color: transparent; color: #fff; } .act.hot:hover { filter: brightness(1.08); }
      .act[disabled] { opacity: .4; cursor: default; pointer-events: none; }
      .act ha-icon { --mdc-icon-size: 18px; flex: none; }
      .info { display: flex; gap: 12px; align-items: center; border: 1px solid var(--divider-color); border-radius: 12px; padding: 10px 12px; cursor: pointer; }
      .info .shape { width: 34px; height: 34px; }
      .info .k { font-size: 12px; line-height: 16px; } .info .v { font-size: 16px; line-height: 22px; }
      .info .s { font-size: 12px; line-height: 16px; white-space: normal; }
      .err { color: var(--error-color); font-size: 12px; }
      .act.song, .act.nskip { width: 100%; }
      .act.song.open { border-color: var(--primary-color); color: var(--primary-color); }
      .songp { display: flex; flex-direction: column; gap: 6px; }
      .search { all: unset; box-sizing: border-box; width: 100%; font-size: 14px; padding: 10px 12px; border-radius: 4px 4px 0 0;
                background: var(--input-fill-color, rgba(127,127,127,.08)); border-bottom: 1px solid var(--secondary-text-color); color: var(--primary-text-color); }
      .search:focus { border-bottom-color: var(--primary-color); }
      .hits { max-height: 280px; overflow-y: auto; display: flex; flex-direction: column; }
      .hit { all: unset; box-sizing: border-box; display: flex; align-items: center; gap: 12px; padding: 6px 4px; border-radius: 8px; cursor: pointer; min-width: 0; }
      .hit:hover { background: rgba(127,127,127,.12); }
      .hit ha-icon { --mdc-icon-size: 20px; color: var(--secondary-text-color); flex: none; }
      .hit > span { display: flex; flex-direction: column; min-width: 0; }
      .hit .p { font-size: 14px; line-height: 20px; } .hit .s, .songp > .s { font-size: 12px; line-height: 16px; }
    </style>
    <ha-card>
      <div class="row head">
        <div class="name ell" data-e="${esc(k.state)}">${esc(cfg.name || s.name)}</div>
        <div class="chips">
          <span class="chip ${modeChip[1]}" data-e="${esc(k.state)}"><ha-icon icon="${modeChip[2]}"></ha-icon><span>${esc(modeChip[0])}</span></span>
          <span class="chip ${filter ? 'c-ok' : 'c-off'}" data-e="${esc(k.filter)}"><ha-icon icon="${filter ? 'mdi:filter' : 'mdi:filter-off'}"></ha-icon><span>${filter ? t.filter_on : t.filter_off}</span></span>
        </div>
      </div>
      <div class="title ${hearing ? '' : 'empty'}" data-e="${esc(k.now_playing)}" title="${esc(hearing || '')}">${hearing ? esc(nice(hearing)) : t.no_title}</div>
      <div class="hero ${mood}${ad && !rep ? ' quiet' : ''}">
        ${bg}
        ${art}
        ${flag}
        <div class="rates">${rateBtn('good', 'mdi:thumb-up', t.good)}${rateBtn('okay', 'mdi:emoticon-neutral', t.okay)}${rateBtn('bad', 'mdi:thumb-down', t.bad)}</div>
        ${live ? `<div class="liveline" data-e="${esc(k.now_playing)}" title="${esc(t.live_tip)}"><div class="ico"><ha-icon icon="mdi:access-point"></ha-icon></div>
          <div class="ell"><div class="lbl">${t.live_at}:</div><div class="lt ell">${esc(nice(live))}${lead !== null ? ` <span class="ahead">(${t.ahead(Math.round(lead))})</span>` : ''}</div></div></div>` : ''}
      </div>
      ${stAttr.last_error && state !== 'playing' ? `<div class="err">${esc(stAttr.last_error)}</div>` : ''}
      <div class="actions">
        ${reportOn(cfg) ? `<button class="act hot rep" ${reported ? 'disabled' : ''}><ha-icon icon="mdi:bell-ring"></ha-icon>${reported ? t.reporting : t.report_now}</button>
        <button class="act end" ${reported ? '' : 'disabled'}><ha-icon icon="mdi:check"></ha-icon>${t.ad_over}</button>` : ''}
        <button class="act flt"><ha-icon icon="${filter ? 'mdi:filter-remove-outline' : 'mdi:filter-outline'}"></ha-icon>${filter ? t.filter_turn_off : t.filter_turn_on}</button>
      </div>
      ${nsBtn}
      ${songOn ? `<button class="act song ${this._songOpen ? 'open' : ''}" ${wishOn ? 'disabled' : ''}><ha-icon icon="mdi:music-note-plus"></ha-icon>${wishOn ? t.song_playing : t.song_now}</button>` : ''}
      ${songPanel}
      ${cfg.hide_details ? '' : `
      <div class="info" data-e="${esc(k.lead)}">
        <div class="shape c-off"><ha-icon icon="mdi:timer-sand"></ha-icon></div>
        <div class="ell"><div class="k muted">${t.lead}</div><div class="v">${lead !== null ? fmtNum(lead, lang, 1) + ' s' : '–'}</div>
          ${leadSub ? `<div class="s muted ell" title="${esc(leadSub)}">${esc(leadSub)}</div>` : ''}</div>
      </div>
      ${dec ? `<div class="info" data-e="${esc(k.last_decision)}">
        <div class="shape c-off"><ha-icon icon="mdi:swap-horizontal"></ha-icon></div>
        <div class="ell"><div class="k muted">${t.decision}</div><div class="v ell" title="${esc(dec.main)}">${esc(dec.main)}</div>
          ${dec.sub ? `<div class="s muted">${esc(dec.sub)}</div>` : ''}</div>
      </div>` : ''}`}
    </ha-card>`);

    this.bind('.rb', b => this.call('select', 'select_option', k.rating, { option: rating === b.dataset.o ? 'none' : b.dataset.o }));
    this.bind('.rep', () => this.call('button', 'press', k.ad_start));
    this.bind('.end', () => this.call('button', 'press', k.ad_end));
    this.bind('.flt', () => this.call('switch', filter ? 'turn_off' : 'turn_on', k.filter));
    this.bind('.nskip', () => this.call('button', 'press', k.news_skip));
    this.bind('.song', () => {
      this._songOpen = !this._songOpen; this._focusSong = this._songOpen; this.draw();
    });
    this.bind('.hit', el => {
      this.svc(DOMAIN, 'play_song', { song_id: el.dataset.id }, { entity_id: k.state });
      this._songOpen = false; this._hits = null; this._songQ = ''; this.draw();
    });
    const inp = this.shadowRoot.querySelector('.songp .search');
    if (inp) {
      this.on(inp, 'input', 'song', () => this.songSearch(k.state, inp.value));
      if (this._focusSong) { this._focusSong = false; inp.focus(); }
    }
    this.afterDraw();
    this.bind('[data-e]', el => this.moreInfo(el.dataset.e));
    const since = ad && adAttr.started ? this.shadowRoot.querySelector('.since') : null, t0 = since ? Date.parse(adAttr.started) : 0;
    const nsin = this.shadowRoot.querySelector('.nsin');
    if (since || nsin) {
      this._tick = setInterval(() => {
        if (since) since.textContent = mmss((Date.now() - t0) / 1000);
        if (nsin) { if (nsLeft() < 1) this.draw(); else nsin.textContent = mmss(nsLeft()); }
      }, 1000);
    }
  }
}

/* ---------- all stations, one row each ---------- */
class RadioBlockOverviewCard extends RbBase {
  static getConfigForm() {
    return { schema: [{ name: 'title', selector: { text: {} } }, { name: 'keep_case', selector: { boolean: {} } }],
             computeLabel: s => T(document.querySelector('home-assistant')?.hass).ed[s.name] };
  }
  static getStubConfig() { return {}; }
  setConfig(c) { this._cfg = c || {}; this._sig = ''; if (this._hass) this.render(); }
  getCardSize() { return 1 + rbStations(this._hass || { entities: {} }).length; }
  watched(h) { return rbStations(h).flatMap(s => [s.keys.state, s.keys.now_playing, s.keys.replacement, s.keys.ad, s.keys.news, s.keys.filter]); }
  render() {
    const h = this._hass, t = this.t, list = rbStations(h), nice = x => niceCase(x, caseOn(this._cfg));
    this.patch(`<style>${BASE_CSS}
      ha-card { padding: 8px 16px; }
      .hd { font-size: 24px; line-height: 32px; padding: 12px 0 8px; font-weight: 400; }
      .st { gap: 16px; min-height: 52px; }
      .txt { flex: 1; min-width: 0; cursor: pointer; }
      .nm { font-size: 14px; line-height: 20px; }
      .sub { font-size: 12px; line-height: 16px; }
      .sub.c-ad { color: var(--error-color, #db4437); } .sub.c-news { color: var(--info-color, #039be5); }
    </style>
    <ha-card>${this._cfg.title ? `<div class="hd">${esc(this._cfg.title)}</div>` : ''}
      ${list.length ? '' : `<div class="muted" style="padding:12px 0">${t.no_stations}</div>`}
      ${list.map(s => {
        const k = s.keys, state = val(h, k.state), ad = on(h, k.ad), news = on(h, k.news), filter = on(h, k.filter);
        const title = val(h, k.now_playing), rep = val(h, k.replacement);
        const tone = !state ? 'c-off' : ad ? 'c-ad' : news ? 'c-news' : state !== 'playing' ? 'c-warn' : filter ? 'c-ok' : 'c-off';
        const icon = ad ? (rep ? 'mdi:swap-horizontal' : 'mdi:volume-low') : news ? 'mdi:newspaper-variant-outline' : 'mdi:radio';
        const sub = ad ? `${rep ? t.ad_replaced : t.ad_running}${rep ? ': ' + nice(rep) : ''}`
          : news ? t.news : rep ? nice(rep) : (title ? nice(title) : (t.state[state] || state || t.offline));
        return `<div class="row st">
          <div class="shape ${tone}"><ha-icon icon="${icon}"></ha-icon></div>
          <div class="txt" data-e="${esc(k.state)}">
            <div class="nm ell">${esc(s.name)}</div>
            <div class="sub muted ell ${ad ? 'c-ad' : news ? 'c-news' : ''}">${esc(sub)}</div></div>
          ${this.switchHtml('flt', filter, k.filter, t.filter)}
        </div>`;
      }).join('')}
    </ha-card>`);
    this.bindSwitches('.flt');
    this.bind('.txt', el => this.moreInfo(el.dataset.e));
  }
}

/* ---------- today's numbers ---------- */
class RadioBlockStatsCard extends RbBase {
  static getConfigForm() {
    return { schema: [{ name: 'title', selector: { text: {} } }], computeLabel: s => T(document.querySelector('home-assistant')?.hass).ed[s.name] };
  }
  static getStubConfig() { return {}; }
  setConfig(c) { this._cfg = c || {}; this._sig = ''; if (this._hass) this.render(); }
  getCardSize() { return 2; }
  hub(h) { return Object.values(rbDevices(h)).find(d => d.hub); }
  watched(h) { const d = this.hub(h); return d ? Object.values(d.keys) : []; }
  render() {
    const h = this._hass, t = this.t, d = this.hub(h);
    if (!d) { this.patch(`<style>${BASE_CSS}</style><ha-card><div class="warnbox">${t.no_hub}</div></ha-card>`); return; }
    const k = d.keys, num = e => val(h, e);
    const saved = num(k.saved_today), problems = Number(num(k.problems) || 0);
    const savedTxt = saved === null ? '–' : saved >= 60 ? `${Math.floor(saved / 60)} h ${Math.round(saved % 60)} min` : `${Math.round(saved)} min`;
    const tile = (v, label, e, icon, tone) => `<div class="tile row" data-e="${esc(e)}">
        <div class="shape ${tone}"><ha-icon icon="${icon}"></ha-icon></div>
        <div class="ell"><div class="v ell">${esc(v ?? '–')}</div><div class="l muted ell">${label}</div></div></div>`;
    const heading = this._cfg.title === undefined ? t.today : this._cfg.title;
    this.patch(`<style>${BASE_CSS}
      ha-card { padding: 8px 16px 16px; }
      .hd { font-size: 24px; line-height: 32px; padding: 12px 0 8px; font-weight: 400; }
      .tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px 16px; margin-top: 4px; }
      .tile { gap: 12px; cursor: pointer; } .v { font-size: 16px; line-height: 22px; font-weight: 500; } .l { font-size: 12px; line-height: 16px; }
      .prob { margin-top: 14px; font-size: 13px; color: var(--warning-color, #ffa600); cursor: pointer; gap: 6px; }
      .prob ha-icon { --mdc-icon-size: 18px; }
    </style>
    <ha-card>${heading ? `<div class="hd">${esc(heading)}</div>` : ''}
      <div class="tiles">
        ${tile(savedTxt, t.saved, k.saved_today, 'mdi:timer-check-outline', 'c-ok')}
        ${tile(num(k.replaced_today), t.replaced, k.replaced_today, 'mdi:swap-horizontal', 'c-news')}
        ${tile(num(k.cut_today), t.cut, k.cut_today, 'mdi:content-cut', 'c-warn')}
        ${tile(num(k.listeners), t.listeners, k.listeners, 'mdi:headphones', 'c-off')}
      </div>
      ${problems ? `<div class="prob row" data-e="${esc(k.problems)}"><ha-icon icon="mdi:alert-circle-outline"></ha-icon>${esc(t.problems(problems))}</div>` : ''}
    </ha-card>`);
    this.bind('[data-e]', el => this.moreInfo(el.dataset.e));
  }
}

/* ---------- party and speakers: shared helpers ---------- */
const PS_I18N = {
  de: {
    party: 'Party', off: 'Aus', running_since: d => `Läuft seit ${d}`, ends_in: d => `aus in ${d}`, party_off: 'Die Party ist aus',
    start: 'Party starten', stop: 'Stoppen', skip: 'Nächster Song', timer: 'Schlaf-Timer', timer_off: 'Kein Timer',
    wish_by: n => `Wunsch von ${n}`, tempo: 'Tempo', next: 'Als Nächstes', bars: n => `Übergang ${n} Takte`,
    wishes: 'Wünsche', no_wishes: 'Noch keine Wünsche', waiting: 'wartet auf Freigabe', approve: 'Freigeben', decline: 'Ablehnen', remove: 'Entfernen',
    settings: 'Einstellungen', curve: 'Verlauf', mode: 'Modus', guest_wishes: 'Gästewünsche',
    votes: (n, m) => `${n} von ${m} Stimmen fürs Überspringen`, guest_page: 'Gästeseite mit QR-Code', need_ok: 'Wünsche freigeben',
    need_ok_sub: 'Gästewünsche erst nach deinem OK', dj: 'DJ-Ansagen', dj_every: n => `alle ${n} Songs`,
    playing_on: 'Läuft auf', nowhere: 'auf keinem Lautsprecher', add_song: 'Song hinzufügen', on_speaker: 'Auf Lautsprecher',
    search: 'Song suchen …', no_hits: 'Nichts gefunden', add: 'Hinzufügen', added: 'Hinzugefügt', all_on_party: 'Alle Lautsprecher spielen schon die Party',
    no_party: 'Party-Modus nicht gefunden – braucht RadioBlock mit Party-Modus',
    speakers: 'Lautsprecher', n_playing: (n, m) => `${n} von ${m} spielen`, none_playing: m => `${m} Lautsprecher, keiner spielt`,
    station: 'Sender', foreign: 'Fremde Quelle', starting: 'Startet …', unknown: 'Zustand unbekannt', play: 'Abspielen',
    take_over: 'RadioBlock abspielen', add_member: 'Dazunehmen', leave: 'Aus der Gruppe nehmen', rescan: 'Neu suchen',
    quiet: 'Nur abspielen', quiet_sub: 'Keine Abfragen an die Lautsprecher', stop_all: 'Alle stoppen', volume: 'Lautstärke',
    no_speakers: 'Keine Lautsprecher gefunden – braucht den Lautsprecher-Dienst von RadioBlock',
    play_only: 'Lautsprecher: nur abspielen ist eingestellt. Ohne Status gibt es hier nichts anzuzeigen – die Lautsprecher steuerst du mit den RadioBlock-Aktionen, z. B. in Automatisierungen.', no_more: 'Kein weiterer Sonos-Lautsprecher',
    ed: { title: 'Überschrift (optional)', keep_case: 'Titel in GROSSBUCHSTABEN lassen' },
    cards: { party: ['RadioBlock: Party', 'Party-Stream: Song, Steuerung, Wünsche, Einstellungen'],
             speakers: ['RadioBlock: Lautsprecher', 'Sonos und AirPlay: Sender, Lautstärke, Gruppen'] },
  },
  en: {
    party: 'Party', off: 'Off', running_since: d => `Playing for ${d}`, ends_in: d => `ends in ${d}`, party_off: 'The party is off',
    start: 'Start party', stop: 'Stop', skip: 'Next song', timer: 'Sleep timer', timer_off: 'No timer',
    wish_by: n => `Wished by ${n}`, tempo: 'Tempo', next: 'Up next', bars: n => `${n}-bar transition`,
    wishes: 'Wishes', no_wishes: 'No wishes yet', waiting: 'waiting for approval', approve: 'Approve', decline: 'Decline', remove: 'Remove',
    settings: 'Settings', curve: 'Energy', mode: 'Mode', guest_wishes: 'Guest wishes',
    votes: (n, m) => `${n} of ${m} votes to skip`, guest_page: 'Guest page with QR code', need_ok: 'Approve wishes',
    need_ok_sub: 'Guest wishes only after your OK', dj: 'DJ announcements', dj_every: n => `every ${n} songs`,
    playing_on: 'Playing on', nowhere: 'on no speaker', add_song: 'Add song', on_speaker: 'Play on speaker',
    search: 'Search song …', no_hits: 'Nothing found', add: 'Add', added: 'Added', all_on_party: 'All speakers play the party already',
    no_party: 'Party mode not found – needs RadioBlock with party mode',
    speakers: 'Speakers', n_playing: (n, m) => `${n} of ${m} playing`, none_playing: m => `${m} speakers, none playing`,
    station: 'Station', foreign: 'Other source', starting: 'Starting …', unknown: 'State unknown', play: 'Play',
    take_over: 'Play RadioBlock', add_member: 'Add speaker', leave: 'Remove from group', rescan: 'Search again',
    quiet: 'Play only', quiet_sub: 'No queries to the speakers', stop_all: 'Stop all', volume: 'Volume',
    no_speakers: 'No speakers found – needs RadioBlock\'s speaker service',
    play_only: 'Speakers are set to play only. Without state there is nothing to show here – control the speakers with the RadioBlock actions, e.g. in automations.', no_more: 'No other Sonos speaker',
    ed: { title: 'Title (optional)', keep_case: 'Keep ALL-CAPS titles as they are' },
    cards: { party: ['RadioBlock: Party', 'Party stream: song, controls, wishes, settings'],
             speakers: ['RadioBlock: Speakers', 'Sonos and AirPlay: station, volume, groups'] },
  },
};
const PT = hass => PS_I18N[langOf(hass)];
const CURVE_NAMES = { de: { steady: 'Gleichmäßig', warmup: 'Aufwärmen', peak: 'Volle Energie', chill: 'Entspannt' },
                      en: { steady: 'Steady', warmup: 'Warm-up', peak: 'Full energy', chill: 'Relaxed' } };
const MODE_NAMES = { de: { full: 'Ganze Songs', megamix: 'Megamix' }, en: { full: 'Whole songs', megamix: 'Megamix' } };

function rbParty(hass) { return Object.values(rbDevices(hass)).find(d => d.keys.party); }
function rbHub(hass) { return Object.values(rbDevices(hass)).find(d => d.hub); }
/** All RadioBlock speakers: [{eid, name}] sorted by name. */
function rbSpeakers(hass) {
  return Object.values(rbDevices(hass)).filter(d => d.keys.speaker)
    .map(d => ({ eid: d.keys.speaker, name: d.name })).sort((a, b) => a.name.localeCompare(b.name));
}
const durTxt = sec => { const m = Math.max(0, Math.round(sec / 60)); return m >= 60 ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')} h` : `${m} min`; };

const PS_CSS = `
  ha-card { padding: 16px 16px 8px; display: flex; flex-direction: column; gap: 14px; }
  .head { gap: 12px; } .head .grow { cursor: pointer; }
  .grow { flex: 1; min-width: 0; }
  .p { font-size: 14px; line-height: 20px; font-weight: 500; } .head .p { font-size: 16px; }
  .s { font-size: 12px; line-height: 16px; color: var(--secondary-text-color); }
  .warn { color: var(--warning-color, #ffa600); }
  .on { --c: var(--state-media_player-active-color, var(--primary-color)); }
  .sect h3 { margin: 2px 0 2px; font-size: 14px; font-weight: 500; color: var(--secondary-text-color); }
  .li { display: flex; align-items: center; gap: 12px; padding: 4px 0; min-height: 40px; }
  .li .ico { width: 40px; display: flex; justify-content: center; color: var(--secondary-text-color); flex: none; }
  .li .ico ha-icon { --mdc-icon-size: 22px; }
  .li .p { font-weight: 400; }
  .li img { width: 40px; height: 40px; border-radius: 6px; object-fit: cover; flex: none; }
  .hr { border-top: 1px solid var(--divider-color); margin: 0 -16px; }
  .footer { display: flex; justify-content: flex-end; gap: 4px; flex-wrap: wrap; border-top: 1px solid var(--divider-color); margin: 0 -16px; padding: 6px 8px 0; }
  .btn { all: unset; box-sizing: border-box; font-size: 14px; font-weight: 500; color: var(--primary-color); padding: 8px 10px; border-radius: 6px; cursor: pointer; }
  .btn:hover { background: rgba(127,127,127,.12); }
  .btn.sm { font-size: 12px; padding: 2px 6px; }
  .btn[disabled] { opacity: .4; pointer-events: none; }
  .sel { position: relative; display: flex; flex-direction: column; justify-content: center; min-width: 0; padding: 4px 30px 3px 12px;
         border-radius: 4px 4px 0 0; background: var(--input-fill-color, rgba(127,127,127,.08)); border-bottom: 1px solid var(--secondary-text-color); }
  .sel .l { font-size: 11px; line-height: 13px; color: var(--secondary-text-color); }
  .sel select { all: unset; font-size: 14px; line-height: 22px; color: var(--primary-text-color); cursor: pointer; width: 100%; }
  .sel select option { color: #000; }
  .sel ha-icon { position: absolute; right: 6px; top: 50%; transform: translateY(-50%); --mdc-icon-size: 20px; color: var(--secondary-text-color); pointer-events: none; }
  .vol { display: flex; align-items: center; gap: 8px; color: var(--secondary-text-color); padding-left: 4px; }
  .vol ha-icon { --mdc-icon-size: 20px; }
  .vol .n { width: 38px; text-align: right; font-size: 13px; color: var(--primary-text-color); }
  input[type=range] { flex: 1; min-width: 0; accent-color: var(--primary-color); height: 20px; margin: 0; cursor: pointer; }
  .panel { display: flex; flex-direction: column; gap: 2px; border-top: 1px solid var(--divider-color); margin: 0 -16px; padding: 8px 16px 0; }
  .chips2 { display: flex; flex-wrap: wrap; gap: 6px; }
  .chip2 { all: unset; font-size: 13px; padding: 5px 12px; border-radius: 16px; border: 1px solid var(--divider-color); cursor: pointer; color: var(--primary-text-color); }
  .chip2:hover { background: rgba(127,127,127,.12); } .chip2.sel2 { border-color: var(--primary-color); color: var(--primary-color); }
  .search { all: unset; box-sizing: border-box; width: 100%; font-size: 14px; padding: 10px 12px; border-radius: 4px 4px 0 0;
            background: var(--input-fill-color, rgba(127,127,127,.08)); border-bottom: 1px solid var(--secondary-text-color); color: var(--primary-text-color); }
  .search:focus { border-bottom-color: var(--primary-color); }
  .hits { max-height: 260px; overflow-y: auto; }
`;

/* ---------- the party stream ---------- */
class RadioBlockPartyCard extends RbInteractive {
  static getConfigForm() {
    return { schema: [{ name: 'title', selector: { text: {} } }, { name: 'keep_case', selector: { boolean: {} } }],
             computeLabel: s => PT(document.querySelector('home-assistant')?.hass).ed[s.name] };
  }
  static getStubConfig() { return {}; }
  setConfig(c) { this._cfg = c || {}; this._sig = ''; if (this._hass) this.render(); }
  getCardSize() { return 10; }
  getGridOptions() { return { columns: 12, min_columns: 6, rows: 'auto' }; }
  disconnectedCallback() { clearInterval(this._tick); this._tick = null; }
  watched(h) {
    const d = rbParty(h);
    return d ? [...Object.values(d.keys), ...rbSpeakers(h).map(s => s.eid)] : [];
  }

  draw() {
    const h = this._hass, t = PT(h), lang = langOf(h), d = rbParty(h), nice = x => niceCase(x, caseOn(this._cfg));
    clearInterval(this._tick); this._tick = null;
    if (!d) { this.patch(`<style>${BASE_CSS}</style><ha-card><div class="warnbox">${t.no_party}</div></ha-card>`); return; }
    const k = d.keys, a = st(h, k.party)?.attributes || {}, running = on(h, k.party);
    const nowS = st(h, k.party_now), na = nowS?.attributes || {}, song = running ? val(h, k.party_now) : null;
    const [title, artist] = splitTitle(nice(song));
    const since = a.since ? (Date.now() - Date.parse(a.since)) / 1000 : null;
    const ends = a.ends ? (Date.parse(a.ends) - Date.now()) / 1000 : null;
    const sub = running ? [since != null ? t.running_since(durTxt(since)) : null, ends != null ? t.ends_in(durTxt(ends)) : null].filter(Boolean).join(' · ') : t.off;
    const name = this._cfg.title || d.name || t.party;

    const cov = st(h, k.party_cover), hasCover = !!(cov && cov.attributes.has_cover && cov.attributes.entity_picture);
    const art = hasCover ? `<img class="cover" src="${esc(`${cov.attributes.entity_picture}&v=${encodeURIComponent(cov.state)}`)}" alt="">`
      : `<div class="cover ph"><ha-icon icon="mdi:music-note"></ha-icon></div>`;
    const meta = [na.wish_by ? t.wish_by(na.wish_by) : null, na.bpm ? `${na.bpm} BPM` : null,
      na.tempo ? `${t.tempo} ${na.tempo > 0 ? '+' : '−'}${fmtNum(Math.abs(na.tempo), lang, 0)} %` : null].filter(Boolean).join(' · ');

    // speakers that play the party now
    const partyName = a.name || 'Party';
    const spk = rbSpeakers(h), onParty = spk.filter(s => { const x = st(h, s.eid); return x && ['playing', 'buffering'].includes(x.state) && x.attributes.source === partyName; });
    // as groups: "Living room + Kitchen", each group once
    const byEid = Object.fromEntries(spk.map(s => [s.eid, s.name])), shown = new Set(), partyGroups = [];
    for (const s of onParty) {
      if (shown.has(s.eid)) continue;
      const gm = (st(h, s.eid)?.attributes?.group_members || []).filter(e => byEid[e]);
      const members = gm.length > 1 ? gm : [s.eid];
      members.forEach(e => shown.add(e));
      partyGroups.push(members.map(e => byEid[e]).join(' + '));
    }

    const pending = na.pending || [], queue = na.queue || [];
    const wishRow = (w, wait) => `<div class="li">
        <div class="ico"><ha-icon icon="mdi:account-music"></ha-icon></div>
        <div class="grow"><div class="p ell">${esc(nice(w.title))}</div>
          <div class="s ell">${esc(w.name || '')}${wait ? `${w.name ? ' · ' : ''}<span class="warn">${t.waiting}</span>` : ''}</div></div>
        ${wait ? `<button class="ib ok" data-w="${w.id}" title="${t.approve}" aria-label="${t.approve}"><ha-icon icon="mdi:check"></ha-icon></button>
                  <button class="ib no" data-w="${w.id}" title="${t.decline}" aria-label="${t.decline}"><ha-icon icon="mdi:close"></ha-icon></button>`
               : `<button class="ib rm" data-w="${w.id}" title="${t.remove}" aria-label="${t.remove}"><ha-icon icon="mdi:close"></ha-icon></button>`}
      </div>`;
    const selRow = (key, names, label) => {
      const cur = val(h, k[key]), opts = st(h, k[key])?.attributes?.options || Object.keys(names);
      return `<label class="sel grow"><span class="l">${label}</span><select data-k="${key}">
        ${opts.map(o => `<option value="${esc(o)}" ${o === cur ? 'selected' : ''}>${esc(names[o] || o)}</option>`).join('')}</select>
        <ha-icon icon="mdi:menu-down"></ha-icon></label>`;
    };
    const swRow = (key, icon, label, subtxt) => k[key] ? `<div class="li">
        <div class="ico"><ha-icon icon="${icon}"></ha-icon></div>
        <div class="grow"><div class="p">${label}</div>${subtxt ? `<div class="s">${subtxt}</div>` : ''}</div>
        ${this.switchHtml('sw', on(h, k[key]), k[key], label)}</div>` : '';
    const base = h.devices?.[d.id]?.configuration_url;
    const guestSub = [na.skip_votes_needed ? t.votes(na.skip_votes || 0, na.skip_votes_needed) : null,
      base ? `<a href="${esc(base.replace(/\/$/, '') + '/party?tv=1')}" target="_blank" rel="noopener">${t.guest_page}</a>` : null].filter(Boolean).join(' · ');

    let panel = '';
    if (this._panel === 'timer') {
      const cur = ends != null ? Math.round(ends / 60) : 0;
      panel = `<div class="panel"><div class="s">${t.timer}</div><div class="chips2" style="padding:6px 0 4px">
        ${[0, 15, 30, 60, 90, 120].map(m => `<button class="chip2 tm ${(m === 0 ? ends == null : Math.abs(cur - m) <= 1) ? 'sel2' : ''}" data-m="${m}">${m ? `${m} min` : t.timer_off}</button>`).join('')}
      </div></div>`;
    } else if (this._panel === 'search') {
      const hits = this._hits;
      panel = `<div class="panel"><input class="search" type="search" placeholder="${t.search}" value="${esc(this._q || '')}" aria-label="${t.search}">
        <div class="hits">${hits === undefined ? '' : hits.length ? hits.map(x => `<div class="li">
          <div class="ico"><ha-icon icon="mdi:music-note"></ha-icon></div>
          <div class="grow"><div class="p ell">${esc(nice(x.title))}</div>${x.bpm ? `<div class="s">${x.bpm} BPM</div>` : ''}</div>
          ${(this._added || new Set()).has(x.id) ? `<span class="s">${t.added}</span>`
            : `<button class="ib add" data-id="${esc(x.id)}" title="${t.add}" aria-label="${t.add}"><ha-icon icon="mdi:plus"></ha-icon></button>`}</div>`).join('')
          : `<div class="s" style="padding:8px 0">${t.no_hits}</div>`}</div></div>`;
    } else if (this._panel === 'speakers') {
      const rest = spk.filter(s => !onParty.includes(s));
      panel = `<div class="panel">${rest.length ? rest.map(s => `<div class="li">
          <div class="ico"><ha-icon icon="mdi:speaker"></ha-icon></div>
          <div class="grow"><div class="p ell">${esc(s.name)}</div></div>
          <button class="btn tospk" data-e="${esc(s.eid)}">${t.play}</button></div>`).join('')
        : `<div class="s" style="padding:8px 0">${t.all_on_party}</div>`}</div>`;
    }

    this.patch(`<style>${BASE_CSS}${PS_CSS}
      .np { display: flex; gap: 14px; align-items: center; }
      .cover { width: 96px; height: 96px; border-radius: 8px; object-fit: cover; flex: none; }
      .cover.ph { display: flex; align-items: center; justify-content: center; background: rgba(127,127,127,.12); color: var(--secondary-text-color); }
      .cover.ph ha-icon { --mdc-icon-size: 40px; }
      .np .t { font-size: 17px; line-height: 22px; font-weight: 500; } .np .ar { font-size: 14px; line-height: 20px; color: var(--secondary-text-color); }
      .np .meta { margin-top: 6px; }
      .prog { display: flex; align-items: center; gap: 10px; font-size: 12px; color: var(--secondary-text-color); font-variant-numeric: tabular-nums; }
      .bar { flex: 1; height: 4px; border-radius: 2px; background: var(--divider-color); overflow: hidden; }
      .bar > i { display: block; height: 100%; background: var(--primary-color); width: 0; }
      .ctrl { display: flex; justify-content: center; align-items: center; gap: 12px; }
      .ctrl .ib { color: var(--primary-text-color); } .ctrl .ib ha-icon { --mdc-icon-size: 26px; }
      .ctrl .ib.main { width: 52px; height: 52px; } .ctrl .ib.main ha-icon { --mdc-icon-size: 32px; }
      .ctrl .ib.sel { color: var(--primary-color); }
      .ib.ok { color: var(--primary-text-color); }
      .sets { display: flex; gap: 10px; }
      a { color: var(--primary-color); text-decoration: none; }
    </style>
    <ha-card>
      <div class="row head">
        <div class="shape ${running ? 'on' : ''}"><ha-icon icon="mdi:party-popper"></ha-icon></div>
        <div class="grow" data-more="${esc(k.party)}"><div class="p ell">${esc(name)}</div><div class="s ell">${esc(sub)}</div></div>
        ${this.switchHtml('sw', running, k.party, t.party)}
      </div>
      ${running ? `
      <div class="np">${art}
        <div class="grow" data-more="${esc(k.party_now)}">
          <div class="t ell">${esc(title || t.party)}</div>${artist ? `<div class="ar ell">${esc(artist)}</div>` : ''}
          ${meta ? `<div class="s meta">${esc(meta)}</div>` : ''}</div>
      </div>
      ${na.duration ? `<div class="prog"><span class="pos">0:00</span><div class="bar"><i></i></div><span>${mmss(na.duration)}</span></div>` : ''}` : ''}
      <div class="ctrl">
        <button class="ib tmr ${this._panel === 'timer' ? 'sel' : ''}" title="${t.timer}" aria-label="${t.timer}" ${running ? '' : 'disabled'}><ha-icon icon="mdi:timer-outline"></ha-icon></button>
        <button class="ib main pp" title="${running ? t.stop : t.start}" aria-label="${running ? t.stop : t.start}"><ha-icon icon="${running ? 'mdi:stop' : 'mdi:play'}"></ha-icon></button>
        <button class="ib nx" title="${t.skip}" aria-label="${t.skip}" ${running && k.party_skip ? '' : 'disabled'}><ha-icon icon="mdi:skip-next"></ha-icon></button>
      </div>
      <div class="hr"></div>
      ${running && na.next ? `<div class="sect"><h3>${t.next}</h3><div class="li">
        <div class="ico"><ha-icon icon="mdi:playlist-play"></ha-icon></div>
        <div class="grow"><div class="p ell">${esc(nice(na.next))}</div>${na.bars ? `<div class="s">${t.bars(na.bars)}</div>` : ''}</div></div></div>` : ''}
      <div class="sect"><h3>${t.wishes}</h3>
        ${pending.map(w => wishRow(w, true)).join('')}${queue.map(w => wishRow(w, false)).join('')}
        ${pending.length + queue.length ? '' : `<div class="s" style="padding:2px 0 4px">${t.no_wishes}</div>`}
      </div>
      <div class="sect"><h3>${t.settings}</h3>
        <div class="li"><div class="ico"><ha-icon icon="mdi:chart-bell-curve-cumulative"></ha-icon></div>
          <div class="sets grow">${k.party_curve ? selRow('party_curve', CURVE_NAMES[lang], t.curve) : ''}${k.party_mode ? selRow('party_mode', MODE_NAMES[lang], t.mode) : ''}</div></div>
        ${swRow('party_wishes', 'mdi:qrcode', t.guest_wishes, guestSub)}
        ${swRow('party_approve', 'mdi:account-check', t.need_ok, t.need_ok_sub)}
        ${swRow('party_dj', 'mdi:microphone-message', t.dj, na.dj_every ? t.dj_every(na.dj_every) : '')}
        ${spk.length ? `<div class="li"><div class="ico"><ha-icon icon="mdi:speaker-multiple"></ha-icon></div>
          <div class="grow"><div class="p">${t.playing_on}</div><div class="s ell">${esc(partyGroups.join(', ') || t.nowhere)}</div></div></div>` : ''}
      </div>
      ${panel}
      <div class="footer">
        <button class="btn srch">${t.add_song}</button>
        ${spk.length ? `<button class="btn spk" ${running ? '' : 'disabled'}>${t.on_speaker}</button>` : ''}
      </div>
    </ha-card>`);

    const swE = k.party;
    this.bindSwitches('.sw');
    this.bind('.pp', () => this.call('switch', running ? 'turn_off' : 'turn_on', swE));
    this.bind('.nx', () => this.call('button', 'press', k.party_skip));
    this.bind('.tmr', () => this.panel('timer'));
    this.bind('.tm', el => { this.svc(DOMAIN, 'party_sleep_timer', { minutes: Number(el.dataset.m) }, { entity_id: swE }); this._panel = null; this.draw(); });
    this.bind('.ok', el => this.svc(DOMAIN, 'party_approve', { wish_id: Number(el.dataset.w), approve: true }, { entity_id: swE }));
    this.bind('.no', el => this.svc(DOMAIN, 'party_approve', { wish_id: Number(el.dataset.w), approve: false }, { entity_id: swE }));
    this.bind('.rm', el => this.svc(DOMAIN, 'party_remove', { wish_id: Number(el.dataset.w) }, { entity_id: swE }));
    this.bind('.srch', () => { this.panel('search'); if (this._panel === 'search') { this._focus = true; this.find(this._q || ''); this.shadowRoot.querySelector('.search')?.focus(); } });
    this.bind('.spk', () => this.panel('speakers'));
    this.bind('.tospk', el => { this.svc('media_player', 'select_source', { source: partyName }, { entity_id: el.dataset.e }); this._panel = null; this.draw(); });
    this.bind('.add', el => {
      this.svc(DOMAIN, 'party_add', { song_id: el.dataset.id }, { entity_id: swE });
      (this._added ||= new Set()).add(el.dataset.id); this.draw();
    });
    this.bind('[data-more]', el => this.moreInfo(el.dataset.more));
    this.shadowRoot.querySelectorAll('select[data-k]').forEach(el => this.on(el, 'change', 'option', () => {
      this.call('select', 'select_option', k[el.dataset.k], { option: el.value }); el.blur();
    }));
    const inp = this.shadowRoot.querySelector('.search');
    if (inp) this.on(inp, 'input', 'search', () => { this._q = inp.value; clearTimeout(this._qt); this._qt = setTimeout(() => this.find(this._q), 300); });
    this.afterDraw();

    // the song moves on between two looks (every 5 s)
    if (running && na.duration && na.position != null) {
      const bar = this.shadowRoot.querySelector('.bar > i'), pos = this.shadowRoot.querySelector('.pos');
      const p0 = na.position, t0 = na.position_at ? Date.parse(na.position_at) : Date.now();
      const step = () => {
        const p = Math.min(na.duration, p0 + (Date.now() - t0) / 1000);
        if (bar) bar.style.width = `${(p / na.duration) * 100}%`;
        if (pos) pos.textContent = mmss(p);
      };
      step(); this._tick = setInterval(step, 1000);
    }
  }

  async find(q) {
    const k = rbParty(this._hass)?.keys;
    if (!k) return;
    try {
      const r = await this._hass.callWS({ type: 'call_service', domain: DOMAIN, service: 'party_search',
        service_data: { query: q }, target: { entity_id: k.party }, return_response: true });
      if (q !== (this._q || '')) return;                   // typed on meanwhile
      this._hits = r?.response?.[k.party]?.songs || [];
    } catch (e) { this._hits = []; }
    if (this._panel === 'search') {
      const inp = this.shadowRoot.querySelector('.search'), had = this.shadowRoot.activeElement === inp, pos = inp?.selectionStart;
      this.draw();
      const n = this.shadowRoot.querySelector('.search');
      if ((had || this._focus) && n) { n.focus(); try { n.setSelectionRange(pos ?? n.value.length, pos ?? n.value.length); } catch (e) { /* type=search */ } }
      this._focus = false;
    }
  }
}

/* ---------- Sonos and AirPlay speakers ---------- */
class RadioBlockSpeakersCard extends RbInteractive {
  static getConfigForm() {
    return { schema: [{ name: 'title', selector: { text: {} } }, { name: 'keep_case', selector: { boolean: {} } }],
             computeLabel: s => PT(document.querySelector('home-assistant')?.hass).ed[s.name] };
  }
  static getStubConfig() { return {}; }
  setConfig(c) { this._cfg = c || {}; this._sig = ''; if (this._hass) this.render(); }
  getCardSize() { return 2 + rbSpeakers(this._hass || { entities: {} }).length * 2; }
  getGridOptions() { return { columns: 12, min_columns: 6, rows: 'auto' }; }
  watched(h) {
    const hub = rbHub(h);
    return [...rbSpeakers(h).map(s => s.eid), hub?.keys.speakers_quiet, hub?.keys.speakers_discover].filter(Boolean);
  }

  /** Speakers as groups: the leader first; a speaker on its own is a group of one. */
  groups(h) {
    const spk = rbSpeakers(h), byEid = Object.fromEntries(spk.map(s => [s.eid, s])), seen = new Set(), out = [];
    for (const s of spk) {
      if (seen.has(s.eid)) continue;
      const gm = (st(h, s.eid)?.attributes?.group_members || []).filter(e => byEid[e]);
      const members = gm.length > 1 ? gm.map(e => byEid[e]) : [s];
      members.forEach(m => seen.add(m.eid));
      out.push(members);
    }
    return out;
  }

  draw() {
    const h = this._hass, t = PT(h), hub = rbHub(h), spk = rbSpeakers(h), nice = x => niceCase(x, caseOn(this._cfg));
    // speakers without media players but a speaker service (the discover button): "play only" is set
    if (!spk.length) { this.patch(`<style>${BASE_CSS}</style><ha-card><div class="warnbox">${hub?.keys.speakers_discover ? t.play_only : t.no_speakers}</div></ha-card>`); return; }
    const quietE = hub?.keys.speakers_quiet, quiet = on(h, quietE);
    // playing one of our streams (a speaker on another source counts as not playing: play takes it over)
    const active = x => x && ['playing', 'buffering'].includes(x.state) && !x.attributes.foreign;
    const groups = this.groups(h);
    const nPlaying = groups.filter(g => active(st(h, g[0].eid))).length;

    const rows = groups.map(g => {
      const lead = g[0], s = st(h, lead.eid) || { attributes: {} }, a = s.attributes, multi = g.length > 1;
      const ours = active(s) && a.source, foreign = !!a.foreign;
      const icon = multi ? 'mdi:speaker-multiple' : a.kind === 'airplay' ? 'mdi:speaker-wireless' : 'mdi:speaker';
      const now = [a.media_artist, a.media_title].filter(Boolean).join(' - ');
      const sub = foreign ? `<span class="warn">${t.foreign}</span>`
        : a.error ? `<span class="warn">${esc(a.error)}</span>`
        : s.state === 'buffering' ? esc(a.source ? `${a.source} · ${t.starting}` : t.starting)
        : ours ? esc([a.source, now && now !== a.source ? nice(now) : null].filter(Boolean).join(' · '))
        : ['unknown', 'unavailable'].includes(s.state) ? t.unknown
        : esc([t.off, a.kind === 'airplay' ? 'AirPlay' : null].filter(Boolean).join(' · '));
      const vol = multi ? a.group_volume : a.volume_level != null ? Math.round(a.volume_level * 100) : null;
      const members = multi || (a.kind === 'sonos' && !quiet && ours) ? `<div class="members s">
          ${(multi ? g : []).map((m, i) => `<span>${esc(m.name)}${i ? `<button class="x lv" data-e="${esc(m.eid)}" title="${t.leave}" aria-label="${t.leave}"><ha-icon icon="mdi:close"></ha-icon></button>` : ''}</span>`).join('')}
          ${a.kind === 'sonos' && !quiet ? `<button class="btn sm addm" data-e="${esc(lead.eid)}">${t.add_member}</button>` : ''}
        </div>` : '';
      let addPanel = '';
      if (this._panel === 'add:' + lead.eid) {
        const inG = new Set(g.map(m => m.eid));
        const others = spk.filter(x => !inG.has(x.eid) && st(h, x.eid)?.attributes?.kind === 'sonos');
        addPanel = `<div class="chips2">${others.length ? others.map(x => `<button class="chip2 joinm" data-l="${esc(lead.eid)}" data-e="${esc(x.eid)}">${esc(x.name)}</button>`).join('')
          : `<span class="s">${t.no_more}</span>`}</div>`;
      }
      return `<div class="sp">
        <div class="row">
          <div class="shape ${active(s) ? 'on' : ''}"><ha-icon icon="${icon}"></ha-icon></div>
          <div class="grow" data-more="${esc(lead.eid)}"><div class="p ell">${esc(g.map(m => m.name).join(' + '))}</div><div class="s ell">${sub}</div></div>
          <button class="ib pl" data-e="${esc(lead.eid)}" data-a="${active(s) ? 'media_stop' : 'media_play'}"
            title="${active(s) ? t.stop : foreign ? t.take_over : t.play}" aria-label="${active(s) ? t.stop : t.play}">
            <ha-icon icon="${active(s) ? 'mdi:stop' : 'mdi:play'}"></ha-icon></button>
        </div>
        ${ours ? `<div class="indent">
          <label class="sel"><span class="l">${t.station}</span><select class="src" data-e="${esc(lead.eid)}">
            ${(a.source_list || []).map(o => `<option ${o === a.source ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>
            <ha-icon icon="mdi:menu-down"></ha-icon></label>
          ${vol != null ? `<div class="vol"><ha-icon icon="mdi:volume-medium"></ha-icon>
            <input type="range" min="0" max="100" step="1" value="${vol}" class="vl" data-e="${esc(lead.eid)}" data-g="${multi ? 1 : ''}" aria-label="${t.volume}">
            <span class="n">${vol} %</span></div>` : ''}
          ${members}${addPanel}
        </div>` : ''}
      </div>`;
    }).join('');

    this.patch(`<style>${BASE_CSS}${PS_CSS}
      .sp { display: flex; flex-direction: column; gap: 8px; padding: 10px 0; }
      .sp + .sp { border-top: 1px solid var(--divider-color); }
      .sp .ib { color: var(--primary-text-color); }
      .indent { padding-left: 48px; display: flex; flex-direction: column; gap: 8px; }
      .members { display: flex; flex-wrap: wrap; gap: 2px 12px; align-items: center; }
      .members span { display: inline-flex; align-items: center; }
      .x { all: unset; display: inline-flex; width: 22px; height: 22px; align-items: center; justify-content: center; cursor: pointer; border-radius: 50%; color: var(--secondary-text-color); }
      .x:hover { background: rgba(127,127,127,.15); } .x ha-icon { --mdc-icon-size: 15px; }
      .quietrow { border-top: 1px solid var(--divider-color); margin: 0 -16px; padding: 6px 16px 0; }
    </style>
    <ha-card>
      <div class="row head">
        <div class="shape ${nPlaying ? 'on' : ''}"><ha-icon icon="mdi:speaker-multiple"></ha-icon></div>
        <div class="grow"><div class="p ell">${esc(this._cfg.title || t.speakers)}</div>
          <div class="s ell">${nPlaying ? t.n_playing(nPlaying, groups.length) : t.none_playing(spk.length)}</div></div>
        ${hub?.keys.speakers_discover ? `<button class="ib scan" title="${t.rescan}" aria-label="${t.rescan}"><ha-icon icon="mdi:refresh"></ha-icon></button>` : ''}
      </div>
      <div>${rows}</div>
      ${quietE ? `<div class="li quietrow"><div class="ico"><ha-icon icon="mdi:cast-audio"></ha-icon></div>
        <div class="grow"><div class="p">${t.quiet}</div><div class="s">${t.quiet_sub}</div></div>
        ${this.switchHtml('sw', quiet, quietE, t.quiet)}</div>` : ''}
      ${nPlaying ? `<div class="footer"><button class="btn stopall">${t.stop_all}</button></div>` : ''}
    </ha-card>`);

    this.bindSwitches('.sw');
    this.bind('.scan', () => this.call('button', 'press', hub.keys.speakers_discover));
    this.bind('.pl', el => this.svc('media_player', el.dataset.a, {}, { entity_id: el.dataset.e }));
    this.bind('.lv', el => this.svc('media_player', 'unjoin', {}, { entity_id: el.dataset.e }));
    this.bind('.addm', el => this.panel('add:' + el.dataset.e));
    this.bind('.joinm', el => { this.svc('media_player', 'join', { group_members: [el.dataset.e] }, { entity_id: el.dataset.l }); this._panel = null; this.draw(); });
    this.bind('.stopall', () => groups.forEach(g => { if (active(st(h, g[0].eid))) this.svc('media_player', 'media_stop', {}, { entity_id: g[0].eid }); }));
    this.bind('[data-more]', el => this.moreInfo(el.dataset.more));
    this.shadowRoot.querySelectorAll('select.src').forEach(el => this.on(el, 'change', 'source', () => {
      this.svc('media_player', 'select_source', { source: el.value }, { entity_id: el.dataset.e }); el.blur();
    }));
    this.shadowRoot.querySelectorAll('input.vl').forEach(el => {
      this.on(el, 'input', 'volume-show', () => { el.nextElementSibling.textContent = `${el.value} %`; });
      this.on(el, 'change', 'volume', () => {
        const v = Number(el.value) / 100;
        if (el.dataset.g) this.svc(DOMAIN, 'set_group_volume', { volume_level: v }, { entity_id: el.dataset.e });
        else this.svc('media_player', 'volume_set', { volume_level: v }, { entity_id: el.dataset.e });
        el.blur();
      });
    });
    this.afterDraw();
  }
}

const CARDS = [
  ['radioblock-station-card', RadioBlockStationCard, 'station'],
  ['radioblock-overview-card', RadioBlockOverviewCard, 'overview'],
  ['radioblock-stats-card', RadioBlockStatsCard, 'stats'],
  ['radioblock-party-card', RadioBlockPartyCard, 'party'],
  ['radioblock-speakers-card', RadioBlockSpeakersCard, 'speakers'],
];
function defineCards() {
  const lang = langOf(document.querySelector('home-assistant')?.hass);
  const pickerLang = { ...I18N[lang].cards, ...PS_I18N[lang].cards };
  for (const [tag, cls, key] of CARDS) {
    if (!customElements.get(tag)) {
      try { customElements.define(tag, cls); }
      catch (e) { try { customElements.define(tag, class extends cls {}); } catch (e2) { /* defined meanwhile */ } }
    }
    window.customCards = window.customCards || [];
    if (!window.customCards.some(c => c.type === tag))
      window.customCards.push({ type: tag, name: pickerLang[key][0], description: pickerLang[key][1], preview: true });
  }
}
defineCards();
// Loaded very early, the cards can get lost when the frontend sets up its element registry (seen in HA 2025.1):
// define them again once the frontend is there.
customElements.whenDefined('home-assistant').then(() => setTimeout(defineCards, 0));
for (const ms of [1000, 3000, 8000]) setTimeout(defineCards, ms);
console.info(`%c RadioBlock cards ${RB_VERSION} `, 'background:#c62828;color:#fff;border-radius:3px');
