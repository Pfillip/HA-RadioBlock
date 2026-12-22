/* RadioBlock – Lovelace cards (no build step). Language follows the Home Assistant user (German or English).
 *
 *   type: custom:radioblock-station-card   entity: <any entity of the station>
 *   type: custom:radioblock-overview-card  (all stations, one row each)
 *   type: custom:radioblock-stats-card     (today's numbers of the server)
 *
 * The integration loads this file on every dashboard by itself; no resource needs to be added.
 */
const RB_VERSION = '0.4.2';
const DOMAIN = 'radioblock';

const I18N = {
  de: {
    state: { starting: 'Startet', buffering: 'Puffert', playing: 'Läuft', underrun: 'Aussetzer' },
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
    ed: { entity: 'Sender (eine seiner Entitäten)', name: 'Name (optional)', hide_report: 'Knöpfe „Werbung jetzt!“ / „vorbei“ ausblenden', hide_details: 'Vorlauf und letzte Entscheidung ausblenden', image: 'Bild statt Grafik (URL, z. B. /local/logo.png)',
          keep_case: 'Titel in GROSSBUCHSTABEN lassen', title: 'Überschrift (optional)' },
    cards: {
      station: ['RadioBlock: Sender', 'Ein Sender: Titel, Live, Werbung/Ersatz, Bewertung, Melden, Filter, Vorlauf, letzte Entscheidung'],
      overview: ['RadioBlock: Übersicht', 'Alle Sender, je eine Zeile mit Werbefilter'],
      stats: ['RadioBlock: Tageszahlen', 'Erspart, ersetzt, geschnitten, Hörer'] },
  },
  en: {
    state: { starting: 'Starting', buffering: 'Buffering', playing: 'Playing', underrun: 'Underrun' },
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
    ed: { entity: 'Station (any of its entities)', name: 'Name (optional)', hide_report: 'Hide “ad now” / “ad over” buttons', hide_details: 'Hide lead time and last decision', image: 'Picture instead of the graphic (URL, e.g. /local/logo.png)',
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
  bind(sel, fn) { this.shadowRoot.querySelectorAll(sel).forEach(el => el.addEventListener('click', ev => { ev.stopPropagation(); fn(el, ev); })); }
  /** HA switch where available, otherwise a look-alike. */
  switchHtml(cls, isOn, eid, label) {
    return customElements.get('ha-switch')
      ? `<ha-switch class="${cls}" data-e="${esc(eid)}" title="${esc(label)}" aria-label="${esc(label)}" ${isOn ? 'checked' : ''}></ha-switch>`
      : `<button class="tgl ${cls} ${isOn ? 'on' : ''}" data-e="${esc(eid)}" title="${esc(label)}" aria-label="${esc(label)}" aria-pressed="${isOn}"></button>`;
  }
  bindSwitches(sel) {
    this.shadowRoot.querySelectorAll(sel).forEach(el => {
      const ha = el.tagName === 'HA-SWITCH';
      el.addEventListener(ha ? 'change' : 'click', ev => {
        ev.stopPropagation();
        const wantOn = ha ? el.checked : !el.classList.contains('on');        // ha-switch has flipped already
        this.call('switch', wantOn ? 'turn_on' : 'turn_off', el.dataset.e);
      });
      if (ha) el.addEventListener('click', ev => ev.stopPropagation());
    });
  }
}

/* ---------- one station: header, big title, picture with live line and rating, actions, details ---------- */
class RadioBlockStationCard extends RbBase {
  static getConfigForm() {
    return {
      schema: [
        { name: 'entity', required: true, selector: { entity: { integration: DOMAIN } } },
        { name: 'name', selector: { text: {} } },
        { name: 'image', selector: { text: {} } },
        { name: 'hide_report', selector: { boolean: {} } },
        { name: 'hide_details', selector: { boolean: {} } },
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

  render() {
    const h = this._hass, t = this.t, lang = langOf(h), s = this.station(h), cfg = this._cfg, nice = x => niceCase(x, caseOn(cfg));
    clearInterval(this._tick); this._tick = null;
    if (!s) {
      this.shadowRoot.innerHTML = `<style>${BASE_CSS}</style><ha-card><div class="warnbox">${esc(cfg.entity)} ${t.no_station}</div></ha-card>`;
      return;
    }
    const k = s.keys;
    const state = val(h, k.state), listen = val(h, k.now_playing), rep = val(h, k.replacement);
    const ad = on(h, k.ad), news = on(h, k.news), filter = on(h, k.filter);
    const adAttr = st(h, k.ad)?.attributes || {}, nowAttr = st(h, k.now_playing)?.attributes || {}, stAttr = st(h, k.state)?.attributes || {};
    const lead = val(h, k.lead), la = st(h, k.lead)?.attributes || {};
    const rating = val(h, k.rating), dislike = nowAttr.in_dislike, live = nowAttr.live_title, reported = !!adAttr.reported;
    const canRate = rating !== null && !ad && !rep;

    // what you hear: the replacement song while one runs, else the station's title
    const hearing = rep ? '♪ ' + rep : listen;
    const mood = ad ? 'ad' : dislike ? 'skip' : news ? 'news' : state && state !== 'playing' ? 'wait' : !state ? 'off' : 'prog';
    const modeChip = { ad: [t.ad, 'c-ad', 'mdi:advertisements'], skip: [t.skipped_short, 'c-warn', 'mdi:skip-next'],
      news: [t.news, 'c-news', 'mdi:newspaper-variant-outline'], wait: [t.state[state] || state, 'c-warn', 'mdi:timer-sand'],
      off: [t.offline, 'c-off', 'mdi:radio-off'], prog: [t.program, 'c-ok', 'mdi:radio'] }[mood];

    let flag = '';
    if (ad) {
      const src = t.source[adAttr.source] || adAttr.source || '';
      flag = `<div class="flag c-ad"><ha-icon icon="mdi:advertisements-off"></ha-icon><span>${rep ? t.ad_replaced : t.ad_quiet}${adAttr.started
        ? ` · ${t.since} <span class="since">${mmss((Date.now() - Date.parse(adAttr.started)) / 1000)}</span>` : ''}${src ? ` · ${esc(src)}` : ''}</span></div>`;
    } else if (dislike) {
      flag = `<div class="flag c-warn"><ha-icon icon="mdi:thumb-down"></ha-icon><span class="ell">${t.skipped}: ${esc(nice(dislike))}</span></div>`;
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

    this.shadowRoot.innerHTML = `<style>${BASE_CSS}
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
    </ha-card>`;

    this.bind('.rb', b => this.call('select', 'select_option', k.rating, { option: rating === b.dataset.o ? 'none' : b.dataset.o }));
    this.bind('.rep', () => this.call('button', 'press', k.ad_start));
    this.bind('.end', () => this.call('button', 'press', k.ad_end));
    this.bind('.flt', () => this.call('switch', filter ? 'turn_off' : 'turn_on', k.filter));
    this.bind('[data-e]', el => this.moreInfo(el.dataset.e));
    if (ad && adAttr.started) {
      const el = this.shadowRoot.querySelector('.since'), t0 = Date.parse(adAttr.started);
      this._tick = setInterval(() => { if (el) el.textContent = mmss((Date.now() - t0) / 1000); }, 1000);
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
    this.shadowRoot.innerHTML = `<style>${BASE_CSS}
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
    </ha-card>`;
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
    if (!d) { this.shadowRoot.innerHTML = `<style>${BASE_CSS}</style><ha-card><div class="warnbox">${t.no_hub}</div></ha-card>`; return; }
    const k = d.keys, num = e => val(h, e);
    const saved = num(k.saved_today), problems = Number(num(k.problems) || 0);
    const savedTxt = saved === null ? '–' : saved >= 60 ? `${Math.floor(saved / 60)} h ${Math.round(saved % 60)} min` : `${Math.round(saved)} min`;
    const tile = (v, label, e, icon, tone) => `<div class="tile row" data-e="${esc(e)}">
        <div class="shape ${tone}"><ha-icon icon="${icon}"></ha-icon></div>
        <div class="ell"><div class="v ell">${esc(v ?? '–')}</div><div class="l muted ell">${label}</div></div></div>`;
    const heading = this._cfg.title === undefined ? t.today : this._cfg.title;
    this.shadowRoot.innerHTML = `<style>${BASE_CSS}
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
    </ha-card>`;
    this.bind('[data-e]', el => this.moreInfo(el.dataset.e));
  }
}

const CARDS = [
  ['radioblock-station-card', RadioBlockStationCard, 'station'],
  ['radioblock-overview-card', RadioBlockOverviewCard, 'overview'],
  ['radioblock-stats-card', RadioBlockStatsCard, 'stats'],
];
function defineCards() {
  const pickerLang = I18N[langOf(document.querySelector('home-assistant')?.hass)].cards;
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
