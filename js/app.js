/* UI controller: wires map, simulation, list, detail panel, i18n, sharing and PWA hooks. */
(function () {
  'use strict';

  var DATA = window.VIRUS_DATA;
  var VIRUSES = DATA.viruses;
  var I18N = window.I18N;
  var byId = {};
  VIRUSES.forEach(function (v, i) { v._order = i; byId[v.id] = v; });

  var STATUS_KEYS = ['outbreak', 'endemic', 'active', 'sporadic'];
  var STATUS_RANK = { outbreak: 0, endemic: 1, active: 2, sporadic: 3 };
  var SEV_RANK = { 4: 0, 3: 1, 2: 2, 1: 3 };
  var R0_SCALE = 18;
  var REGION_LIMIT = 14;
  var EXTRA_COUNTRY = {
    XNC: { ar: 'قبرص الشمالية', fr: 'Chypre du Nord' },
    XSL: { ar: 'أرض الصومال', fr: 'Somaliland' }
  };

  var state = {
    lang: 'ar',
    virus: 'all',
    country: null,
    sev: 'all',
    query: '',
    regionsOpen: false
  };

  var map = null, sim = null;
  var currentColors = {};
  var simSpeedValue = 1;
  var deferredPrompt = null;
  var modalReturnFocus = null;
  var toastTimer = 0;
  var dnCache = {};
  var countryNameCache = {};
  var dateFmtCache = {};

  /* ---------- WHO Disease Outbreak News (live daily updates) ---------- */

  var WHO_DON_API = 'https://www.who.int/api/news/diseaseoutbreaknews?$orderby=PublicationDateAndTime%20desc&$top=30';
  var WHO_DON_ITEM = 'https://www.who.int/emergencies/disease-outbreak-news/item/';
  var WHO_DON_HOME = 'https://www.who.int/emergencies/disease-outbreak-news';
  var LS_LIVE = 'vr_live';
  var NEWS_LIMIT = 8;
  var NEWS_MATCH = [
    ['h5n1', ['avian influenza', 'h5n1', 'h5n5', 'h5n6', 'bird flu', 'grippe aviaire', 'a(h5']],
    ['covid19', ['covid', 'sars-cov-2']],
    ['rsv', ['respiratory syncytial', 'rsv']],
    ['hmpv', ['metapneumovirus', 'hmpv']],
    ['measles', ['measles', 'rougeole']],
    ['mpox', ['mpox', 'monkeypox', 'variole du singe']],
    ['dengue', ['dengue']],
    ['chikungunya', ['chikungunya']],
    ['zika', ['zika']],
    ['ebola', ['ebola']],
    ['marburg', ['marburg']],
    ['lassa', ['lassa']],
    ['nipah', ['nipah']],
    ['mers', ['mers', 'middle east respiratory']],
    ['polio', ['polio', 'poliomyelitis']],
    ['rabies', ['rabies']],
    ['norovirus', ['norovirus']],
    ['westnile', ['west nile', 'west-nile', 'nil occidental']],
    ['oropouche', ['oropouche']],
    ['cchf', ['crimean-congo', 'crimean congo', 'cchf', 'crimée-congo']],
    ['flu', ['influenza', 'grippe'], ['avian', 'bird', 'poultry', 'aviaire', 'volaille', 'h5n1', 'h5n5', 'h5n6', 'h7n9', 'h9n2']]
  ];
  var live = null;
  var refreshing = false;

  function $(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function closestEl(e, sel) {
    var n = e.target;
    while (n && n !== document) {
      if (n.nodeType === 1 && n.matches && n.matches(sel)) return n;
      n = n.parentNode;
    }
    return null;
  }

  function t(key) {
    var pack = I18N[state.lang] || I18N.ar;
    var val = pack[key];
    if (val === undefined) val = I18N.ar[key];
    return val === undefined ? key : val;
  }

  function fmt(str, vars) {
    return String(str).replace(/\{(\w+)\}/g, function (m, k) {
      return vars && vars[k] !== undefined ? vars[k] : m;
    });
  }

  function tx(obj) {
    if (!obj) return '';
    return obj[state.lang] !== undefined ? obj[state.lang] : (obj.ar || obj.fr || '');
  }

  function locTag() { return state.lang === 'ar' ? 'ar' : 'fr'; }

  function countryName(iso) {
    if (EXTRA_COUNTRY[iso]) return EXTRA_COUNTRY[iso][state.lang] || EXTRA_COUNTRY[iso].ar;
    var ck = state.lang + ':' + iso;
    if (countryNameCache[ck]) return countryNameCache[ck];
    var name = null;
    try {
      var loc = locTag();
      if (!dnCache[loc] && window.Intl && Intl.DisplayNames) {
        dnCache[loc] = new Intl.DisplayNames([loc], { type: 'region' });
      }
      var iso2 = window.WORLD_MAP.iso && window.WORLD_MAP.iso[iso];
      if (dnCache[loc] && iso2) {
        var n = dnCache[loc].of(iso2);
        if (n && n !== iso2) name = n;
      }
    } catch (e) { name = null; }
    if (!name) name = (window.WORLD_MAP.names && window.WORLD_MAP.names[iso]) || iso;
    countryNameCache[ck] = name;
    return name;
  }

  /* ---------- data helpers ---------- */

  function aggregateColors() {
    var colors = {};
    VIRUSES.forEach(function (v) {
      for (var c in v.regions) {
        if (!Object.prototype.hasOwnProperty.call(v.regions, c)) continue;
        var st = v.regions[c];
        if (!colors[c] || STATUS_RANK[st] < STATUS_RANK[colors[c]]) colors[c] = st;
      }
    });
    return colors;
  }

  function aggregateHotspots() {
    var cells = {};
    VIRUSES.forEach(function (v) {
      v.hotspots.forEach(function (h) {
        var key = Math.round(h[0] / 3.5) + ',' + Math.round(h[1] / 3.5);
        var c = cells[key];
        if (!c) c = cells[key] = { lat: 0, lon: 0, w: 0, max: 0, n: 0 };
        c.lat += h[0];
        c.lon += h[1];
        c.n++;
        c.w += (h[2] || 0.4);
        c.max = Math.max(c.max, h[2] || 0.4);
      });
    });
    var out = [];
    for (var k in cells) {
      if (!Object.prototype.hasOwnProperty.call(cells, k)) continue;
      var c = cells[k];
      out.push([c.lat / c.n, c.lon / c.n, Math.min(0.95, c.max * 0.7 + c.w * 0.09)]);
    }
    out.sort(function (a, b) { return b[2] - a[2]; });
    return out.slice(0, 16);
  }

  function regionsByStatus(v) {
    var groups = { outbreak: [], endemic: [], active: [], sporadic: [] };
    for (var c in v.regions) {
      if (!Object.prototype.hasOwnProperty.call(v.regions, c)) continue;
      var st = v.regions[c];
      if (groups[st]) groups[st].push(c);
    }
    var loc = locTag();
    STATUS_KEYS.forEach(function (st) {
      groups[st].sort(function (a, b) { return countryName(a).localeCompare(countryName(b), loc); });
    });
    return groups;
  }

  function r0Short(v) {
    if (v.r0.na) return t('r0NaShort');
    return v.r0.min === v.r0.max ? String(v.r0.min) : v.r0.min + '–' + v.r0.max;
  }

  /* ---------- map + simulation data ---------- */

  function applyMapData() {
    var v = state.virus === 'all' ? null : byId[state.virus];
    var hs;
    if (v) {
      currentColors = v.regions;
      hs = v.hotspots;
    } else {
      currentColors = aggregateColors();
      hs = aggregateHotspots();
    }
    map.setData({ colors: currentColors, selected: state.country });
    sim.setScene(hs);
  }

  /* ---------- map overlays: tooltip + country card ---------- */

  function onHover(id, x, y) {
    var tip = $('mapTooltip');
    if (!id) { tip.hidden = true; return; }
    var st = currentColors[id] || 'none';
    var sub = state.virus === 'all' ? t('overviewSub') : tx(byId[state.virus].name);
    tip.innerHTML =
      '<div class="tt-name">' + esc(countryName(id)) + '</div>' +
      '<div class="tt-row"><i class="st-dot st-' + st + '"></i><span>' + esc(t('status')[st]) + '</span></div>' +
      '<div class="tt-sub">' + esc(sub) + '</div>';
    tip.hidden = false;
    var sz = map.size();
    var tw = tip.offsetWidth, th = tip.offsetHeight;
    var left = x + 16, top = y + 16;
    if (left + tw > sz.w - 8) left = x - tw - 14;
    if (left < 8) left = 8;
    if (top + th > sz.h - 8) top = y - th - 14;
    if (top < 8) top = 8;
    tip.style.left = left + 'px';
    tip.style.top = top + 'px';
  }

  function onCountryClick(id) {
    if (!id) {
      if (state.country) {
        state.country = null;
        map.setSelected(null);
        renderCountryCard();
      }
      return;
    }
    state.country = id;
    map.setSelected(id);
    renderCountryCard();
  }

  function renderCountryCard() {
    var card = $('countryCard');
    if (!state.country) { card.hidden = true; return; }
    var iso = state.country;
    var stL = t('status');
    var curSt = currentColors[iso] || 'none';
    var v = state.virus === 'all' ? null : byId[state.virus];

    var h = '<div class="cc-head">';
    h += '<div class="cc-title"><h3 class="cc-name">' + esc(countryName(iso)) + '</h3>' +
      '<span class="st-pill st-pill-' + curSt + '"><i class="st-dot st-' + curSt + '"></i>' + esc(stL[curSt]) + '</span></div>';
    h += '<button type="button" class="cc-close" data-cc-close aria-label="' + esc(t('close')) + '">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    h += '</div>';
    h += '<div class="cc-sub">' + esc(v ? tx(v.name) : t('overviewSub')) + '</div>';

    var hits = [];
    VIRUSES.forEach(function (vv) {
      var st = vv.regions[iso];
      if (st) hits.push({ v: vv, st: st });
    });
    hits.sort(function (a, b) {
      return STATUS_RANK[a.st] - STATUS_RANK[b.st] || SEV_RANK[a.v.severity] - SEV_RANK[b.v.severity] || a.v._order - b.v._order;
    });

    if (hits.length) {
      h += '<div class="cc-listhead">' + esc(t('countryVirusesHere')) + ' <b dir="ltr">' + hits.length + '</b></div>';
      h += '<div class="cc-list">';
      hits.forEach(function (hit) {
        h += '<button type="button" class="cc-item' + (state.virus === hit.v.id ? ' is-current' : '') + '" data-virus="' + hit.v.id + '">' +
          '<i class="f-dot sev-' + hit.v.severity + '"></i>' +
          '<span class="cc-vname">' + esc(tx(hit.v.name)) + '</span>' +
          '<span class="cc-status st-text-' + hit.st + '"><i class="st-dot st-' + hit.st + '"></i>' + esc(stL[hit.st]) + '</span></button>';
      });
      h += '</div>';
    } else {
      h += '<p class="cc-empty">' + esc(t('countryNoData')) + '</p>';
    }
    card.innerHTML = h;
    card.hidden = false;
  }

  /* ---------- sidebar list, mobile strip, filter, legend ---------- */

  function filteredViruses() {
    var q = state.query.trim().toLowerCase();
    var out = VIRUSES.filter(function (v) {
      if (state.sev !== 'all' && String(v.severity) !== String(state.sev)) return false;
      if (!q) return true;
      var hay = [v.name.ar, v.name.fr, v.agent.ar, v.agent.fr, v.family.ar, v.family.fr, v.id].join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });
    out.sort(function (a, b) {
      var d = SEV_RANK[a.severity] - SEV_RANK[b.severity];
      return d !== 0 ? d : a._order - b._order;
    });
    return out;
  }

  function renderList() {
    var items = filteredViruses();
    var html = '<div class="list-head"><span>' + esc(fmt(t('listCount'), { n: items.length })) + '</span></div>';
    html += '<button type="button" class="v-item v-all' + (state.virus === 'all' ? ' is-active' : '') + '" data-virus="all">' +
      '<span class="v-dot v-dot-all"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7.5"/><path d="M4.5 12h15M12 4.5c3 3 3 12 0 15M12 4.5c-3 3-3 12 0 15"/></svg></span>' +
      '<span class="v-main"><span class="v-name">' + esc(t('overviewName')) + '</span><span class="v-sub">' + esc(t('overviewSub')) + '</span></span>' +
      '<span class="v-side"><span class="v-count" dir="ltr">' + VIRUSES.length + '</span></span></button>';
    if (!items.length) {
      html += '<p class="list-empty">' + esc(t('listEmpty')) + '</p>';
    }
    items.forEach(function (v) {
      html += '<button type="button" class="v-item' + (state.virus === v.id ? ' is-active' : '') + '" data-virus="' + v.id + '">' +
        '<span class="v-dot sev-' + v.severity + '"></span>' +
        '<span class="v-main"><span class="v-name">' + esc(tx(v.name)) + '</span><span class="v-sub">' + esc(tx(v.family)) + '</span></span>' +
        '<span class="v-side"><span class="v-sev sev-text-' + v.severity + '">' + esc(t('sev')[v.severity]) + '</span>' +
        '<span class="v-meta" dir="ltr">R0 ' + esc(r0Short(v)) + '</span></span></button>';
    });
    $('virusList').innerHTML = html;
  }

  function renderStrip() {
    var html = '<button type="button" class="strip-chip' + (state.virus === 'all' ? ' is-active' : '') + '" data-virus="all">' +
      '<i class="f-dot f-dot-all"></i>' + esc(t('overviewName')) + '</button>';
    VIRUSES.forEach(function (v) {
      html += '<button type="button" class="strip-chip' + (state.virus === v.id ? ' is-active' : '') + '" data-virus="' + v.id + '">' +
        '<i class="f-dot sev-' + v.severity + '"></i>' + esc(tx(v.name)) + '</button>';
    });
    $('virusStrip').innerHTML = html;
  }

  function renderFilter() {
    var html = '<button type="button" class="f-chip' + (state.sev === 'all' ? ' is-active' : '') + '" data-sev="all">' + esc(t('filterAll')) + '</button>';
    [4, 3, 2, 1].forEach(function (s) {
      html += '<button type="button" class="f-chip' + (String(state.sev) === String(s) ? ' is-active' : '') + '" data-sev="' + s + '">' +
        '<i class="f-dot sev-' + s + '"></i>' + esc(t('sev')[s]) + '</button>';
    });
    $('sevFilter').innerHTML = html;
  }

  function renderLegend() {
    var items = [['outbreak', 'legendOutbreak'], ['endemic', 'legendEndemic'], ['active', 'legendActive'], ['sporadic', 'legendSporadic'], ['none', 'legendNone']];
    var html = '<div class="lg-title">' + esc(t('legendTitle')) + '</div><div class="lg-items">';
    items.forEach(function (it) {
      html += '<span class="lg-item"><i class="lg-swatch st-' + it[0] + '"></i>' + esc(t(it[1])) + '</span>';
    });
    html += '</div><p class="lg-note">' + esc(t('legendNote')) + '</p>';
    $('mapLegend').innerHTML = html;
  }

  /* ---------- detail panel ---------- */

  function sevDots(sev) {
    var s = '';
    for (var i = 1; i <= 4; i++) s += '<i class="sd' + (i <= sev ? ' on' : '') + '"></i>';
    return '<span class="sev-dots" aria-hidden="true">' + s + '</span>';
  }

  function metricCard(kind, label, valueHtml, barHtml, note) {
    return '<div class="metric ' + kind + '">' +
      '<span class="m-label">' + esc(label) + '</span>' +
      valueHtml +
      (barHtml || '') +
      (note ? '<span class="m-note">' + esc(note) + '</span>' : '') +
      '</div>';
  }

  function barHtml(pct, cls) {
    pct = Math.max(0, Math.min(100, pct));
    return '<span class="m-bar" aria-hidden="true"><i class="' + cls + '" style="width:' + pct.toFixed(1) + '%"></i></span>';
  }

  function virusHTML(v) {
    var S = t('sev'), sym = t('sym'), tr = t('trans'), pv = t('prev'), cat = t('cat');
    var h = '';

    h += '<div class="d-head sev-edge-' + v.severity + '">';
    h += '<div class="d-title-row"><h2 class="d-title">' + esc(tx(v.name)) + '</h2>' +
      '<span class="sev-badge sev-' + v.severity + '">' + sevDots(v.severity) + '<span>' + esc(t('sevLabel')) + ': ' + esc(S[v.severity]) + '</span></span></div>';
    h += '<p class="d-agent">' + esc(tx(v.agent)) + '</p>';
    h += '<div class="d-tags"><span class="tag">' + esc(t('categoryLabel')) + ': ' + esc(cat[v.category] || v.category) + '</span>' +
      '<span class="tag">' + esc(t('familyLabel')) + ': ' + esc(tx(v.family)) + '</span></div>';
    h += '</div>';

    h += '<p class="d-summary">' + esc(tx(v.summary)) + '</p>';

    h += '<div class="metrics">';
    h += metricCard('m-sev', t('sevLabel'),
      '<span class="m-value sev-text-' + v.severity + '">' + esc(S[v.severity]) + '</span>',
      barHtml(v.severity / 4 * 100, 'sev-bg-' + v.severity), '');

    if (v.r0.na) {
      h += metricCard('m-r0', t('r0Label'),
        '<span class="m-value m-value-sm">' + esc(t('r0NaValue')) + '</span>',
        barHtml(0, 'r0-fill'), tx(v.r0.note));
    } else {
      var r0txt = v.r0.min === v.r0.max ? String(v.r0.min) : v.r0.min + '–' + v.r0.max;
      h += metricCard('m-r0', t('r0Label'),
        '<span class="m-value" dir="ltr">' + esc(r0txt) + '</span>',
        barHtml(v.r0.max / R0_SCALE * 100, 'r0-fill'), tx(v.r0.note));
    }

    var cfrTxt = (v.cfr.min === v.cfr.max ? v.cfr.min : v.cfr.min + '–' + v.cfr.max) + '%';
    h += metricCard('m-cfr', t('cfrLabel'),
      '<span class="m-value" dir="ltr">' + esc(cfrTxt) + '</span>',
      barHtml(Math.sqrt(Math.max(v.cfr.min, v.cfr.max) / 100) * 100, 'cfr-fill'), tx(v.cfr.note));

    h += metricCard('m-inc', t('incubationLabel'),
      '<span class="m-value m-value-sm">' + esc(tx(v.incubation)) + '</span>', '', '');
    h += '</div>';

    h += '<p class="d-note d-note-top">' + esc(t('dataNote')) + '</p>';

    h += '<div class="d-cols">';

    h += '<section class="d-section d-symptoms"><h3 class="sec-title">' + esc(t('sectionSymptoms')) + '</h3><div class="chips">';
    v.symptoms.forEach(function (k) { if (sym[k]) h += '<span class="s-chip">' + esc(sym[k]) + '</span>'; });
    h += '</div></section>';

    h += '<section class="d-section d-trans"><h3 class="sec-title">' + esc(t('sectionTransmission')) + '</h3><ul class="trans-list">';
    v.transmission.forEach(function (k) { if (tr[k]) h += '<li>' + esc(tr[k]) + '</li>'; });
    h += '</ul></section>';

    var prevKeys = v.prevention.filter(function (k) { return !!pv[k]; });
    h += '<section class="d-section d-prev"><h3 class="sec-title">' + esc(t('sectionPrevention')) + '</h3><ol class="prev-list">';
    prevKeys.forEach(function (k, i) {
      h += '<li><span class="pl-num" dir="ltr">' + (i + 1) + '</span><span>' + esc(pv[k]) + '</span></li>';
    });
    h += '</ol></section>';

    var groups = regionsByStatus(v);
    var regLabels = { outbreak: 'regionsOutbreak', endemic: 'regionsEndemic', active: 'regionsActive', sporadic: 'regionsSporadic' };
    var hidden = 0;
    h += '<section class="d-section d-regions"><h3 class="sec-title">' + esc(t('sectionRegions')) + '</h3>';
    STATUS_KEYS.forEach(function (st) {
      var codes = groups[st];
      if (!codes.length) return;
      hidden += Math.max(0, codes.length - REGION_LIMIT);
      var shown = state.regionsOpen ? codes : codes.slice(0, REGION_LIMIT);
      h += '<div class="reg-group"><div class="reg-head"><i class="st-dot st-' + st + '"></i><span>' + esc(t(regLabels[st])) + '</span>' +
        '<b class="reg-count" dir="ltr">' + codes.length + '</b></div><div class="reg-chips">';
      shown.forEach(function (c) {
        h += '<span class="r-chip st-border-' + st + '">' + esc(countryName(c)) + '</span>';
      });
      h += '</div></div>';
    });
    if (hidden > 0 || state.regionsOpen) {
      var moreLabel = state.regionsOpen ? t('regionsLess') : fmt(t('regionsMore'), { n: hidden });
      h += '<button type="button" class="regions-more" data-more="1">' + esc(moreLabel) + '</button>';
    }
    h += '</section>';

    h += '</div>';

    h += '<section class="d-section d-sources"><h3 class="sec-title">' + esc(t('sectionSources')) + '</h3><div class="sources-list">';
    v.sources.forEach(function (s) {
      var host = '';
      try { host = new URL(s.u).hostname.replace(/^www\./, ''); } catch (e) { host = ''; }
      h += '<a class="src-link" href="' + esc(s.u) + '" target="_blank" rel="noopener noreferrer">' +
        '<span>' + esc(tx(s.t)) + '</span><i dir="ltr">' + esc(host) + '</i>' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg></a>';
    });
    h += '</div>';
    var vnews = newsFor(v.id);
    if (vnews.length) {
      h += '<h4 class="src-sub">' + esc(t('virusNews')) + '</h4><ul class="news-list news-list-mini">';
      vnews.forEach(function (n) { h += newsItemHTML(n, true); });
      h += '</ul>';
    }
    h += '<p class="d-note">' + esc(t('reviewed')) + '</p></section>';

    return h;
  }

  function overviewHTML() {
    var colors = aggregateColors();
    var counts = { outbreak: 0, endemic: 0, active: 0, sporadic: 0 };
    for (var c in colors) {
      if (Object.prototype.hasOwnProperty.call(colors, c) && counts[colors[c]] !== undefined) counts[colors[c]]++;
    }
    var sevCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };
    VIRUSES.forEach(function (v) { sevCounts[v.severity]++; });
    var total = VIRUSES.length;
    var sep = state.lang === 'ar' ? '، ' : ', ';
    var loc = locTag();

    var h = '<div class="d-head ov-head"><div class="d-title-row"><h2 class="d-title">' + esc(t('overviewName')) + '</h2></div>' +
      '<p class="d-agent">' + esc(t('overviewSub')) + '</p></div>';
    h += '<p class="d-summary">' + esc(t('overviewSummary')) + '</p>';

    h += '<div class="ov-stats">';
    [['outbreak', 'statsOutbreakCountries'], ['endemic', 'statsEndemicCountries'], ['active', 'statsActiveCountries'], ['sporadic', 'statsSporadicCountries']].forEach(function (it) {
      h += '<div class="ov-stat st-card-' + it[0] + '"><span class="ov-top"><i class="st-dot st-' + it[0] + '"></i><b dir="ltr">' + counts[it[0]] + '</b></span>' +
        '<span class="ov-lbl">' + esc(t(it[1])) + '</span></div>';
    });
    h += '<div class="ov-stat st-card-tracked"><span class="ov-top"><i class="st-dot st-tracked"></i><b dir="ltr">' + total + '</b></span>' +
      '<span class="ov-lbl">' + esc(t('statsTracked')) + '</span></div>';
    h += '</div>';

    h += '<section class="d-section"><h3 class="sec-title">' + esc(t('sevDistTitle')) + '</h3><div class="sev-dist">';
    [4, 3, 2, 1].forEach(function (s) {
      var pct = total ? sevCounts[s] / total * 100 : 0;
      h += '<div class="sd-row"><span class="sd-label"><i class="f-dot sev-' + s + '"></i>' + esc(t('sev')[s]) + '</span>' +
        '<span class="sd-bar"><i class="sev-bg-' + s + '" style="width:' + pct.toFixed(1) + '%"></i></span>' +
        '<b class="sd-num" dir="ltr">' + sevCounts[s] + '</b></div>';
    });
    h += '</div></section>';

    var rows = VIRUSES.map(function (v) {
      var oc = [];
      for (var code in v.regions) {
        if (Object.prototype.hasOwnProperty.call(v.regions, code) && v.regions[code] === 'outbreak') oc.push(code);
      }
      return { v: v, oc: oc };
    }).filter(function (r) { return r.oc.length > 0; });
    rows.sort(function (a, b) {
      return b.oc.length - a.oc.length || SEV_RANK[a.v.severity] - SEV_RANK[b.v.severity] || a.v._order - b.v._order;
    });

    h += '<section class="d-section"><h3 class="sec-title">' + esc(t('topOutbreaksTitle')) + '</h3>' +
      '<p class="sec-hint">' + esc(t('topOutbreaksHint')) + '</p><div class="top-list">';
    rows.forEach(function (r) {
      var v = r.v;
      var names = r.oc.map(countryName).sort(function (a, b) { return a.localeCompare(b, loc); });
      var preview = names.slice(0, 5).join(sep) + (names.length > 5 ? ' …' : '');
      h += '<div class="top-item">' +
        '<div class="top-head"><button type="button" class="top-name" data-virus="' + v.id + '"><i class="f-dot sev-' + v.severity + '"></i><span>' + esc(tx(v.name)) + '</span></button>' +
        '<span class="top-chip">' + esc(fmt(t('outbreakCountChip'), { n: r.oc.length })) + '</span></div>' +
        '<div class="top-countries">' + esc(preview) + '</div></div>';
    });
    h += '</div>';
    h += '<p class="d-note">' + esc(t('overviewNote')) + '</p></section>';

    h += '<section class="d-section ov-news">';
    h += '<div class="news-head"><h3 class="sec-title">' + esc(t('newsTitle')) + '</h3>' +
      '<span class="news-sync' + (live ? ' is-on' : '') + '"><i class="sync-dot"></i>' + esc(syncLabel()) + '</span></div>';
    h += '<p class="sec-hint">' + esc(t('newsHint')) + '</p>';
    if (live && live.news.length) {
      h += '<ul class="news-list">';
      live.news.slice(0, NEWS_LIMIT).forEach(function (n) { h += newsItemHTML(n, false); });
      h += '</ul>';
    } else {
      h += '<p class="news-empty">' + esc(t('newsEmpty')) + '</p>';
    }
    h += '</section>';

    return h;
  }

  function renderDetail() {
    var el = $('detailPanel');
    if (state.virus === 'all' || !byId[state.virus]) {
      el.innerHTML = overviewHTML();
      return;
    }
    el.innerHTML = virusHTML(byId[state.virus]);
  }

  /* ---------- selection, hash, language ---------- */

  function parseHash() {
    var m = /[#&]v=([a-z0-9]+)/i.exec(location.hash || '');
    return m && byId[m[1]] ? m[1] : 'all';
  }

  function syncHash() {
    var h = state.virus === 'all' ? '' : '#v=' + state.virus;
    try { history.replaceState(null, '', location.pathname + location.search + h); } catch (e) { /* ignore */ }
  }

  function selectVirus(id, fromHash) {
    if (id !== 'all' && !byId[id]) id = 'all';
    var changed = state.virus !== id;
    state.virus = id;
    if (changed) state.regionsOpen = false;
    if (!fromHash) syncHash();
    applyMapData();
    renderList();
    renderStrip();
    renderDetail();
    renderCountryCard();
    if (changed) {
      var act = $('virusStrip').querySelector('.is-active');
      if (act && act.offsetParent !== null && act.scrollIntoView) {
        try { act.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } catch (e) { /* ignore */ }
      }
      var mq = window.matchMedia && window.matchMedia('(max-width: 1060px)');
      if (mq && mq.matches) {
        try { $('detailPanel').scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { /* ignore */ }
      }
    }
  }

  function applyLang(lang, persist) {
    state.lang = lang === 'fr' ? 'fr' : 'ar';
    var root = document.documentElement;
    root.lang = state.lang;
    root.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t('docTitle');
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', t('docDesc'));

    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = t(nodes[i].getAttribute('data-i18n'));
    nodes = document.querySelectorAll('[data-i18n-aria]');
    for (i = 0; i < nodes.length; i++) nodes[i].setAttribute('aria-label', t(nodes[i].getAttribute('data-i18n-aria')));
    nodes = document.querySelectorAll('[data-i18n-ph]');
    for (i = 0; i < nodes.length; i++) nodes[i].setAttribute('placeholder', t(nodes[i].getAttribute('data-i18n-ph')));
    nodes = document.querySelectorAll('.lang-opt');
    for (i = 0; i < nodes.length; i++) nodes[i].classList.toggle('is-active', nodes[i].getAttribute('data-lang') === state.lang);

    var wrap = $('mapWrap');
    if (wrap) wrap.setAttribute('aria-label', t('mapAria'));
    var side = document.querySelector('.sidebar');
    if (side) side.setAttribute('aria-label', t('virusListAria'));

    if (persist) {
      try { localStorage.setItem('vr_lang', state.lang); } catch (e) { /* ignore */ }
    }

    renderLegend();
    renderFilter();
    renderList();
    renderStrip();
    renderDetail();
    renderCountryCard();
    renderInfoModal();
    syncSimUI();
  }

  /* ---------- simulation bar ---------- */

  function syncSimUI() {
    var playBtn = $('simPlay');
    var playing = sim ? sim.isPlaying() : true;
    playBtn.classList.toggle('is-paused', !playing);
    playBtn.setAttribute('aria-label', t(playing ? 'simPause' : 'simPlay'));
    var sp = $('simSpeed');
    sp.textContent = '×' + simSpeedValue;
    sp.setAttribute('aria-label', t('simSpeed') + ' ×' + simSpeedValue);
  }

  function toggleSim() {
    sim.toggle();
    if (sim.isPlaying()) map.invalidate();
    syncSimUI();
  }

  function onStats(st) {
    $('simActiveN').textContent = st.active;
    $('simReachedN').textContent = st.reached;
  }

  /* ---------- daily data refresh: WHO Disease Outbreak News ---------- */

  function dayDate(s) {
    s = String(s || '');
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
      var p = s.split('-');
      return new Date(+p[0], +p[1] - 1, +p[2]);
    }
    var d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
  }

  function fmtDay(s, opts) {
    var d = dayDate(s);
    if (!d) return '';
    var loc = state.lang === 'ar' ? 'ar-u-nu-latn' : 'fr';
    var key = loc + JSON.stringify(opts);
    try {
      if (!dateFmtCache[key]) dateFmtCache[key] = new Intl.DateTimeFormat(loc, opts);
      return dateFmtCache[key].format(d);
    } catch (e) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  }

  function cleanText(s) {
    return String(s == null ? '' : s)
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&#39;|&rsquo;|&apos;|&#8217;/gi, '’')
      .replace(/&quot;|&#34;/gi, '"')
      .replace(/&ldquo;|&rdquo;/gi, '"')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function kwHit(text, kw) {
    if (/^[a-z0-9]{2,5}$/.test(kw)) {
      return new RegExp('(^|[^a-z0-9])' + kw + '([^a-z0-9]|$)').test(text);
    }
    return text.indexOf(kw) !== -1;
  }

  function matchViruses(title) {
    var s = String(title || '').toLowerCase();
    var out = [];
    for (var i = 0; i < NEWS_MATCH.length; i++) {
      var id = NEWS_MATCH[i][0];
      if (!byId[id] || out.indexOf(id) !== -1) continue;
      var kws = NEWS_MATCH[i][1];
      var negs = NEWS_MATCH[i][2] || [];
      var skip = false;
      for (var n = 0; n < negs.length; n++) {
        if (kwHit(s, negs[n])) { skip = true; break; }
      }
      if (skip) continue;
      for (var j = 0; j < kws.length; j++) {
        if (kwHit(s, kws[j])) { out.push(id); break; }
      }
    }
    return out;
  }

  function parseWho(list) {
    var out = [];
    (list || []).forEach(function (it) {
      if (!it || !it.Title) return;
      var title = cleanText(it.Title);
      if (!title) return;
      var path = String(it.ItemDefaultUrl || it.UrlName || '');
      var url = /^https?:/i.test(path) ? path : (path ? WHO_DON_ITEM + path.replace(/^\/+/, '') : WHO_DON_HOME);
      var day = String(it.PublicationDateAndTime || it.PublicationDate || '').slice(0, 10);
      out.push({ d: day, t: title, u: url, v: matchViruses(title) });
    });
    return out.slice(0, 14);
  }

  function loadLive() {
    try {
      var raw = localStorage.getItem(LS_LIVE);
      var d = raw ? JSON.parse(raw) : null;
      if (d && d.updatedAt && Array.isArray(d.news)) {
        var news = d.news.filter(function (n) {
          return n && typeof n.t === 'string' && typeof n.u === 'string' && /^https?:\/\//i.test(n.u);
        }).map(function (n) {
          return {
            d: String(n.d || ''),
            t: n.t,
            u: n.u,
            v: Array.isArray(n.v) ? n.v.filter(function (id) { return !!byId[id]; }) : []
          };
        });
        return { updatedAt: String(d.updatedAt), news: news };
      }
    } catch (e) { /* ignore */ }
    return null;
  }

  function saveLive(obj) {
    try { localStorage.setItem(LS_LIVE, JSON.stringify(obj)); } catch (e) { /* ignore */ }
  }

  function liveSameDay() {
    if (!live || !live.updatedAt) return false;
    var a = new Date(live.updatedAt), b = new Date();
    if (isNaN(a.getTime())) return false;
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  function fetchWho() {
    if (typeof window.fetch !== 'function') return Promise.reject(new Error('fetch unavailable'));
    var ctrl = window.AbortController ? new window.AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) { try { ctrl.abort(); } catch (e) { /* ignore */ } } }, 15000);
    var opts = { headers: { Accept: 'application/json' }, cache: 'no-store' };
    if (ctrl) opts.signal = ctrl.signal;
    return window.fetch(WHO_DON_API, opts).then(function (r) {
      clearTimeout(timer);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }, function (err) {
      clearTimeout(timer);
      throw err;
    }).then(function (d) {
      var news = parseWho(d && d.value);
      if (!news.length) throw new Error('empty');
      return news;
    });
  }

  function setRefreshing(on) {
    refreshing = on;
    var btn = $('refreshBtn');
    if (!btn) return;
    btn.classList.toggle('is-busy', on);
    btn.disabled = on;
    btn.setAttribute('aria-busy', on ? 'true' : 'false');
  }

  function syncLabel() {
    if (!live || !live.updatedAt) return t('notSynced');
    return fmt(t('lastSync'), { date: fmtDay(live.updatedAt, { day: 'numeric', month: 'long', year: 'numeric' }) });
  }

  function refreshLive(manual) {
    if (refreshing) return Promise.resolve(false);
    setRefreshing(true);
    return fetchWho().then(function (news) {
      live = { updatedAt: new Date().toISOString(), news: news };
      saveLive(live);
      setRefreshing(false);
      renderDetail();
      renderInfoModal();
      if (manual) toast(t('updateOk'));
      return true;
    }, function () {
      setRefreshing(false);
      if (manual) toast(t('updateFail'));
      return false;
    });
  }

  function autoRefreshIfNeeded() {
    if (liveSameDay() || navigator.onLine === false) return;
    setTimeout(function () {
      if (!liveSameDay() && !refreshing && navigator.onLine !== false) refreshLive(false);
    }, 1500);
  }

  function newsItemHTML(n, mini) {
    var h = '<li class="news-item">';
    h += '<div class="news-meta"><span class="news-date">' + esc(fmtDay(n.d, { day: 'numeric', month: 'short' })) + '</span>' +
      '<span class="news-src" dir="ltr">WHO · DON</span></div>';
    h += '<a class="news-title" href="' + esc(n.u) + '" target="_blank" rel="noopener noreferrer">' + esc(n.t) + '</a>';
    if (!mini && n.v && n.v.length) {
      h += '<div class="news-tags">';
      n.v.forEach(function (id) {
        var v = byId[id];
        if (!v) return;
        h += '<button type="button" class="news-virus" data-virus="' + v.id + '"><i class="f-dot sev-' + v.severity + '"></i>' + esc(tx(v.name)) + '</button>';
      });
      h += '</div>';
    }
    h += '</li>';
    return h;
  }

  function newsFor(virusId) {
    if (!live || !live.news) return [];
    return live.news.filter(function (n) { return n.v && n.v.indexOf(virusId) !== -1; }).slice(0, 3);
  }

  /* ---------- info modal, toast, share, install ---------- */

  function renderInfoModal() {
    var links = [
      { t: t('srcWhoDon'), u: 'https://www.who.int/emergencies/disease-outbreak-news' },
      { t: t('srcWhoFs'), u: 'https://www.who.int/news-room/fact-sheets' },
      { t: t('srcEcdc'), u: 'https://www.ecdc.europa.eu/en' },
      { t: t('srcPaho'), u: 'https://www.paho.org/en/topics/oropouche' },
      { t: t('srcEmro'), u: 'https://www.emro.who.int/health-topics/mers-cov/index.html' }
    ];
    var h = '<p>' + esc(t('aboutBody1')) + '</p><p>' + esc(t('aboutBody2')) + '</p><p>' + esc(t('aboutBody3')) + '</p>';
    h += '<h3 class="m-sub">' + esc(t('aboutSourcesTitle')) + '</h3><ul class="m-sources">';
    links.forEach(function (l) {
      var host = l.u.replace(/^https?:\/\//, '').split('/')[0].replace(/^www\./, '');
      h += '<li><a href="' + esc(l.u) + '" target="_blank" rel="noopener noreferrer"><span>' + esc(l.t) + '</span><i dir="ltr">' + esc(host) + '</i></a></li>';
    });
    h += '</ul><p class="m-meta">' + esc(t('aboutMeta')) + '</p>' +
      '<p class="m-meta m-meta-sync' + (live ? ' is-on' : '') + '"><i class="sync-dot"></i>' + esc(syncLabel()) + '</p>' +
      '<p class="m-meta">' + esc(t('rightsCredit')) + '</p>';
    $('infoBody').innerHTML = h;
  }

  function openModal() {
    modalReturnFocus = document.activeElement;
    $('infoModal').hidden = false;
    document.body.classList.add('modal-open');
    var c = $('infoModal').querySelector('.modal-close');
    if (c && c.focus) { try { c.focus(); } catch (e) { /* ignore */ } }
  }

  function closeModal() {
    var m = $('infoModal');
    if (m.hidden) return;
    m.hidden = true;
    document.body.classList.remove('modal-open');
    var rf = modalReturnFocus;
    modalReturnFocus = null;
    if (rf && rf.focus && document.contains(rf)) { try { rf.focus(); } catch (e) { /* ignore */ } }
  }

  function trapModalFocus(e) {
    var m = $('infoModal');
    var items = m.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
    if (!items.length) return;
    var first = items[0], last = items[items.length - 1];
    var active = document.activeElement;
    if (e.shiftKey) {
      if (active === first || !m.contains(active)) { e.preventDefault(); last.focus(); }
    } else if (active === last || !m.contains(active)) {
      e.preventDefault(); first.focus();
    }
  }

  function toast(msg) {
    var el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 3400);
  }

  function legacyCopy(str) {
    try {
      var ta = document.createElement('textarea');
      ta.value = str;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  function copyText(str) {
    return new Promise(function (resolve) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(str).then(function () { resolve(true); }, function () { resolve(legacyCopy(str)); });
      } else {
        resolve(legacyCopy(str));
      }
    });
  }

  function shareApp() {
    var v = state.virus === 'all' ? null : byId[state.virus];
    var text = fmt(t('shareText'), { name: v ? tx(v.name) : t('overviewName') });
    var url = location.href;
    if (navigator.share) {
      navigator.share({ title: t('appName'), text: text, url: url }).catch(function (err) {
        if (err && err.name === 'AbortError') return;
        copyText(text + '\n' + url).then(function (ok) { toast(ok ? t('shareCopied') : t('shareFailed')); });
      });
    } else {
      copyText(text + '\n' + url).then(function (ok) { toast(ok ? t('shareCopied') : t('shareFailed')); });
    }
  }

  function installApp() {
    var standalone = false;
    try {
      standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    } catch (e) { /* ignore */ }
    if (deferredPrompt) {
      var p = deferredPrompt;
      deferredPrompt = null;
      try {
        p.prompt();
        if (p.userChoice && p.userChoice.then) p.userChoice.then(function () { /* noop */ }, function () { /* noop */ });
      } catch (e) { toast(t('installToast')); }
    } else if (standalone) {
      toast(t('installedToast'));
    } else {
      toast(t('installToast'));
    }
  }

  /* ---------- service worker ---------- */

  function initSW() {
    if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
    navigator.serviceWorker.register('sw.js').then(function () {
      return navigator.serviceWorker.ready;
    }).then(function () {
      var shown = false;
      try { shown = sessionStorage.getItem('vr_sw_toast') === '1'; } catch (e) { /* ignore */ }
      if (shown) return;
      setTimeout(function () {
        try { sessionStorage.setItem('vr_sw_toast', '1'); } catch (e) { /* ignore */ }
        toast(t('offlineReady'));
      }, 1600);
    }).catch(function () { /* ignore */ });
  }

  /* ---------- event wiring ---------- */

  function wire() {
    $('langBtn').addEventListener('click', function () {
      applyLang(state.lang === 'ar' ? 'fr' : 'ar', true);
    });
    $('refreshBtn').addEventListener('click', function () { refreshLive(true); });
    $('shareBtn').addEventListener('click', shareApp);
    $('installBtn').addEventListener('click', installApp);
    $('infoBtn').addEventListener('click', openModal);
    $('infoModal').addEventListener('click', function (e) {
      if (closestEl(e, '[data-close-modal]')) closeModal();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Tab' && !$('infoModal').hidden) { trapModalFocus(e); return; }
      if (e.key === 'Escape') {
        if (!$('infoModal').hidden) { closeModal(); return; }
        if (state.country) { onCountryClick(null); return; }
      }
      if (e.code === 'Space' || e.key === ' ') {
        var tag = (e.target && e.target.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'A' || (e.target && e.target.isContentEditable)) return;
        if (!$('infoModal').hidden) return;
        e.preventDefault();
        toggleSim();
      }
    });

    function onVirusPick(e) {
      var el = closestEl(e, '[data-virus]');
      if (el) selectVirus(el.getAttribute('data-virus'));
    }
    $('virusList').addEventListener('click', onVirusPick);
    $('virusStrip').addEventListener('click', onVirusPick);

    $('detailPanel').addEventListener('click', function (e) {
      var el = closestEl(e, '[data-virus]');
      if (el) { selectVirus(el.getAttribute('data-virus')); return; }
      if (closestEl(e, '[data-more]')) {
        state.regionsOpen = !state.regionsOpen;
        renderDetail();
      }
    });

    $('countryCard').addEventListener('click', function (e) {
      if (closestEl(e, '[data-cc-close]')) { onCountryClick(null); return; }
      var el = closestEl(e, '[data-virus]');
      if (el) selectVirus(el.getAttribute('data-virus'));
    });

    $('sevFilter').addEventListener('click', function (e) {
      var chip = closestEl(e, '[data-sev]');
      if (!chip) return;
      state.sev = chip.getAttribute('data-sev');
      renderFilter();
      renderList();
    });

    $('searchInput').addEventListener('input', function (e) {
      state.query = e.target.value || '';
      renderList();
    });

    $('zoomIn').addEventListener('click', function () { map.zoomBy(1.4); });
    $('zoomOut').addEventListener('click', function () { map.zoomBy(1 / 1.4); });
    $('zoomReset').addEventListener('click', function () { map.resetView(); });

    $('simPlay').addEventListener('click', toggleSim);
    $('simSpeed').addEventListener('click', function () {
      simSpeedValue = sim.cycleSpeed();
      syncSimUI();
    });
    $('simReseed').addEventListener('click', function () { sim.reseed(); map.invalidate(); });

    window.addEventListener('hashchange', function () {
      var id = parseHash();
      if (id !== state.virus) selectVirus(id, true);
    });
  }

  /* ---------- init ---------- */

  function init() {
    var savedLang = 'ar';
    try { savedLang = localStorage.getItem('vr_lang') || 'ar'; } catch (e) { /* ignore */ }
    state.lang = savedLang === 'fr' ? 'fr' : 'ar';

    map = window.VirusMap.create($('mapCanvas'), { onHover: onHover, onCountryClick: onCountryClick });
    sim = window.VirusSim.create(map, { onStats: onStats });
    map.setOverlay(function (ctx, now, dt) { return sim.draw(ctx, now, dt); });

    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferredPrompt = e;
    });
    window.addEventListener('appinstalled', function () {
      deferredPrompt = null;
      toast(t('installedToast'));
    });
    window.addEventListener('online', function () {
      if (!liveSameDay() && !refreshing) refreshLive(false);
    });

    live = loadLive();
    wire();
    state.virus = parseHash();
    applyLang(state.lang, false);
    applyMapData();
    syncSimUI();
    initSW();
    autoRefreshIfNeeded();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
