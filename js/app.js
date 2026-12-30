/* ==========================================================================
   AirFryer — Logique applicative (Vanilla ES2019, zéro dépendance)
   Copyright (c) 2026 Arnaud B. — Licence GNU GPL-3.0
   ========================================================================== */
(function () {
  'use strict';

  // =========================================================================
  // CONSTANTES & DONNÉES PARTAGÉES
  // =========================================================================
  var STORAGE_FAVS = 'psaf_favs';
  var STORAGE_CUSTOM = 'psaf_custom';
  var STORAGE_CARE = 'psaf_care';
  var STORAGE_THEME = 'airfryer_theme';

  var RING_CIRC = 603.19;
  var HELPER_ORDER = ['juteux', 'vapeur', 'croustillant', 'gateau', 'malin', 'rechauffer'];

  var BUILTIN_PRESETS = Array.isArray(window.AIRFRYER_PRESETS) ? window.AIRFRYER_PRESETS : [];
  var COLLECTIONS = Array.isArray(window.AIRFRYER_COLLECTIONS)
    ? window.AIRFRYER_COLLECTIONS
    : ['Gâteaux', 'Recettes', 'Usages Malins', 'Réchauffage & Soin'];
  var MODES = Array.isArray(window.AIRFRYER_MODES)
    ? window.AIRFRYER_MODES
    : ['Steam + Airfry', 'Vapeur', 'Airfry'];
  var MODES_INFO = Array.isArray(window.AIRFRYER_MODES_INFO) ? window.AIRFRYER_MODES_INFO : [];
  var HELPER_MAP = window.AIRFRYER_HELPER_MAP && typeof window.AIRFRYER_HELPER_MAP === 'object'
    ? window.AIRFRYER_HELPER_MAP
    : {};
  var CARE_ITEMS = Array.isArray(window.AIRFRYER_CARE_ITEMS) ? window.AIRFRYER_CARE_ITEMS : [];
  var ILLUSTRATIONS = window.AirFryerIllustrations || null;

  // =========================================================================
  // UTILITAIRES SÉCURITÉ & TEXTE
  // =========================================================================
  function escapeHtml(value) {
    var str = value === null || value === undefined ? '' : String(value);
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeText(value) {
    if (ILLUSTRATIONS && typeof ILLUSTRATIONS.normalizeText === 'function') {
      return ILLUSTRATIONS.normalizeText(value);
    }
    var str = value === null || value === undefined ? '' : String(value);
    try {
      return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    } catch (e) {
      return str.toLowerCase();
    }
  }

  function safeStorageGet(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function safeStorageSet(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
  }

  function normalizePresetItem(raw, index) {
    if (!raw || typeof raw !== 'object') return null;
    var name = raw.name ? String(raw.name).trim() : '';
    if (!name) return null;

    var mode = raw.mode && MODES.indexOf(raw.mode) !== -1 ? raw.mode : 'Steam + Airfry';
    var tempNum = Number(raw.temp);
    var temp = isFinite(tempNum) && tempNum >= 35 && tempNum <= 220 ? Math.round(tempNum) : 180;
    var timeNum = Number(raw.time);
    var time = isFinite(timeNum) && timeNum >= 1 && timeNum <= 240 ? Math.round(timeNum) : 15;

    var water = raw.water && String(raw.water).trim()
      ? String(raw.water).trim()
      : (mode === 'Airfry' ? 'Sans eau' : '150 ml');

    var rawCats = [];
    if (Array.isArray(raw.category)) {
      rawCats = raw.category;
    } else if (typeof raw.category === 'string' && raw.category.trim()) {
      rawCats = [raw.category.trim()];
    }

    var cats = [];
    for (var i = 0; i < rawCats.length; i++) {
      var c = String(rawCats[i] || '').trim();
      if (c && cats.indexOf(c) === -1) {
        cats.push(c);
      }
    }
    if (cats.indexOf(mode) === -1) {
      cats.push(mode);
    }

    var id = raw.id && String(raw.id).trim() ? String(raw.id).trim() : ('custom-legacy-' + index);
    var emoji = raw.emoji && String(raw.emoji).trim() ? String(raw.emoji).trim() : '⭐';
    var tip = raw.tip && String(raw.tip).trim() ? String(raw.tip).trim() : 'Préréglage personnalisé.';
    var shake = raw.shake && String(raw.shake).trim() ? String(raw.shake).trim() : 'Vérifier à mi-cuisson';

    return {
      id: id,
      name: name,
      emoji: emoji,
      mode: mode,
      temp: temp,
      time: time,
      water: water,
      category: cats,
      tip: tip,
      shake: shake
    };
  }

  function loadInitialCustomPresets() {
    var stored = safeStorageGet(STORAGE_CUSTOM, []);
    if (!Array.isArray(stored)) return [];
    var result = [];
    for (var i = 0; i < stored.length; i++) {
      var normalized = normalizePresetItem(stored[i], i);
      if (normalized) result.push(normalized);
    }
    return result;
  }

  function loadInitialFavorites() {
    var stored = safeStorageGet(STORAGE_FAVS, []);
    if (!Array.isArray(stored)) return [];
    var result = [];
    for (var i = 0; i < stored.length; i++) {
      var id = String(stored[i] || '').trim();
      if (id && result.indexOf(id) === -1) result.push(id);
    }
    return result;
  }

  function loadInitialCare() {
    var stored = safeStorageGet(STORAGE_CARE, {});
    return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
  }

  // =========================================================================
  // ÉTAT APPLICATIF
  // =========================================================================
  var state = {
    activeView: 'recettes',
    filtersOpen: window.innerWidth >= 960,
    favorites: loadInitialFavorites(),
    customPresets: loadInitialCustomPresets(),
    care: loadInitialCare(),
    activeHelperKey: null,
    openDetailId: null,
    pendingDeleteId: null,
    editorWaterTouched: false,
    filter: {
      collection: null,
      modes: [],
      ketoOnly: false,
      favoritesOnly: false,
      maxTime: 'all',
      sortBy: 'name',
      searchQuery: ''
    }
  };

  var timer = {
    totalSec: 600,
    remainingSec: 600,
    isRunning: false,
    endTimestamp: 0,
    intervalId: null,
    halfAlertPlayed: false,
    label: 'Minuteur libre',
    subLabel: 'Prêt à démarrer',
    shake: 'Secouer ou retourner à mi-cuisson',
    wakeLockEnabled: true,
    wakeLockSentinel: null
  };

  var audioCtx = null;
  var audioUnlocked = false;
  var toastTimerId = null;

  // =========================================================================
  // RÉFÉRENCES DOM
  // =========================================================================
  var els = {
    brandHomeBtn: document.getElementById('brandHomeBtn'),
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    iconSun: document.getElementById('iconSun'),
    iconMoon: document.getElementById('iconMoon'),
    fullscreenBtn: document.getElementById('fullscreenBtn'),
    iconFsEnter: document.getElementById('iconFsEnter'),
    iconFsExit: document.getElementById('iconFsExit'),
    desktopTimerBadge: document.getElementById('desktopTimerBadge'),
    mobileTimerBadge: document.getElementById('mobileTimerBadge'),

    homeLayout: document.getElementById('homeLayout'),
    filterSidebar: document.getElementById('filterSidebar'),
    sidebarCollections: document.getElementById('sidebarCollections'),
    sidebarModes: document.getElementById('sidebarModes'),
    filterKeto: document.getElementById('filterKeto'),
    filterFavs: document.getElementById('filterFavs'),
    sbCountKeto: document.getElementById('sbCountKeto'),
    sbCountFavs: document.getElementById('sbCountFavs'),
    filterMaxTime: document.getElementById('filterMaxTime'),
    filterSort: document.getElementById('filterSort'),
    sidebarResetBtn: document.getElementById('sidebarResetBtn'),

    toggleFiltersBtn: document.getElementById('toggleFiltersBtn'),
    activeFilterBadge: document.getElementById('activeFilterBadge'),
    searchInput: document.getElementById('searchInput'),
    searchClearBtn: document.getElementById('searchClearBtn'),
    catalogCount: document.getElementById('catalogCount'),
    newPresetBtn: document.getElementById('newPresetBtn'),
    quickPills: document.getElementById('quickPills'),
    bakeryBanner: document.getElementById('bakeryBanner'),
    smartBanner: document.getElementById('smartBanner'),
    catalogGrid: document.getElementById('catalogGrid'),
    catalogEmpty: document.getElementById('catalogEmpty'),
    emptyResetBtn: document.getElementById('emptyResetBtn'),

    helperGrid: document.getElementById('helperGrid'),
    helperResult: document.getElementById('helperResult'),
    helperResultTitle: document.getElementById('helperResultTitle'),
    helperResultDesc: document.getElementById('helperResultDesc'),
    helperJumpBtn: document.getElementById('helperJumpBtn'),
    modesInfoGrid: document.getElementById('modesInfoGrid'),

    timerLabel: document.getElementById('timerLabel'),
    timerSubLabel: document.getElementById('timerSubLabel'),
    timerRing: document.getElementById('timerRing'),
    timerDisplay: document.getElementById('timerDisplay'),
    halfAlertBadge: document.getElementById('halfAlertBadge'),
    timerToggleBtn: document.getElementById('timerToggleBtn'),
    timerPlusBtn: document.getElementById('timerPlusBtn'),
    timerResetBtn: document.getElementById('timerResetBtn'),
    timerShakeText: document.getElementById('timerShakeText'),
    wakeLockToggle: document.getElementById('wakeLockToggle'),
    wakeLockStatus: document.getElementById('wakeLockStatus'),

    careProgressText: document.getElementById('careProgressText'),
    careProgressBar: document.getElementById('careProgressBar'),
    careChecklist: document.getElementById('careChecklist'),
    resetCareBtn: document.getElementById('resetCareBtn'),
    launchSteamCleanBtn: document.getElementById('launchSteamCleanBtn'),
    summaryFavCount: document.getElementById('summaryFavCount'),
    summaryCustomCount: document.getElementById('summaryCustomCount'),
    jumpFavoritesBtn: document.getElementById('jumpFavoritesBtn'),
    careNewPresetBtn: document.getElementById('careNewPresetBtn'),
    customSummaryList: document.getElementById('customSummaryList'),

    detailModalBackdrop: document.getElementById('detailModalBackdrop'),
    detailCloseBtn: document.getElementById('detailCloseBtn'),
    detailTopTitle: document.getElementById('detailTopTitle'),
    detailFavBtn: document.getElementById('detailFavBtn'),
    detailEditBtn: document.getElementById('detailEditBtn'),
    detailDeleteBtn: document.getElementById('detailDeleteBtn'),
    detailQuickTimerBtn: document.getElementById('detailQuickTimerBtn'),
    detailBody: document.getElementById('detailBody'),

    editorModalBackdrop: document.getElementById('editorModalBackdrop'),
    editorCloseBtn: document.getElementById('editorCloseBtn'),
    editorCancelBtn: document.getElementById('editorCancelBtn'),
    editorModalTitle: document.getElementById('editorModalTitle'),
    presetEditorForm: document.getElementById('presetEditorForm'),
    editPresetId: document.getElementById('editPresetId'),
    editName: document.getElementById('editName'),
    editMode: document.getElementById('editMode'),
    editCategory: document.getElementById('editCategory'),
    editKeto: document.getElementById('editKeto'),
    editTemp: document.getElementById('editTemp'),
    editTime: document.getElementById('editTime'),
    editWater: document.getElementById('editWater'),
    editTip: document.getElementById('editTip'),
    editShake: document.getElementById('editShake'),

    confirmModalBackdrop: document.getElementById('confirmModalBackdrop'),
    confirmMessage: document.getElementById('confirmMessage'),
    confirmCancelBtn: document.getElementById('confirmCancelBtn'),
    confirmAcceptBtn: document.getElementById('confirmAcceptBtn'),

    appToast: document.getElementById('appToast')
  };

  // =========================================================================
  // TOAST
  // =========================================================================
  function showToast(message) {
    if (!els.appToast) return;
    els.appToast.textContent = message;
    els.appToast.classList.add('show');
    if (toastTimerId) clearTimeout(toastTimerId);
    toastTimerId = setTimeout(function () {
      els.appToast.classList.remove('show');
    }, 2600);
  }

  // =========================================================================
  // THÈME VERRIÈRE BOTANIQUE (CLAIR / SOMBRE)
  // =========================================================================
  function getActiveTheme() {
    var explicit = document.documentElement.getAttribute('data-theme');
    if (explicit === 'light' || explicit === 'dark') return explicit;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  function setSvgHidden(el, isHidden) {
    if (!el) return;
    if (isHidden) {
      el.setAttribute('hidden', '');
      el.style.display = 'none';
    } else {
      el.removeAttribute('hidden');
      el.style.display = '';
    }
  }

  function updateThemeUI() {
    var isDark = getActiveTheme() === 'dark';
    setSvgHidden(els.iconSun, !isDark);
    setSvgHidden(els.iconMoon, isDark);
    if (els.themeToggleBtn) {
      var lbl = isDark ? 'Passer en mode clair' : 'Passer en mode sombre';
      els.themeToggleBtn.setAttribute('aria-label', lbl);
      els.themeToggleBtn.setAttribute('title', lbl);
    }
  }

  function initTheme() {
    if (els.themeToggleBtn) {
      els.themeToggleBtn.addEventListener('click', function () {
        var next = getActiveTheme() === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        try {
          localStorage.setItem(STORAGE_THEME, next);
        } catch (e) {}
        updateThemeUI();
      });
    }

    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onChange = function () {
        try {
          if (!localStorage.getItem(STORAGE_THEME)) {
            updateThemeUI();
          }
        } catch (e) {
          updateThemeUI();
        }
      };
      if (typeof mq.addEventListener === 'function') {
        mq.addEventListener('change', onChange);
      } else if (typeof mq.addListener === 'function') {
        mq.addListener(onChange);
      }
    }
    updateThemeUI();
  }

  // =========================================================================
  // PLEIN ÉCRAN (masqué en mode standalone iOS ou si API indisponible)
  // =========================================================================
  function isFullscreenSupported() {
    var docEl = document.documentElement;
    var hasApi = !!(docEl && (docEl.requestFullscreen || docEl.webkitRequestFullscreen));
    if (!hasApi) return false;
    var isStandalone = window.navigator.standalone === true ||
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
    var ua = navigator.userAgent || '';
    var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (isIOS && isStandalone) return false;
    if (window.navigator.standalone === true) return false;
    return true;
  }

  function isFullscreenActive() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }

  function updateFullscreenUI() {
    if (!els.fullscreenBtn) return;
    var active = isFullscreenActive();
    setSvgHidden(els.iconFsEnter, active);
    setSvgHidden(els.iconFsExit, !active);
    var label = active ? 'Quitter le plein écran' : 'Plein écran';
    els.fullscreenBtn.setAttribute('aria-label', label);
    els.fullscreenBtn.setAttribute('title', label);
  }

  function initFullscreen() {
    if (!els.fullscreenBtn) return;
    if (!isFullscreenSupported()) {
      els.fullscreenBtn.hidden = true;
      return;
    }
    els.fullscreenBtn.addEventListener('click', function () {
      try {
        if (isFullscreenActive()) {
          if (document.exitFullscreen) {
            document.exitFullscreen();
          } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
          }
        } else {
          var docEl = document.documentElement;
          if (docEl.requestFullscreen) {
            docEl.requestFullscreen();
          } else if (docEl.webkitRequestFullscreen) {
            docEl.webkitRequestFullscreen();
          }
        }
      } catch (e) {}
    });
    document.addEventListener('fullscreenchange', updateFullscreenUI);
    document.addEventListener('webkitfullscreenchange', updateFullscreenUI);
    updateFullscreenUI();
  }

  // =========================================================================
  // ACCÈS AUX DONNÉES & HELPERS RECETTES
  // =========================================================================
  function getAllItems() {
    return BUILTIN_PRESETS.concat(state.customPresets);
  }

  function findItemById(id) {
    var items = getAllItems();
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) return items[i];
    }
    return null;
  }

  function isCustomItem(id) {
    for (var i = 0; i < state.customPresets.length; i++) {
      if (state.customPresets[i].id === id) return true;
    }
    return false;
  }

  function isFavorite(id) {
    return state.favorites.indexOf(id) !== -1;
  }

  function hasCategory(item, catName) {
    if (!item || !Array.isArray(item.category)) return false;
    return item.category.indexOf(catName) !== -1;
  }

  function isKetoItem(item) {
    return hasCategory(item, 'Low-Carb / Keto');
  }

  function getPrimaryCollection(item) {
    if (!item || !Array.isArray(item.category)) return null;
    for (var i = 0; i < COLLECTIONS.length; i++) {
      if (item.category.indexOf(COLLECTIONS[i]) !== -1) {
        return COLLECTIONS[i];
      }
    }
    return null;
  }

  function getModeBadgeClass(mode) {
    if (mode === 'Vapeur') return 'tk-mode-varoma';
    if (mode === 'Airfry') return 'tk-mode-amber';
    return 'tk-mode-accent';
  }

  function getModeSoftBadgeClass(mode) {
    if (mode === 'Vapeur') return 'tk-badge-varoma';
    if (mode === 'Airfry') return 'tk-badge-amber';
    return 'tk-badge-accent';
  }

  function getStarIconSvg(filled) {
    if (filled) {
      return '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
    }
    return '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
  }

  function getIllustrationData(item) {
    if (ILLUSTRATIONS && typeof ILLUSTRATIONS.getForItem === 'function') {
      return ILLUSTRATIONS.getForItem(item);
    }
    return {
      key: 'plat',
      background: 'linear-gradient(145deg, #1A334D 0%, #223B52 56%, #0E1722 100%)',
      svg: ''
    };
  }

  function toggleFavorite(id) {
    var idx = state.favorites.indexOf(id);
    if (idx === -1) {
      state.favorites.push(id);
      showToast('Ajouté aux favoris');
    } else {
      state.favorites.splice(idx, 1);
      showToast('Retiré des favoris');
    }
    safeStorageSet(STORAGE_FAVS, state.favorites);
    renderCatalog();
    renderEntretienSummary();
    if (state.openDetailId === id) {
      updateDetailFavButton(id);
    }
  }

  // =========================================================================
  // NAVIGATION ENTRE LES 4 VUES
  // =========================================================================
  function switchView(viewName) {
    var valid = ['recettes', 'modes', 'minuteur', 'entretien'];
    if (valid.indexOf(viewName) === -1) return;
    state.activeView = viewName;

    for (var i = 0; i < valid.length; i++) {
      var v = valid[i];
      var sec = document.getElementById('view-' + v);
      if (sec) {
        sec.hidden = v !== viewName;
        sec.classList.toggle('active', v === viewName);
      }
    }

    var navBtns = document.querySelectorAll('[data-view]');
    for (var j = 0; j < navBtns.length; j++) {
      var btn = navBtns[j];
      var isActive = btn.getAttribute('data-view') === viewName;
      btn.classList.toggle('active', isActive);
      if (isActive) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    }

    if (viewName === 'entretien') {
      renderEntretien();
    }

    try {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      window.scrollTo(0, 0);
    }
  }

  function initNavigation() {
    var navBtns = document.querySelectorAll('[data-view]');
    for (var i = 0; i < navBtns.length; i++) {
      navBtns[i].addEventListener('click', function () {
        switchView(this.getAttribute('data-view'));
      });
    }

    if (els.brandHomeBtn) {
      els.brandHomeBtn.addEventListener('click', function () {
        switchView('recettes');
      });
    }
  }

  // =========================================================================
  // FILTRAGE, COMPTAGE & RENDU DU CATALOGUE (VUE 1)
  // =========================================================================
  function getActiveFilterCount() {
    var f = state.filter;
    var count = 0;
    if (f.collection !== null) count += 1;
    count += f.modes.length;
    if (f.ketoOnly) count += 1;
    if (f.favoritesOnly) count += 1;
    if (f.maxTime !== 'all') count += 1;
    return count;
  }

  function hasAnyFilterOrSearch() {
    return getActiveFilterCount() > 0 || state.filter.searchQuery.trim() !== '';
  }

  function resetAllFilters() {
    state.filter.collection = null;
    state.filter.modes = [];
    state.filter.ketoOnly = false;
    state.filter.favoritesOnly = false;
    state.filter.maxTime = 'all';
    state.filter.sortBy = 'name';
    state.filter.searchQuery = '';
    if (els.searchInput) els.searchInput.value = '';
    renderCatalog();
  }

  function toggleModeFilter(modeName) {
    var idx = state.filter.modes.indexOf(modeName);
    if (idx === -1) {
      state.filter.modes.push(modeName);
    } else {
      state.filter.modes.splice(idx, 1);
    }
    renderCatalog();
  }

  function computeCounts(allItems) {
    var counts = {
      total: allItems.length,
      byCollection: {},
      byMode: {},
      keto: 0,
      favorites: 0
    };
    var i;
    for (i = 0; i < COLLECTIONS.length; i++) {
      counts.byCollection[COLLECTIONS[i]] = 0;
    }
    for (i = 0; i < MODES.length; i++) {
      counts.byMode[MODES[i]] = 0;
    }
    for (i = 0; i < allItems.length; i++) {
      var item = allItems[i];
      for (var c = 0; c < COLLECTIONS.length; c++) {
        if (hasCategory(item, COLLECTIONS[c])) {
          counts.byCollection[COLLECTIONS[c]] += 1;
        }
      }
      if (counts.byMode.hasOwnProperty(item.mode)) {
        counts.byMode[item.mode] += 1;
      }
      if (isKetoItem(item)) counts.keto += 1;
      if (isFavorite(item.id)) counts.favorites += 1;
    }
    return counts;
  }

  function applyFiltersAndSort(allItems) {
    var f = state.filter;
    var q = normalizeText(f.searchQuery.trim());
    var maxMin = f.maxTime !== 'all' ? Number(f.maxTime) : null;
    var result = [];

    for (var i = 0; i < allItems.length; i++) {
      var item = allItems[i];

      if (f.collection !== null && !hasCategory(item, f.collection)) {
        continue;
      }
      if (f.modes.length > 0 && f.modes.indexOf(item.mode) === -1) {
        continue;
      }
      if (f.ketoOnly && !isKetoItem(item)) {
        continue;
      }
      if (f.favoritesOnly && !isFavorite(item.id)) {
        continue;
      }
      if (maxMin !== null && Number(item.time) > maxMin) {
        continue;
      }
      if (q) {
        var haystack = normalizeText(
          item.name + ' ' +
          item.mode + ' ' +
          (Array.isArray(item.category) ? item.category.join(' ') : '') + ' ' +
          (item.tip || '') + ' ' +
          (item.shake || '')
        );
        if (haystack.indexOf(q) === -1) {
          continue;
        }
      }

      result.push(item);
    }

    result.sort(function (a, b) {
      if (f.sortBy === 'time') {
        var dt = Number(a.time) - Number(b.time);
        if (dt !== 0) return dt;
      } else if (f.sortBy === 'temp') {
        var dp = Number(a.temp) - Number(b.temp);
        if (dp !== 0) return dp;
      }
      return a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' });
    });

    return result;
  }

  function renderSidebar(counts) {
    // 1. Collections (single-select)
    if (els.sidebarCollections) {
      var colHtml = '';
      var allActive = state.filter.collection === null ? ' active' : '';
      colHtml += '<button type="button" class="tk-cat-btn' + allActive + '" data-collection="">' +
        '<span>Toutes les recettes</span>' +
        '<span class="tk-cat-count">' + counts.total + '</span>' +
        '</button>';

      for (var i = 0; i < COLLECTIONS.length; i++) {
        var col = COLLECTIONS[i];
        var isActive = state.filter.collection === col ? ' active' : '';
        colHtml += '<button type="button" class="tk-cat-btn' + isActive + '" data-collection="' + escapeHtml(col) + '">' +
          '<span>' + escapeHtml(col) + '</span>' +
          '<span class="tk-cat-count">' + (counts.byCollection[col] || 0) + '</span>' +
          '</button>';
      }
      els.sidebarCollections.innerHTML = colHtml;

      var colBtns = els.sidebarCollections.querySelectorAll('.tk-cat-btn');
      for (var j = 0; j < colBtns.length; j++) {
        colBtns[j].addEventListener('click', function () {
          var val = this.getAttribute('data-collection');
          state.filter.collection = val ? val : null;
          renderCatalog();
        });
      }
    }

    // 2. Modes (multi-select switches)
    if (els.sidebarModes) {
      var modeHtml = '';
      for (var m = 0; m < MODES.length; m++) {
        var mode = MODES[m];
        var checked = state.filter.modes.indexOf(mode) !== -1 ? ' checked' : '';
        modeHtml += '<label class="tk-toggle-row">' +
          '<span class="tk-toggle-label">' + escapeHtml(mode) + ' <span class="tk-toggle-count tabular">' + (counts.byMode[mode] || 0) + '</span></span>' +
          '<span class="switch">' +
          '<input type="checkbox" class="sb-mode-check" data-mode="' + escapeHtml(mode) + '"' + checked + ' />' +
          '<span class="switch-slider"></span>' +
          '</span>' +
          '</label>';
      }
      els.sidebarModes.innerHTML = modeHtml;

      var modeChecks = els.sidebarModes.querySelectorAll('.sb-mode-check');
      for (var k = 0; k < modeChecks.length; k++) {
        modeChecks[k].addEventListener('change', function () {
          toggleModeFilter(this.getAttribute('data-mode'));
        });
      }
    }

    // 3. Quick switches + Selects
    if (els.filterKeto) els.filterKeto.checked = state.filter.ketoOnly;
    if (els.filterFavs) els.filterFavs.checked = state.filter.favoritesOnly;
    if (els.sbCountKeto) els.sbCountKeto.textContent = String(counts.keto);
    if (els.sbCountFavs) els.sbCountFavs.textContent = String(counts.favorites);
    if (els.filterMaxTime) els.filterMaxTime.value = state.filter.maxTime;
    if (els.filterSort) els.filterSort.value = state.filter.sortBy;
    if (els.sidebarResetBtn) els.sidebarResetBtn.hidden = !hasAnyFilterOrSearch();
  }

  function renderQuickPills(counts) {
    if (!els.quickPills) return;
    var f = state.filter;
    var pills = [
      {
        type: 'keto',
        label: 'Low-Carb / Keto',
        count: counts.keto,
        active: f.ketoOnly,
        cls: 'tk-pill tk-pill-keto'
      },
      {
        type: 'mode',
        value: 'Steam + Airfry',
        label: 'Steam + Airfry',
        count: counts.byMode['Steam + Airfry'] || 0,
        active: f.modes.indexOf('Steam + Airfry') !== -1,
        cls: 'tk-pill'
      },
      {
        type: 'mode',
        value: 'Vapeur',
        label: 'Vapeur',
        count: counts.byMode['Vapeur'] || 0,
        active: f.modes.indexOf('Vapeur') !== -1,
        cls: 'tk-pill tk-pill-varoma'
      },
      {
        type: 'mode',
        value: 'Airfry',
        label: 'Airfry',
        count: counts.byMode['Airfry'] || 0,
        active: f.modes.indexOf('Airfry') !== -1,
        cls: 'tk-pill tk-pill-amber'
      },
      {
        type: 'favs',
        label: 'Favoris',
        count: counts.favorites,
        active: f.favoritesOnly,
        cls: 'tk-pill'
      }
    ];

    var html = '';
    for (var i = 0; i < pills.length; i++) {
      var p = pills[i];
      html += '<button type="button" class="' + p.cls + (p.active ? ' active' : '') + '"' +
        ' data-pill-type="' + p.type + '"' +
        (p.value ? ' data-pill-value="' + escapeHtml(p.value) + '"' : '') +
        ' aria-pressed="' + (p.active ? 'true' : 'false') + '">' +
        '<span>' + escapeHtml(p.label) + '</span>' +
        '<span class="tk-pill-count">' + p.count + '</span>' +
        '</button>';
    }

    if (hasAnyFilterOrSearch()) {
      html += '<button type="button" class="tk-pill tk-pill-reset" data-pill-type="reset">✕ Réinitialiser</button>';
    }

    els.quickPills.innerHTML = html;

    var btns = els.quickPills.querySelectorAll('button');
    for (var j = 0; j < btns.length; j++) {
      btns[j].addEventListener('click', function () {
        var type = this.getAttribute('data-pill-type');
        if (type === 'keto') {
          state.filter.ketoOnly = !state.filter.ketoOnly;
          renderCatalog();
        } else if (type === 'favs') {
          state.filter.favoritesOnly = !state.filter.favoritesOnly;
          renderCatalog();
        } else if (type === 'mode') {
          toggleModeFilter(this.getAttribute('data-pill-value'));
        } else if (type === 'reset') {
          resetAllFilters();
        }
      });
    }
  }

  function renderCardHtml(item) {
    var illus = getIllustrationData(item);
    var fav = isFavorite(item.id);
    var custom = isCustomItem(item.id);
    var primaryCol = getPrimaryCollection(item);
    var modeCls = getModeBadgeClass(item.mode);

    var badgesHtml = '';
    if (isKetoItem(item)) {
      badgesHtml += '<span class="tk-badge tk-badge-keto">Keto</span>';
    }
    if (custom) {
      badgesHtml += '<span class="tk-badge tk-badge-accent">Perso</span>';
    }
    if (primaryCol) {
      badgesHtml += '<span class="tk-badge tk-badge-neutral">' + escapeHtml(primaryCol) + '</span>';
    }

    return '<article class="tk-recipe-card" data-id="' + escapeHtml(item.id) + '" tabindex="0" role="button" aria-label="Ouvrir ' + escapeHtml(item.name) + '">' +
      '<div class="tk-photo-banner" style="background:' + illus.background + '">' +
        '<span class="tk-banner-mode-badge ' + modeCls + '">' + escapeHtml(item.mode) + '</span>' +
        '<button type="button" class="tk-card-fav-btn' + (fav ? ' active' : '') + '" data-fav-id="' + escapeHtml(item.id) + '"' +
          ' aria-label="' + (fav ? 'Retirer des favoris' : 'Ajouter aux favoris') + '"' +
          ' title="' + (fav ? 'Retirer des favoris' : 'Ajouter aux favoris') + '">' +
          getStarIconSvg(fav) +
        '</button>' +
        illus.svg +
      '</div>' +
      '<div class="tk-card-body">' +
        '<h3 class="tk-card-title">' + escapeHtml(item.name) + '</h3>' +
        (badgesHtml ? '<div class="tk-card-badges">' + badgesHtml + '</div>' : '') +
        '<div class="tk-card-meta">' +
          '<span class="tk-meta-item" title="Température">' +
            '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/></svg>' +
            escapeHtml(item.temp) + ' °C' +
          '</span>' +
          '<span class="tk-meta-item" title="Durée">' +
            '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>' +
            escapeHtml(item.time) + ' min' +
          '</span>' +
          '<span class="tk-meta-item" title="Eau">' +
            '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>' +
            escapeHtml(item.water) +
          '</span>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function renderCatalog() {
    var allItems = getAllItems();
    var counts = computeCounts(allItems);
    var filtered = applyFiltersAndSort(allItems);
    var activeCount = getActiveFilterCount();

    // Sync sidebar layout
    if (els.homeLayout) {
      els.homeLayout.classList.toggle('filters-open', state.filtersOpen);
    }
    if (els.toggleFiltersBtn) {
      els.toggleFiltersBtn.setAttribute('aria-expanded', state.filtersOpen ? 'true' : 'false');
      els.toggleFiltersBtn.classList.toggle('has-active', activeCount > 0);
    }
    if (els.activeFilterBadge) {
      els.activeFilterBadge.hidden = activeCount === 0;
      els.activeFilterBadge.textContent = String(activeCount);
    }
    if (els.searchClearBtn) {
      els.searchClearBtn.hidden = !state.filter.searchQuery;
    }

    // Counter
    if (els.catalogCount) {
      var word = filtered.length > 1 ? 'recettes' : 'recette';
      els.catalogCount.innerHTML = '<strong>' + filtered.length + '</strong> / ' + allItems.length + ' ' + word;
    }

    // Contextual banners
    if (els.bakeryBanner) {
      els.bakeryBanner.hidden = state.filter.collection !== 'Gâteaux';
    }
    if (els.smartBanner) {
      els.smartBanner.hidden = state.filter.collection !== 'Usages Malins';
    }

    renderSidebar(counts);
    renderQuickPills(counts);

    // Grid
    if (els.catalogGrid && els.catalogEmpty) {
      if (filtered.length === 0) {
        els.catalogGrid.innerHTML = '';
        els.catalogGrid.hidden = true;
        els.catalogEmpty.hidden = false;
      } else {
        els.catalogGrid.hidden = false;
        els.catalogEmpty.hidden = true;
        var html = '';
        for (var i = 0; i < filtered.length; i++) {
          html += renderCardHtml(filtered[i]);
        }
        els.catalogGrid.innerHTML = html;

        var cards = els.catalogGrid.querySelectorAll('.tk-recipe-card');
        for (var c = 0; c < cards.length; c++) {
          cards[c].addEventListener('click', function () {
            openDetailModal(this.getAttribute('data-id'));
          });
          cards[c].addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openDetailModal(this.getAttribute('data-id'));
            }
          });
        }

        var favBtns = els.catalogGrid.querySelectorAll('.tk-card-fav-btn');
        for (var f = 0; f < favBtns.length; f++) {
          favBtns[f].addEventListener('click', function (e) {
            e.stopPropagation();
            toggleFavorite(this.getAttribute('data-fav-id'));
          });
        }
      }
    }
  }

  function initCatalogControls() {
    if (els.toggleFiltersBtn) {
      els.toggleFiltersBtn.addEventListener('click', function () {
        state.filtersOpen = !state.filtersOpen;
        renderCatalog();
      });
    }

    if (els.searchInput) {
      els.searchInput.addEventListener('input', function () {
        state.filter.searchQuery = this.value;
        renderCatalog();
      });
    }

    if (els.searchClearBtn) {
      els.searchClearBtn.addEventListener('click', function () {
        state.filter.searchQuery = '';
        if (els.searchInput) {
          els.searchInput.value = '';
          els.searchInput.focus();
        }
        renderCatalog();
      });
    }

    if (els.filterKeto) {
      els.filterKeto.addEventListener('change', function () {
        state.filter.ketoOnly = this.checked;
        renderCatalog();
      });
    }

    if (els.filterFavs) {
      els.filterFavs.addEventListener('change', function () {
        state.filter.favoritesOnly = this.checked;
        renderCatalog();
      });
    }

    if (els.filterMaxTime) {
      els.filterMaxTime.addEventListener('change', function () {
        state.filter.maxTime = this.value;
        renderCatalog();
      });
    }

    if (els.filterSort) {
      els.filterSort.addEventListener('change', function () {
        state.filter.sortBy = this.value;
        renderCatalog();
      });
    }

    if (els.sidebarResetBtn) {
      els.sidebarResetBtn.addEventListener('click', resetAllFilters);
    }

    if (els.emptyResetBtn) {
      els.emptyResetBtn.addEventListener('click', resetAllFilters);
    }

    if (els.newPresetBtn) {
      els.newPresetBtn.addEventListener('click', function () {
        openEditorModal(null);
      });
    }
  }

  // =========================================================================
  // MODALE DÉTAIL D'UNE RECETTE
  // =========================================================================
  function syncBodyModalClass() {
    var anyOpen = (els.detailModalBackdrop && !els.detailModalBackdrop.hidden) ||
      (els.editorModalBackdrop && !els.editorModalBackdrop.hidden) ||
      (els.confirmModalBackdrop && !els.confirmModalBackdrop.hidden);
    document.body.classList.toggle('modal-open', anyOpen);
  }

  function updateDetailFavButton(id) {
    if (!els.detailFavBtn) return;
    var fav = isFavorite(id);
    els.detailFavBtn.innerHTML = getStarIconSvg(fav);
    els.detailFavBtn.style.color = fav ? 'var(--tk-amber)' : 'var(--tk-text-secondary)';
    var label = fav ? 'Retirer des favoris' : 'Ajouter aux favoris';
    els.detailFavBtn.setAttribute('aria-label', label);
    els.detailFavBtn.setAttribute('title', label);
  }

  function openDetailModal(id) {
    var item = findItemById(id);
    if (!item || !els.detailModalBackdrop || !els.detailBody) return;

    state.openDetailId = item.id;
    var custom = isCustomItem(item.id);
    var illus = getIllustrationData(item);

    if (els.detailTopTitle) els.detailTopTitle.textContent = item.name;
    updateDetailFavButton(item.id);
    if (els.detailEditBtn) els.detailEditBtn.hidden = !custom;
    if (els.detailDeleteBtn) els.detailDeleteBtn.hidden = !custom;

    var badgesHtml = '<span class="tk-badge ' + getModeSoftBadgeClass(item.mode) + '">' + escapeHtml(item.mode) + '</span>';
    if (isKetoItem(item)) {
      badgesHtml += '<span class="tk-badge tk-badge-keto">Low-Carb / Keto</span>';
    }
    if (custom) {
      badgesHtml += '<span class="tk-badge tk-badge-accent">Perso</span>';
    }
    if (Array.isArray(item.category)) {
      for (var i = 0; i < item.category.length; i++) {
        var cat = item.category[i];
        if (cat !== item.mode && cat !== 'Low-Carb / Keto') {
          badgesHtml += '<span class="tk-badge tk-badge-neutral">' + escapeHtml(cat) + '</span>';
        }
      }
    }

    els.detailBody.innerHTML =
      '<div class="tk-photo-banner tk-banner-detail" style="background:' + illus.background + '">' +
        '<span class="tk-banner-mode-badge ' + getModeBadgeClass(item.mode) + '">' + escapeHtml(item.mode) + '</span>' +
        illus.svg +
      '</div>' +
      '<div>' +
        '<h2 class="detail-title">' + escapeHtml(item.name) + '</h2>' +
        '<div class="tk-card-badges" style="margin-top:0.55rem">' + badgesHtml + '</div>' +
      '</div>' +
      '<div class="af-stat-grid">' +
        '<div class="af-stat-card">' +
          '<div class="af-stat-val">' + escapeHtml(item.temp) + ' °C</div>' +
          '<div class="af-stat-lbl">Température</div>' +
        '</div>' +
        '<div class="af-stat-card">' +
          '<div class="af-stat-val">' + escapeHtml(item.time) + ' min</div>' +
          '<div class="af-stat-lbl">Durée</div>' +
        '</div>' +
        '<div class="af-stat-card">' +
          '<div class="af-stat-val">' + escapeHtml(item.water) + '</div>' +
          '<div class="af-stat-lbl">Eau</div>' +
        '</div>' +
      '</div>' +
      '<div class="af-tip-box">' +
        '<div class="af-tip-head">Astuce pro</div>' +
        '<p>' + escapeHtml(item.tip || 'Surveillez la coloration en fin de cuisson.') + '</p>' +
      '</div>' +
      '<div class="af-shake-box">' +
        '<strong>Action mi-cuisson :</strong> ' + escapeHtml(item.shake || 'Inutile de retourner') +
      '</div>' +
      '<button type="button" id="detailLaunchTimerBtn" class="tk-btn-primary af-detail-cta">' +
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5"/><path d="M9 2h6"/><path d="M12 2v3"/></svg>' +
        '<span>Lancer dans le Minuteur</span>' +
      '</button>';

    var launchBtn = document.getElementById('detailLaunchTimerBtn');
    if (launchBtn) {
      launchBtn.addEventListener('click', function () {
        launchItemInTimer(item);
      });
    }

    els.detailModalBackdrop.hidden = false;
    syncBodyModalClass();
    if (els.detailCloseBtn) els.detailCloseBtn.focus();
  }

  function closeDetailModal() {
    if (!els.detailModalBackdrop) return;
    els.detailModalBackdrop.hidden = true;
    state.openDetailId = null;
    syncBodyModalClass();
  }

  function launchItemInTimer(item) {
    loadTimer(
      Number(item.time) || 10,
      item.name,
      item.mode + ' • ' + item.temp + ' °C',
      item.shake || 'Vérifier à mi-cuisson'
    );
    closeDetailModal();
    switchView('minuteur');
    showToast('Minuteur chargé : ' + item.time + ' min');
  }

  function initDetailModal() {
    if (els.detailCloseBtn) {
      els.detailCloseBtn.addEventListener('click', closeDetailModal);
    }
    if (els.detailModalBackdrop) {
      els.detailModalBackdrop.addEventListener('click', function (e) {
        if (e.target === els.detailModalBackdrop) closeDetailModal();
      });
    }
    if (els.detailFavBtn) {
      els.detailFavBtn.addEventListener('click', function () {
        if (state.openDetailId) toggleFavorite(state.openDetailId);
      });
    }
    if (els.detailQuickTimerBtn) {
      els.detailQuickTimerBtn.addEventListener('click', function () {
        var item = findItemById(state.openDetailId);
        if (item) launchItemInTimer(item);
      });
    }
    if (els.detailEditBtn) {
      els.detailEditBtn.addEventListener('click', function () {
        var item = findItemById(state.openDetailId);
        if (item && isCustomItem(item.id)) {
          openEditorModal(item);
        }
      });
    }
    if (els.detailDeleteBtn) {
      els.detailDeleteBtn.addEventListener('click', function () {
        var item = findItemById(state.openDetailId);
        if (item && isCustomItem(item.id)) {
          openConfirmDelete(item);
        }
      });
    }
  }

  // =========================================================================
  // MODALE CRÉATION / ÉDITION & CONFIRMATION SUPPRESSION
  // =========================================================================
  function openEditorModal(itemToEdit) {
    if (!els.editorModalBackdrop || !els.presetEditorForm) return;
    state.editorWaterTouched = !!itemToEdit;

    if (itemToEdit) {
      els.editorModalTitle.textContent = 'Modifier le préréglage';
      els.editPresetId.value = itemToEdit.id;
      els.editName.value = itemToEdit.name;
      els.editMode.value = itemToEdit.mode || 'Steam + Airfry';
      var primaryCol = getPrimaryCollection(itemToEdit);
      els.editCategory.value = primaryCol || itemToEdit.mode || 'Recettes';
      els.editKeto.checked = isKetoItem(itemToEdit);
      els.editTemp.value = String(itemToEdit.temp || 180);
      els.editTime.value = String(itemToEdit.time || 15);
      els.editWater.value = itemToEdit.water || '150 ml';
      els.editTip.value = itemToEdit.tip || '';
      els.editShake.value = itemToEdit.shake || '';
    } else {
      els.editorModalTitle.textContent = 'Nouveau préréglage';
      els.presetEditorForm.reset();
      els.editPresetId.value = '';
      els.editMode.value = 'Steam + Airfry';
      els.editCategory.value = 'Recettes';
      els.editKeto.checked = false;
      els.editTemp.value = '180';
      els.editTime.value = '15';
      els.editWater.value = '150 ml';
      els.editTip.value = '';
      els.editShake.value = '';
    }

    els.editorModalBackdrop.hidden = false;
    syncBodyModalClass();
    if (els.editName) els.editName.focus();
  }

  function closeEditorModal() {
    if (!els.editorModalBackdrop) return;
    els.editorModalBackdrop.hidden = true;
    syncBodyModalClass();
  }

  function openConfirmDelete(item) {
    if (!els.confirmModalBackdrop) return;
    state.pendingDeleteId = item.id;
    if (els.confirmMessage) {
      els.confirmMessage.textContent = 'Voulez-vous vraiment supprimer « ' + item.name + ' » ? Cette action est définitive.';
    }
    els.confirmModalBackdrop.hidden = false;
    syncBodyModalClass();
    if (els.confirmCancelBtn) els.confirmCancelBtn.focus();
  }

  function closeConfirmDelete() {
    if (!els.confirmModalBackdrop) return;
    els.confirmModalBackdrop.hidden = true;
    state.pendingDeleteId = null;
    syncBodyModalClass();
  }

  function deleteCustomPreset(id) {
    var nextCustom = [];
    for (var i = 0; i < state.customPresets.length; i++) {
      if (state.customPresets[i].id !== id) {
        nextCustom.push(state.customPresets[i]);
      }
    }
    state.customPresets = nextCustom;
    safeStorageSet(STORAGE_CUSTOM, state.customPresets);

    var favIdx = state.favorites.indexOf(id);
    if (favIdx !== -1) {
      state.favorites.splice(favIdx, 1);
      safeStorageSet(STORAGE_FAVS, state.favorites);
    }

    closeConfirmDelete();
    if (state.openDetailId === id) {
      closeDetailModal();
    }
    renderCatalog();
    renderEntretienSummary();
    showToast('Préréglage supprimé');
  }

  function initEditorAndConfirmModals() {
    if (els.editorCloseBtn) els.editorCloseBtn.addEventListener('click', closeEditorModal);
    if (els.editorCancelBtn) els.editorCancelBtn.addEventListener('click', closeEditorModal);
    if (els.editorModalBackdrop) {
      els.editorModalBackdrop.addEventListener('click', function (e) {
        if (e.target === els.editorModalBackdrop) closeEditorModal();
      });
    }

    if (els.editWater) {
      els.editWater.addEventListener('change', function () {
        state.editorWaterTouched = true;
      });
    }

    if (els.editMode) {
      els.editMode.addEventListener('change', function () {
        if (state.editorWaterTouched) return;
        if (this.value === 'Airfry') {
          els.editWater.value = 'Sans eau';
        } else if (this.value === 'Vapeur') {
          els.editWater.value = 'Réservoir 1/2';
        } else {
          els.editWater.value = '150 ml';
        }
      });
    }

    if (els.presetEditorForm) {
      els.presetEditorForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var name = els.editName.value.trim();
        if (!name) {
          els.editName.focus();
          return;
        }
        var mode = els.editMode.value;
        var mainCat = els.editCategory.value;
        var isKeto = els.editKeto.checked;
        var temp = Math.max(35, Math.min(200, Math.round(Number(els.editTemp.value) || 180)));
        var time = Math.max(1, Math.min(90, Math.round(Number(els.editTime.value) || 15)));
        var water = els.editWater.value || (mode === 'Airfry' ? 'Sans eau' : '150 ml');
        var tip = els.editTip.value.trim() || 'Préréglage personnalisé.';
        var shake = els.editShake.value.trim() || 'Vérifier à mi-cuisson';

        var cats = [];
        if (mainCat && cats.indexOf(mainCat) === -1) cats.push(mainCat);
        if (mode && cats.indexOf(mode) === -1) cats.push(mode);
        if (isKeto && cats.indexOf('Low-Carb / Keto') === -1) cats.push('Low-Carb / Keto');

        var existingId = els.editPresetId.value;
        var savedItem;
        if (existingId) {
          savedItem = {
            id: existingId,
            name: name,
            emoji: '⭐',
            mode: mode,
            temp: temp,
            time: time,
            water: water,
            category: cats,
            tip: tip,
            shake: shake
          };
          for (var i = 0; i < state.customPresets.length; i++) {
            if (state.customPresets[i].id === existingId) {
              state.customPresets[i] = savedItem;
              break;
            }
          }
          showToast('Préréglage mis à jour');
        } else {
          savedItem = {
            id: 'custom-' + Date.now(),
            name: name,
            emoji: '⭐',
            mode: mode,
            temp: temp,
            time: time,
            water: water,
            category: cats,
            tip: tip,
            shake: shake
          };
          state.customPresets.push(savedItem);
          showToast('Préréglage ajouté');
        }

        safeStorageSet(STORAGE_CUSTOM, state.customPresets);
        closeEditorModal();
        renderCatalog();
        renderEntretienSummary();
        if (state.openDetailId === savedItem.id) {
          openDetailModal(savedItem.id);
        }
      });
    }

    if (els.confirmCancelBtn) els.confirmCancelBtn.addEventListener('click', closeConfirmDelete);
    if (els.confirmModalBackdrop) {
      els.confirmModalBackdrop.addEventListener('click', function (e) {
        if (e.target === els.confirmModalBackdrop) closeConfirmDelete();
      });
    }
    if (els.confirmAcceptBtn) {
      els.confirmAcceptBtn.addEventListener('click', function () {
        if (state.pendingDeleteId) {
          deleteCustomPreset(state.pendingDeleteId);
        }
      });
    }
  }

  // =========================================================================
  // VUE 2 : MODES (GUIDE INTERACTIF)
  // =========================================================================
  function selectHelper(key) {
    var info = HELPER_MAP[key];
    if (!info) return;
    state.activeHelperKey = key;

    var btns = els.helperGrid ? els.helperGrid.querySelectorAll('.af-helper-btn') : [];
    for (var i = 0; i < btns.length; i++) {
      var active = btns[i].getAttribute('data-helper') === key;
      btns[i].classList.toggle('active', active);
      btns[i].setAttribute('aria-pressed', active ? 'true' : 'false');
    }

    if (els.helperResult && els.helperResultTitle && els.helperResultDesc) {
      els.helperResultTitle.textContent = 'Recommandation : ' + info.title;
      els.helperResultDesc.textContent = info.desc;
      els.helperResult.hidden = false;
    }
  }

  function initModesView() {
    if (els.helperGrid) {
      var keys = [];
      for (var i = 0; i < HELPER_ORDER.length; i++) {
        if (HELPER_MAP[HELPER_ORDER[i]]) keys.push(HELPER_ORDER[i]);
      }
      var allKeys = Object.keys(HELPER_MAP);
      for (var k = 0; k < allKeys.length; k++) {
        if (keys.indexOf(allKeys[k]) === -1) keys.push(allKeys[k]);
      }

      var hHtml = '';
      for (var j = 0; j < keys.length; j++) {
        var key = keys[j];
        var item = HELPER_MAP[key];
        var accent = item.accent || 'accent';
        hHtml += '<button type="button" class="af-helper-btn af-helper-' + escapeHtml(accent) + '" data-helper="' + escapeHtml(key) + '" aria-pressed="false">' +
          '<span class="af-helper-dot" aria-hidden="true"></span>' +
          '<span>' + escapeHtml(item.label || item.title) + '</span>' +
          '</button>';
      }
      els.helperGrid.innerHTML = hHtml;

      var hBtns = els.helperGrid.querySelectorAll('.af-helper-btn');
      for (var b = 0; b < hBtns.length; b++) {
        hBtns[b].addEventListener('click', function () {
          selectHelper(this.getAttribute('data-helper'));
        });
      }
    }

    if (els.helperJumpBtn) {
      els.helperJumpBtn.addEventListener('click', function () {
        var info = state.activeHelperKey ? HELPER_MAP[state.activeHelperKey] : null;
        if (!info) return;
        state.filter.collection = null;
        state.filter.modes = [];
        state.filter.ketoOnly = false;
        state.filter.favoritesOnly = false;
        state.filter.maxTime = 'all';
        state.filter.searchQuery = '';
        if (els.searchInput) els.searchInput.value = '';

        if (info.filterType === 'mode' && info.filterValue) {
          state.filter.modes = [info.filterValue];
        } else if (info.filterType === 'collection' && info.filterValue) {
          state.filter.collection = info.filterValue;
        }
        renderCatalog();
        switchView('recettes');
      });
    }

    if (els.modesInfoGrid) {
      var mHtml = '';
      for (var m = 0; m < MODES_INFO.length; m++) {
        var modeInfo = MODES_INFO[m];
        var acc = modeInfo.accent || 'accent';
        mHtml += '<article class="af-mode-card accent-' + escapeHtml(acc) + '">' +
          '<div class="af-mode-card-head">' +
            '<h3 class="af-mode-card-title">' + escapeHtml(modeInfo.title) + '</h3>' +
            '<span class="tk-badge tk-badge-' + escapeHtml(acc) + ' tabular">' + escapeHtml(modeInfo.badge) + '</span>' +
          '</div>' +
          '<p>' + escapeHtml(modeInfo.description) + '</p>' +
        '</article>';
      }
      els.modesInfoGrid.innerHTML = mHtml;
    }
  }

  // =========================================================================
  // VUE 3 : MINUTEUR + WEB AUDIO + WAKE LOCK
  // =========================================================================
  function unlockAudio() {
    if (audioUnlocked) {
      if (audioCtx && audioCtx.state === 'suspended') {
        try { audioCtx.resume(); } catch (e) {}
      }
      return;
    }
    try {
      var AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return;
      if (!audioCtx) {
        audioCtx = new AudioCtor();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      var buf = audioCtx.createBuffer(1, 1, 22050);
      var src = audioCtx.createBufferSource();
      src.buffer = buf;
      src.connect(audioCtx.destination);
      src.start(0);
      audioUnlocked = true;
    } catch (e) {}
  }

  function playChimeNotes(notes) {
    try {
      var AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return;
      if (!audioCtx) audioCtx = new AudioCtor();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      var startBase = audioCtx.currentTime + 0.02;
      for (var i = 0; i < notes.length; i++) {
        var note = notes[i];
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        var t0 = startBase + note.offset;
        var t1 = t0 + note.duration;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(note.freq, t0);

        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.2, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t1);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t0);
        osc.stop(t1 + 0.02);
      }
    } catch (e) {}
  }

  function playHalfwayChime() {
    playChimeNotes([
      { freq: 587.33, offset: 0, duration: 0.28 },
      { freq: 783.99, offset: 0.24, duration: 0.36 }
    ]);
  }

  function playFinishChime() {
    playChimeNotes([
      { freq: 659.25, offset: 0, duration: 0.26 },
      { freq: 783.99, offset: 0.22, duration: 0.26 },
      { freq: 1046.5, offset: 0.44, duration: 0.55 }
    ]);
  }

  function updateWakeLockStatusText(text) {
    if (els.wakeLockStatus) {
      els.wakeLockStatus.textContent = text;
    }
  }

  function requestWakeLock() {
    if (!timer.wakeLockEnabled) return;
    if (!navigator.wakeLock || typeof navigator.wakeLock.request !== 'function') {
      updateWakeLockStatusText('Non pris en charge sur ce navigateur');
      return;
    }
    if (timer.wakeLockSentinel) return;
    try {
      navigator.wakeLock.request('screen').then(function (sentinel) {
        timer.wakeLockSentinel = sentinel;
        updateWakeLockStatusText('Écran maintenu allumé');
        sentinel.addEventListener('release', function () {
          timer.wakeLockSentinel = null;
          if (!timer.isRunning) {
            updateWakeLockStatusText('Actif pendant le décompte');
          }
        });
      }).catch(function () {
        updateWakeLockStatusText('Actif pendant le décompte');
      });
    } catch (e) {}
  }

  function releaseWakeLock() {
    if (!timer.wakeLockSentinel) {
      if (navigator.wakeLock && typeof navigator.wakeLock.request === 'function') {
        updateWakeLockStatusText(timer.wakeLockEnabled ? 'Actif pendant le décompte' : 'Désactivé');
      }
      return;
    }
    try {
      var sentinel = timer.wakeLockSentinel;
      timer.wakeLockSentinel = null;
      sentinel.release().catch(function () {});
    } catch (e) {}
    updateWakeLockStatusText(timer.wakeLockEnabled ? 'Actif pendant le décompte' : 'Désactivé');
  }

  function formatMMSS(sec) {
    var safe = Math.max(0, Math.floor(sec));
    var m = Math.floor(safe / 60);
    var s = safe % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  function updateTimerUI() {
    var formatted = formatMMSS(timer.remainingSec);
    if (els.timerDisplay) els.timerDisplay.textContent = formatted;
    if (els.timerLabel) els.timerLabel.textContent = timer.label;
    if (els.timerSubLabel) els.timerSubLabel.textContent = timer.subLabel;
    if (els.timerShakeText) els.timerShakeText.textContent = timer.shake;

    var progress = timer.totalSec > 0 ? timer.remainingSec / timer.totalSec : 0;
    if (els.timerRing) {
      els.timerRing.style.strokeDashoffset = String(RING_CIRC * (1 - progress));
      els.timerRing.classList.toggle('is-done', timer.remainingSec === 0 && !timer.isRunning);
    }

    if (els.desktopTimerBadge) {
      els.desktopTimerBadge.hidden = !timer.isRunning;
      els.desktopTimerBadge.textContent = formatted;
    }
    if (els.mobileTimerBadge) {
      els.mobileTimerBadge.hidden = !timer.isRunning;
      els.mobileTimerBadge.textContent = formatted;
    }

    if (els.timerToggleBtn) {
      if (timer.isRunning) {
        els.timerToggleBtn.textContent = 'Pause';
      } else if (timer.remainingSec > 0 && timer.remainingSec < timer.totalSec) {
        els.timerToggleBtn.textContent = 'Reprendre';
      } else {
        els.timerToggleBtn.textContent = 'Démarrer';
      }
    }
  }

  function stopTimerInterval() {
    if (timer.intervalId) {
      clearInterval(timer.intervalId);
      timer.intervalId = null;
    }
  }

  function loadTimer(minutes, label, subLabel, shake) {
    stopTimerInterval();
    timer.isRunning = false;
    releaseWakeLock();

    var safeMin = Math.max(1, Number(minutes) || 10);
    timer.totalSec = Math.round(safeMin * 60);
    timer.remainingSec = timer.totalSec;
    timer.endTimestamp = 0;
    timer.halfAlertPlayed = false;
    timer.label = label || 'Minuteur libre';
    timer.subLabel = subLabel || 'Prêt à démarrer';
    timer.shake = shake || 'Secouer ou retourner à mi-cuisson';

    if (els.halfAlertBadge) {
      els.halfAlertBadge.hidden = true;
    }
    updateTimerUI();
  }

  function tickTimer() {
    if (!timer.isRunning) return;
    var nextRemaining = Math.max(0, Math.ceil((timer.endTimestamp - Date.now()) / 1000));
    if (nextRemaining === timer.remainingSec && nextRemaining > 0) {
      return;
    }
    timer.remainingSec = nextRemaining;

    if (!timer.halfAlertPlayed && timer.totalSec >= 120 && timer.remainingSec <= Math.floor(timer.totalSec / 2) && timer.remainingSec > 0) {
      timer.halfAlertPlayed = true;
      if (els.halfAlertBadge) {
        els.halfAlertBadge.textContent = 'Mi-cuisson : ' + timer.shake;
        els.halfAlertBadge.hidden = false;
      }
      playHalfwayChime();
      showToast('Mi-cuisson : ' + timer.shake);
    }

    if (timer.remainingSec <= 0) {
      timer.remainingSec = 0;
      timer.isRunning = false;
      stopTimerInterval();
      releaseWakeLock();
      timer.subLabel = 'Cuisson terminée !';
      playFinishChime();
      showToast('Cuisson terminée !');
    }

    updateTimerUI();
  }

  function toggleTimerRunning() {
    unlockAudio();

    if (timer.isRunning) {
      timer.remainingSec = Math.max(0, Math.ceil((timer.endTimestamp - Date.now()) / 1000));
      timer.isRunning = false;
      stopTimerInterval();
      releaseWakeLock();
      updateTimerUI();
      return;
    }

    if (timer.remainingSec <= 0) {
      timer.remainingSec = timer.totalSec;
      timer.halfAlertPlayed = false;
      if (els.halfAlertBadge) els.halfAlertBadge.hidden = true;
    }

    if (timer.subLabel === 'Cuisson terminée !') {
      timer.subLabel = 'En cours…';
    }

    timer.isRunning = true;
    timer.endTimestamp = Date.now() + timer.remainingSec * 1000;
    requestWakeLock();
    stopTimerInterval();
    timer.intervalId = setInterval(tickTimer, 250);
    updateTimerUI();
  }

  function initTimer() {
    var gestureEvents = ['pointerdown', 'touchstart', 'click', 'keydown'];
    var onFirstGesture = function () {
      unlockAudio();
      for (var i = 0; i < gestureEvents.length; i++) {
        document.removeEventListener(gestureEvents[i], onFirstGesture);
      }
    };
    for (var g = 0; g < gestureEvents.length; g++) {
      document.addEventListener(gestureEvents[g], onFirstGesture, { passive: true });
    }

    if (els.timerToggleBtn) {
      els.timerToggleBtn.addEventListener('click', toggleTimerRunning);
    }

    if (els.timerPlusBtn) {
      els.timerPlusBtn.addEventListener('click', function () {
        timer.totalSec += 60;
        timer.remainingSec += 60;
        if (timer.isRunning) {
          timer.endTimestamp += 60000;
        }
        updateTimerUI();
      });
    }

    if (els.timerResetBtn) {
      els.timerResetBtn.addEventListener('click', function () {
        var mins = Math.max(1, Math.round(timer.totalSec / 60));
        loadTimer(mins, timer.label, 'Prêt à démarrer', timer.shake);
      });
    }

    var quickMinBtns = document.querySelectorAll('.quick-min');
    for (var q = 0; q < quickMinBtns.length; q++) {
      quickMinBtns[q].addEventListener('click', function () {
        var mins = Number(this.getAttribute('data-preset-min')) || 10;
        loadTimer(mins, 'Minuteur libre', mins + ' min • Prêt à démarrer', 'Secouer ou retourner à mi-cuisson');
      });
    }

    if (els.wakeLockToggle) {
      var hasWakeLock = !!(navigator.wakeLock && typeof navigator.wakeLock.request === 'function');
      if (!hasWakeLock) {
        els.wakeLockToggle.checked = false;
        els.wakeLockToggle.disabled = true;
        timer.wakeLockEnabled = false;
        updateWakeLockStatusText('Non pris en charge sur ce navigateur');
      } else {
        timer.wakeLockEnabled = els.wakeLockToggle.checked;
        els.wakeLockToggle.addEventListener('change', function () {
          timer.wakeLockEnabled = this.checked;
          if (timer.wakeLockEnabled && timer.isRunning) {
            requestWakeLock();
          } else {
            releaseWakeLock();
          }
        });
      }
    }

    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') {
        if (timer.isRunning) {
          tickTimer();
          if (timer.isRunning && timer.wakeLockEnabled) {
            requestWakeLock();
          }
        }
      }
    });

    updateTimerUI();
  }

  // =========================================================================
  // VUE 4 : ENTRETIEN & RÉSUMÉ PERSONNEL
  // =========================================================================
  function renderCareChecklist() {
    if (!els.careChecklist) return;
    var doneCount = 0;
    var html = '';

    for (var i = 0; i < CARE_ITEMS.length; i++) {
      var item = CARE_ITEMS[i];
      var checked = !!state.care[item.id];
      if (checked) doneCount += 1;
      html += '<label class="af-care-item' + (checked ? ' checked' : '') + '">' +
        '<input type="checkbox" class="care-check" data-care-id="' + escapeHtml(item.id) + '"' + (checked ? ' checked' : '') + ' />' +
        '<span>' + escapeHtml(item.text) + '</span>' +
        '</label>';
    }

    els.careChecklist.innerHTML = html;

    var total = CARE_ITEMS.length;
    if (els.careProgressText) {
      els.careProgressText.textContent = doneCount + ' / ' + total + ' effectuées';
    }
    if (els.careProgressBar) {
      var pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
      els.careProgressBar.style.width = pct + '%';
    }

    var checks = els.careChecklist.querySelectorAll('.care-check');
    for (var j = 0; j < checks.length; j++) {
      checks[j].addEventListener('change', function () {
        state.care[this.getAttribute('data-care-id')] = this.checked;
        safeStorageSet(STORAGE_CARE, state.care);
        renderCareChecklist();
      });
    }
  }

  function renderEntretienSummary() {
    if (els.summaryFavCount) {
      els.summaryFavCount.textContent = String(state.favorites.length);
    }
    if (els.summaryCustomCount) {
      els.summaryCustomCount.textContent = String(state.customPresets.length);
    }

    if (els.customSummaryList) {
      if (state.customPresets.length === 0) {
        els.customSummaryList.innerHTML = '';
        return;
      }

      var html = '';
      for (var i = 0; i < state.customPresets.length; i++) {
        var cp = state.customPresets[i];
        html += '<div class="af-custom-row">' +
          '<button type="button" class="af-custom-row-open" data-open-id="' + escapeHtml(cp.id) + '">' +
            '<span class="af-custom-row-title">' + escapeHtml(cp.name) + '</span>' +
            '<span class="af-custom-row-meta tabular">' + escapeHtml(cp.mode) + ' • ' + escapeHtml(cp.temp) + ' °C • ' + escapeHtml(cp.time) + ' min</span>' +
          '</button>' +
          '<button type="button" class="tk-btn-ghost tk-btn-sm" data-edit-id="' + escapeHtml(cp.id) + '">Modifier</button>' +
        '</div>';
      }
      els.customSummaryList.innerHTML = html;

      var openBtns = els.customSummaryList.querySelectorAll('[data-open-id]');
      for (var o = 0; o < openBtns.length; o++) {
        openBtns[o].addEventListener('click', function () {
          openDetailModal(this.getAttribute('data-open-id'));
        });
      }

      var editBtns = els.customSummaryList.querySelectorAll('[data-edit-id]');
      for (var e = 0; e < editBtns.length; e++) {
        editBtns[e].addEventListener('click', function () {
          var item = findItemById(this.getAttribute('data-edit-id'));
          if (item) openEditorModal(item);
        });
      }
    }
  }

  function renderEntretien() {
    renderCareChecklist();
    renderEntretienSummary();
  }

  function initEntretienView() {
    if (els.resetCareBtn) {
      els.resetCareBtn.addEventListener('click', function () {
        state.care = {};
        safeStorageSet(STORAGE_CARE, state.care);
        renderCareChecklist();
        showToast('Checklist réinitialisée');
      });
    }

    if (els.launchSteamCleanBtn) {
      els.launchSteamCleanBtn.addEventListener('click', function () {
        loadTimer(15, 'Nettoyage vapeur cuve', 'Vapeur • 100 °C • Réservoir 1/2', 'Essuyer après refroidissement');
        switchView('minuteur');
        showToast('Programme nettoyage vapeur chargé');
      });
    }

    if (els.jumpFavoritesBtn) {
      els.jumpFavoritesBtn.addEventListener('click', function () {
        state.filter.collection = null;
        state.filter.modes = [];
        state.filter.ketoOnly = false;
        state.filter.favoritesOnly = true;
        state.filter.maxTime = 'all';
        state.filter.searchQuery = '';
        if (els.searchInput) els.searchInput.value = '';
        renderCatalog();
        switchView('recettes');
      });
    }

    if (els.careNewPresetBtn) {
      els.careNewPresetBtn.addEventListener('click', function () {
        openEditorModal(null);
      });
    }
  }

  // =========================================================================
  // RACCOURCIS CLAVIER & SMART TV
  // =========================================================================
  function initKeyboardShortcuts() {
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (els.confirmModalBackdrop && !els.confirmModalBackdrop.hidden) {
          e.preventDefault();
          closeConfirmDelete();
        } else if (els.editorModalBackdrop && !els.editorModalBackdrop.hidden) {
          e.preventDefault();
          closeEditorModal();
        } else if (els.detailModalBackdrop && !els.detailModalBackdrop.hidden) {
          e.preventDefault();
          closeDetailModal();
        }
        return;
      }

      if (e.key === 'MediaPlayPause' || e.code === 'MediaPlayPause') {
        e.preventDefault();
        toggleTimerRunning();
      }
    });
  }

  // =========================================================================
  // SERVICE WORKER (PWA HORS-LIGNE)
  // =========================================================================
  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('./sw.js').catch(function () {});
      });
    }
  }

  // =========================================================================
  // INITIALISATION
  // =========================================================================
  function init() {
    initTheme();
    initFullscreen();
    initNavigation();
    initCatalogControls();
    initDetailModal();
    initEditorAndConfirmModals();
    initModesView();
    initTimer();
    initEntretienView();
    initKeyboardShortcuts();
    registerServiceWorker();

    renderCatalog();
    renderEntretien();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
