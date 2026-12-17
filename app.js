// Static Zero-Backend Client for Daily Cozy Logic (EN + DE, Mobile-First, localStorage)

const STORAGE_KEY = 'daily_cozy_logic_state_v1';

const I18N = {
  en: {
    appTitle: 'Daily Cozy Logic',
    appSubtitle: '3-5 min zero-guessing mystery grid & evidence sketch',
    streakLabel: 'Streak',
    daysUnit: 'd',
    tabLogic: '1. Mystery Grid',
    tabNono: '2. Evidence Sketch',
    tabArchive: 'Bonus 100',
    backToDaily: 'Back to Today',
    stampO: 'Stamp: O (Match)',
    stampX: 'Stamp: X (Cross)',
    stampCycle: 'Tap: Cycle',
    autoCross: 'Auto-X',
    undo: 'Undo',
    reset: 'Reset',
    cluesHeading: 'Witness Clues (tap to cross off)',
    accuseSuspect: 'Suspect:',
    accuseTime: 'Time:',
    verifyCaseBtn: 'Check Case Solution',
    gridSolvedAuto: 'Case solved! Every witness clue is satisfied.',
    wrongAccusation: 'Not quite right yet - check the witness clues against your grid.',
    nonoFill: 'Tool: # Fill',
    nonoCross: 'Tool: X Empty',
    nonoSolved: 'Evidence sketch completed!',
    victoryTitle: 'Daily Case Closed!',
    victoryBody: 'Clean deduction - zero guessing required. Share your spoiler-free card or continue offline with full printable editions:',
    copyShareBtn: 'Copy Spoiler-Free Result',
    copiedMsg: 'Result copied to clipboard!',
    copyFallbackPrompt: 'Select and copy your spoiler-free result below:',
    morePuzzlesHeading: 'Want more cases right now?',
    archiveTitle: '100 Offline Bonus Cases (Travel & Flight Pack)',
    archiveLockedDesc: 'Unlock 100 extra verified mystery grids + nonograms directly in your browser (stored locally for offline play, no account needed).',
    archiveInputPlaceholder: 'DCL1-XXXX-XXXX-XXXX',
    archiveUnlockBtn: 'Unlock Key',
    archiveInvalidKey: 'License key format or checksum is not valid.',
    archiveUnlockedBadge: 'Archive Pack Unlocked (100/100 offline cases ready)',
    buyArchiveLink: 'Get an Archive Pack License Key ($9.99 via Payhip + Stripe)',
    footer: '100% static browser game by SilentStudioCo - progress saved in localStorage - no cookies or accounts.',
    contactLabel: 'Studio contact'
  },
  de: {
    appTitle: 'Taegliches Krimi-Logikraetsel',
    appSubtitle: '3-5 Min. Logikgitter & Beweisskizze ohne Raten',
    streakLabel: 'Serie',
    daysUnit: 'T',
    tabLogic: '1. Logikgitter',
    tabNono: '2. Beweisskizze',
    tabArchive: 'Bonus 100',
    backToDaily: 'Zum Tagesfall',
    stampO: 'Stempel: O (Treffer)',
    stampX: 'Stempel: X (Ausschluss)',
    stampCycle: 'Tippen: Wechsel',
    autoCross: 'Auto-X',
    undo: 'Zurueck',
    reset: 'Leeren',
    cluesHeading: 'Zeugenhinweise (zum Abhaken antippen)',
    accuseSuspect: 'Person:',
    accuseTime: 'Uhrzeit:',
    verifyCaseBtn: 'Loesung pruefen',
    gridSolvedAuto: 'Fall geloest! Alle Hinweise stimmen exakt ueberein.',
    wrongAccusation: 'Noch nicht ganz richtig - pruefen Sie die Hinweise im Gitter.',
    nonoFill: 'Werkzeug: # Fuellen',
    nonoCross: 'Werkzeug: X Leer',
    nonoSolved: 'Beweisskizze vollstaendig geloest!',
    victoryTitle: 'Tagesfall abgeschlossen!',
    victoryBody: 'Saubere Deduktion ohne Raten. Teilen Sie Ihr spoilerfreies Ergebnis oder spielen Sie auf Papier weiter:',
    copyShareBtn: 'Spoilerfreies Ergebnis kopieren',
    copiedMsg: 'Ergebnis in die Zwischenablage kopiert!',
    copyFallbackPrompt: 'Spoilerfreies Ergebnis unten markieren und kopieren:',
    morePuzzlesHeading: 'Lust auf weitere Faelle ohne Wartezeit?',
    archiveTitle: '100 Offline-Bonusfaelle (Reise-Paket)',
    archiveLockedDesc: 'Schalten Sie 100 zusaetzliche gepruefte Krimi-Logikgitter + Nonogramme direkt im Browser frei (lokal gespeichert, kein Konto noetig).',
    archiveInputPlaceholder: 'DCL1-XXXX-XXXX-XXXX',
    archiveUnlockBtn: 'Freischalten',
    archiveInvalidKey: 'Lizenzschluessel ist ungueltig.',
    archiveUnlockedBadge: 'Bonus-Archiv aktiv (100/100 Offline-Faelle verfuegbar)',
    buyArchiveLink: 'Lizenzschluessel fuer 100 Bonusfaelle holen ($9.99 via Payhip + Stripe)',
    footer: '100% statisches Browserspiel von SilentStudioCo - Fortschritt nur im localStorage - keine Konten oder Tracking.',
    contactLabel: 'Studiokontakt'
  }
};

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const SALT = 0x5A17C9E3;

function fnvMix(str, seed = SALT) {
  let h = seed >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function verifyLicenseKeyClient(raw) {
  const clean = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (clean.length !== 16 || !clean.startsWith('DCL1')) return false;
  const payload8 = clean.slice(4, 12);
  const check4 = clean.slice(12, 16);
  for (const ch of payload8 + check4) {
    if (!ALPHABET.includes(ch)) return false;
  }
  if (new Set(payload8.split('')).size < 3) return false;
  const h1 = fnvMix('DCL1:' + payload8 + ':A', SALT);
  const h2 = fnvMix('DCL1:' + payload8 + ':B', h1 ^ 0x9E3779B9);
  let expected = '';
  let acc = (h1 ^ (h2 << 7)) >>> 0;
  for (let i = 0; i < 4; i++) {
    expected += ALPHABET[acc % ALPHABET.length];
    acc = Math.floor(acc / ALPHABET.length) ^ ((h2 >>> (i * 5)) & 0xFF);
  }
  return check4 === expected;
}

function computeLineCluesClient(line) {
  const out = [];
  let run = 0;
  for (const v of line) {
    if (v === 1) run++;
    else if (run > 0) { out.push(run); run = 0; }
  }
  if (run > 0) out.push(run);
  return out.length ? out : [0];
}

function loadPersistentState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  const navLang = (navigator.language || 'en').toLowerCase().startsWith('de') ? 'de' : 'en';
  return {
    locale: navLang,
    autoCross: true,
    logicTool: 'cycle',
    nonoTool: 'fill',
    solvedDates: {},
    solvedBonus: {},
    archiveKey: '',
    progressByPuzzle: {}
  };
}

function savePersistentState(st) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
  } catch {}
}

export function computeStreak(solvedDates, referenceIsoDate) {
  const dates = Object.keys(solvedDates || {}).filter((d) => solvedDates[d]?.both || solvedDates[d]?.logic || solvedDates[d]?.nono).sort();
  if (dates.length === 0) return 0;
  if (referenceIsoDate) {
    const refMs = new Date(referenceIsoDate + 'T00:00:00Z').getTime();
    const lastMs = new Date(dates[dates.length - 1] + 'T00:00:00Z').getTime();
    const gapDays = Math.round((refMs - lastMs) / 86400000);
    if (gapDays > 1) return 0;
  }
  let streak = 1;
  for (let i = dates.length - 1; i > 0; i--) {
    const curr = new Date(dates[i] + 'T00:00:00Z').getTime();
    const prev = new Date(dates[i - 1] + 'T00:00:00Z').getTime();
    if (Math.round((curr - prev) / 86400000) === 1) streak++;
    else break;
  }
  return streak;
}

export function buildShareText(puz, prog, config = {}, locale = 'en') {
  const label = puz.date ? ('#' + puz.dayNumber + ' (' + puz.date + ')') : String(puz.id || '').toUpperCase();
  const isDe = locale === 'de';
  const title = isDe ? 'Taegliches Krimi-Logikraetsel' : 'Daily Cozy Logic';
  const logicBar = prog.logicSolved
    ? (isDe ? '[O][O][O] Logikgitter OK' : '[O][O][O] Logic Grid OK')
    : (isDe ? '[.][.][.] Logikgitter' : '[.][.][.] Logic Grid');
  const nonoBar = prog.nonoSolved
    ? (isDe ? '[#][#][#] Beweisskizze OK' : '[#][#][#] Sketch OK')
    : (isDe ? '[.][.][.] Beweisskizze' : '[.][.][.] Sketch');
  const fallbackUrl = typeof window !== 'undefined' && window.location ? window.location.href.split('?')[0] : 'https://silentstudioco.github.io/daily-cozy-logic/';
  const shareUrl = config.liveGameUrl || fallbackUrl;
  return title + ' ' + label + '\n' + logicBar + '\n' + nonoBar + '\n' + shareUrl;
}

async function copyTextSafe(text) {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
  }
  if (typeof document !== 'undefined') {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', 'readonly');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = Boolean(document.execCommand && document.execCommand('copy'));
      document.body.removeChild(ta);
      if (ok) return true;
    } catch {}
  }
  return false;
}

function cloneBoard(b) {
  return JSON.parse(JSON.stringify(b));
}

function createEmptyPuzzleProgress(n, nonoSize) {
  const mk = (sz) => Array.from({ length: sz }, () => Array(sz).fill(0));
  return {
    SL: mk(n),
    ST: mk(n),
    LT: mk(n),
    crossedClues: {},
    accuseSuspect: 0,
    accuseTime: 0,
    logicSolved: false,
    nonoGrid: mk(nonoSize),
    nonoSolved: false,
    undoLogic: [],
    undoNono: []
  };
}

async function bootApp() {
  const root = document.getElementById('app');
  const config = window.__DAILY_LOGIC_CONFIG__ || {};
  const state = loadPersistentState();
  let activeTab = 'logic';
  let feedbackMsg = '';
  let copyStatus = '';
  let manualShareText = '';

  const manifestResp = await fetch('./puzzles/schedule-manifest.json');
  const manifest = await manifestResp.json();

  const todayIso = new Date().toISOString().slice(0, 10);
  const activeDate = (todayIso >= manifest.startDate && todayIso <= manifest.endDate)
    ? todayIso
    : manifest.startDate;
  const monthShardResp = await fetch('./puzzles/month-' + activeDate.slice(0, 7) + '.json');
  const monthShard = await monthShardResp.json();
  const dailyEntry = monthShard.puzzles[activeDate] || Object.values(monthShard.puzzles)[0];

  let activePuzzle = dailyEntry;
  let archiveData = null;

  function ensureProgress(puz) {
    if (!state.progressByPuzzle[puz.id]) {
      state.progressByPuzzle[puz.id] = createEmptyPuzzleProgress(puz.logic.n, puz.nonogram.size);
    }
    return state.progressByPuzzle[puz.id];
  }

  function checkLogicAutoSolved(puz, prog) {
    const n = puz.logic.n;
    for (let s = 0; s < n; s++) {
      const chosenL = prog.SL[s].indexOf(1);
      const chosenT = prog.ST[s].indexOf(1);
      if (chosenL !== puz.logic.solution.permL[s] || chosenT !== puz.logic.solution.permT[s]) {
        return false;
      }
      if (prog.SL[s].filter((v) => v === 1).length !== 1) return false;
      if (prog.ST[s].filter((v) => v === 1).length !== 1) return false;
    }
    return true;
  }

  function checkNonoSolved(puz, prog) {
    const sz = puz.nonogram.size;
    for (let r = 0; r < sz; r++) {
      const rowLine = prog.nonoGrid[r].map((v) => (v === 1 ? 1 : 0));
      if (JSON.stringify(computeLineCluesClient(rowLine)) !== JSON.stringify(puz.nonogram.rowClues[r])) {
        return false;
      }
    }
    for (let c = 0; c < sz; c++) {
      const colLine = Array.from({ length: sz }, (_, r) => (prog.nonoGrid[r][c] === 1 ? 1 : 0));
      if (JSON.stringify(computeLineCluesClient(colLine)) !== JSON.stringify(puz.nonogram.colClues[c])) {
        return false;
      }
    }
    return true;
  }

  function markSolvedRecord(puz, kind) {
    if (puz.date) {
      if (!state.solvedDates[puz.date]) state.solvedDates[puz.date] = {};
      state.solvedDates[puz.date][kind] = true;
      if (state.solvedDates[puz.date].logic && state.solvedDates[puz.date].nono) {
        state.solvedDates[puz.date].both = true;
      }
    } else {
      if (!state.solvedBonus[puz.id]) state.solvedBonus[puz.id] = {};
      state.solvedBonus[puz.id][kind] = true;
    }
    savePersistentState(state);
  }

  function handleLogicCellTap(subgridName, r, c) {
    const prog = ensureProgress(activePuzzle);
    if (prog.logicSolved) return;
    prog.undoLogic.push(cloneBoard({ SL: prog.SL, ST: prog.ST, LT: prog.LT }));
    if (prog.undoLogic.length > 40) prog.undoLogic.shift();

    const grid = prog[subgridName];
    const cur = grid[r][c];
    let next = 0;
    if (state.logicTool === 'o') next = cur === 1 ? 0 : 1;
    else if (state.logicTool === 'x') next = cur === -1 ? 0 : -1;
    else next = cur === 0 ? -1 : cur === -1 ? 1 : 0;

    grid[r][c] = next;
    if (next === 1 && state.autoCross) {
      const n = activePuzzle.logic.n;
      for (let k = 0; k < n; k++) {
        if (k !== c && grid[r][k] === 0) grid[r][k] = -1;
        if (k !== r && grid[k][c] === 0) grid[k][c] = -1;
      }
    }
    if (checkLogicAutoSolved(activePuzzle, prog)) {
      prog.logicSolved = true;
      prog.accuseSuspect = activePuzzle.logic.solution.culpritSuspectIdx;
      prog.accuseTime = activePuzzle.logic.solution.culpritTimeIdx;
      feedbackMsg = I18N[state.locale].gridSolvedAuto;
      markSolvedRecord(activePuzzle, 'logic');
    }
    savePersistentState(state);
    render();
  }

  function handleNonoCellTap(r, c) {
    const prog = ensureProgress(activePuzzle);
    if (prog.nonoSolved) return;
    prog.undoNono.push(cloneBoard(prog.nonoGrid));
    if (prog.undoNono.length > 50) prog.undoNono.shift();

    const cur = prog.nonoGrid[r][c];
    if (state.nonoTool === 'fill') {
      prog.nonoGrid[r][c] = cur === 1 ? 0 : 1;
    } else {
      prog.nonoGrid[r][c] = cur === -1 ? 0 : -1;
    }
    if (checkNonoSolved(activePuzzle, prog)) {
      prog.nonoSolved = true;
      markSolvedRecord(activePuzzle, 'nono');
    }
    savePersistentState(state);
    render();
  }

  function renderVictoryCard(t, puz, prog) {
    if (!prog.logicSolved && !prog.nonoSolved) return '';
    const prods = config.conversionProducts || {};
    const logicPdf = state.locale === 'de' ? prods.logicGridPdfDe : prods.logicGridPdfEn;
    const nonoPdf = state.locale === 'de' ? prods.nonogramPdfDe : prods.nonogramPdfEn;
    const archiveProd = prods.archivePackBrowser;

    const ctas = [logicPdf, nonoPdf, archiveProd].filter(Boolean).map((item) => {
      const lbl = state.locale === 'de' ? item.labelDe : item.labelEn;
      return '<a class="cta-link" href="' + item.url + '" target="_blank" rel="noopener">' + lbl + ' -></a>';
    }).join('');

    return `
      <section class="victory-card" data-testid="victory-card">
        <h3>${t.victoryTitle}</h3>
        <p style="margin:0 0 10px;font-size:0.9rem;">${t.victoryBody}</p>
        <div class="tool-group">
          <button type="button" class="primary" id="btn-share">${t.copyShareBtn}</button>
          ${copyStatus ? `<span role="status" aria-live="polite">${copyStatus}</span>` : ''}
        </div>
        ${manualShareText ? `<textarea class="share-fallback" readonly rows="4" aria-label="Spoiler-free share text">${manualShareText}</textarea>` : ''}
        <div style="margin-top:14px;font-weight:700;font-size:0.9rem;">${t.morePuzzlesHeading}</div>
        <div class="cta-grid">${ctas}</div>
      </section>
    `;
  }

  function renderLogicTab(t, puz, prog) {
    const loc = puz.logic[state.locale] || puz.logic.en;
    const n = puz.logic.n;
    const suspects = puz.logic.suspects;
    const locations = loc.locations;
    const times = loc.times;

    let headerCells = '<th></th>';
    for (let l = 0; l < n; l++) {
      headerCells += `<th class="axis-top ${l === 0 ? 'block-sep-left' : ''}">${locations[l]}</th>`;
    }
    for (let tm = 0; tm < n; tm++) {
      headerCells += `<th class="axis-top ${tm === 0 ? 'block-sep-left' : ''}">${times[tm]}</th>`;
    }

    let rowsHtml = `<tr>${headerCells}</tr>`;
    for (let s = 0; s < n; s++) {
      let row = `<th class="axis-left">${suspects[s]}</th>`;
      for (let l = 0; l < n; l++) {
        const v = prog.SL[s][l];
        const cls = v === 1 ? 'mark-o' : v === -1 ? 'mark-x' : '';
        const sym = v === 1 ? 'O' : v === -1 ? 'X' : '';
        row += `<td class="${l === 0 ? 'block-sep-left' : ''}"><button type="button" class="cell-btn ${cls}" data-grid="SL" data-r="${s}" data-c="${l}">${sym}</button></td>`;
      }
      for (let tm = 0; tm < n; tm++) {
        const v = prog.ST[s][tm];
        const cls = v === 1 ? 'mark-o' : v === -1 ? 'mark-x' : '';
        const sym = v === 1 ? 'O' : v === -1 ? 'X' : '';
        row += `<td class="${tm === 0 ? 'block-sep-left' : ''}"><button type="button" class="cell-btn ${cls}" data-grid="ST" data-r="${s}" data-c="${tm}">${sym}</button></td>`;
      }
      rowsHtml += `<tr class="${s === 0 ? 'block-sep-top' : ''}">${row}</tr>`;
    }

    for (let tm = 0; tm < n; tm++) {
      let row = `<th class="axis-left">${times[tm]}</th>`;
      for (let l = 0; l < n; l++) {
        const v = prog.LT[l][tm];
        const cls = v === 1 ? 'mark-o' : v === -1 ? 'mark-x' : '';
        const sym = v === 1 ? 'O' : v === -1 ? 'X' : '';
        row += `<td class="${l === 0 ? 'block-sep-left' : ''}"><button type="button" class="cell-btn ${cls}" data-grid="LT" data-r="${l}" data-c="${tm}">${sym}</button></td>`;
      }
      for (let pad = 0; pad < n; pad++) {
        row += '<td class="void-cell"></td>';
      }
      rowsHtml += `<tr class="${tm === 0 ? 'block-sep-top' : ''}">${row}</tr>`;
    }

    const cluesHtml = loc.clues.map((cText, idx) => {
      const done = prog.crossedClues[idx] ? 'done' : '';
      return `<li class="${done}" data-clue-idx="${idx}"><span>${idx + 1}.</span><span>${cText}</span></li>`;
    }).join('');

    const suspectOpts = suspects.map((s, idx) => `<option value="${idx}" ${prog.accuseSuspect === idx ? 'selected' : ''}>${s}</option>`).join('');
    const timeOpts = times.map((tm, idx) => `<option value="${idx}" ${prog.accuseTime === idx ? 'selected' : ''}>${tm}</option>`).join('');

    return `
      <section class="card">
        <div class="case-meta">
          <span>${puz.date || puz.id.toUpperCase()}</span>
          <span>${loc.tier}</span>
        </div>
        <h2 class="case-title">${loc.title}</h2>
        <p class="case-brief">${loc.brief}</p>
        <p class="case-question">${loc.question}</p>

        <div class="toolbar">
          <div class="tool-group">
            <button type="button" id="tool-cycle" class="${state.logicTool === 'cycle' ? 'active' : ''}">${t.stampCycle}</button>
            <button type="button" id="tool-x" class="${state.logicTool === 'x' ? 'active' : ''}">${t.stampX}</button>
            <button type="button" id="tool-o" class="${state.logicTool === 'o' ? 'active' : ''}">${t.stampO}</button>
          </div>
          <div class="tool-group">
            <button type="button" id="toggle-autocross" class="${state.autoCross ? 'active' : ''}">${t.autoCross}: ${state.autoCross ? 'ON' : 'OFF'}</button>
            <button type="button" id="logic-undo" ${prog.undoLogic.length === 0 ? 'disabled' : ''}>${t.undo}</button>
            <button type="button" id="logic-reset">${t.reset}</button>
          </div>
        </div>

        <div class="grid-scroll">
          <table class="l-grid-table">${rowsHtml}</table>
        </div>

        <h3 style="margin:14px 0 4px;font-size:0.95rem;">${t.cluesHeading}</h3>
        <ul class="clues-list">${cluesHtml}</ul>

        <div class="solve-answer-box">
          <label>${t.accuseSuspect} <select id="sel-suspect">${suspectOpts}</select></label>
          <label>${t.accuseTime} <select id="sel-time">${timeOpts}</select></label>
          <button type="button" class="primary" id="btn-verify-logic">${t.verifyCaseBtn}</button>
        </div>
        ${feedbackMsg ? `<div class="status-msg">${feedbackMsg}</div>` : ''}
      </section>
    `;
  }

  function renderNonoTab(t, puz, prog) {
    const nLoc = puz.nonogram[state.locale] || puz.nonogram.en;
    const sz = puz.nonogram.size;

    let colHeader = '<th></th>';
    for (let c = 0; c < sz; c++) {
      const colLine = Array.from({ length: sz }, (_, r) => (prog.nonoGrid[r][c] === 1 ? 1 : 0));
      const ok = JSON.stringify(computeLineCluesClient(colLine)) === JSON.stringify(puz.nonogram.colClues[c]);
      colHeader += `<th class="${ok ? 'clue-satisfied' : ''}">${puz.nonogram.colClues[c].join('<br>')}</th>`;
    }

    let bodyRows = `<tr>${colHeader}</tr>`;
    for (let r = 0; r < sz; r++) {
      const rowLine = prog.nonoGrid[r].map((v) => (v === 1 ? 1 : 0));
      const ok = JSON.stringify(computeLineCluesClient(rowLine)) === JSON.stringify(puz.nonogram.rowClues[r]);
      let cells = `<th class="${ok ? 'clue-satisfied' : ''}">${puz.nonogram.rowClues[r].join(' ')}</th>`;
      for (let c = 0; c < sz; c++) {
        const v = prog.nonoGrid[r][c];
        const cls = v === 1 ? 'filled' : v === -1 ? 'crossed' : '';
        const sym = v === -1 ? 'X' : '';
        cells += `<td><button type="button" class="nono-cell ${cls}" data-nr="${r}" data-nc="${c}">${sym}</button></td>`;
      }
      bodyRows += `<tr>${cells}</tr>`;
    }

    return `
      <section class="card">
        <div class="case-meta">
          <span>${puz.date || puz.id.toUpperCase()}</span>
          <span>${nLoc.sizeLabel}</span>
        </div>
        <h2 class="case-title">${nLoc.title}</h2>
        <div class="toolbar">
          <div class="tool-group">
            <button type="button" id="nono-tool-fill" class="${state.nonoTool === 'fill' ? 'active' : ''}">${t.nonoFill}</button>
            <button type="button" id="nono-tool-cross" class="${state.nonoTool === 'cross' ? 'active' : ''}">${t.nonoCross}</button>
          </div>
          <div class="tool-group">
            <button type="button" id="nono-undo" ${prog.undoNono.length === 0 ? 'disabled' : ''}>${t.undo}</button>
            <button type="button" id="nono-reset">${t.reset}</button>
          </div>
        </div>
        <div class="grid-scroll">
          <table class="nono-table">${bodyRows}</table>
        </div>
        ${prog.nonoSolved ? `<div class="status-msg">${t.nonoSolved}</div>` : ''}
      </section>
    `;
  }

  function renderArchiveTab(t) {
    const unlocked = verifyLicenseKeyClient(state.archiveKey);
    const archiveUrl = config.conversionProducts?.archivePackBrowser?.url || 'https://payhip.com/SilentStudioCo';
    if (!unlocked) {
      return `
        <section class="card">
          <h2 class="case-title">${t.archiveTitle}</h2>
          <p class="case-brief">${t.archiveLockedDesc}</p>
          <div class="solve-answer-box">
            <input type="text" id="inp-archive-key" placeholder="${t.archiveInputPlaceholder}" />
            <button type="button" class="primary" id="btn-unlock-archive">${t.archiveUnlockBtn}</button>
          </div>
          ${feedbackMsg ? `<div class="status-msg">${feedbackMsg}</div>` : ''}
          <div style="margin-top:12px;">
            <a class="cta-link" href="${archiveUrl}" target="_blank" rel="noopener">${t.buyArchiveLink} -></a>
          </div>
        </section>
      `;
    }
    const buttons = (archiveData?.cases || []).map((c) => {
      const done = state.solvedBonus[c.id]?.logic || state.solvedBonus[c.id]?.nono;
      const activeCls = activePuzzle.id === c.id ? 'primary' : '';
      return `<button type="button" class="${activeCls}" data-bonus-id="${c.id}">#${c.bonusNumber}${done ? ' [OK]' : ''}</button>`;
    }).join('');

    return `
      <section class="card">
        <h2 class="case-title">${t.archiveTitle}</h2>
        <div class="status-msg">${t.archiveUnlockedBadge}</div>
        <div class="bonus-list">${buttons}</div>
      </section>
    `;
  }

  async function ensureArchiveLoaded() {
    if (!archiveData && verifyLicenseKeyClient(state.archiveKey)) {
      const r = await fetch('./puzzles/archive-bonus-100.json');
      archiveData = await r.json();
    }
  }

  function render() {
    const t = I18N[state.locale] || I18N.en;
    const prog = ensureProgress(activePuzzle);
    const streak = computeStreak(state.solvedDates, activeDate);
    const isBonusActive = activePuzzle.id !== dailyEntry.id;

    root.innerHTML = `
      <div class="shell">
        <header class="topbar">
          <div>
            <div class="brand-title">${t.appTitle}</div>
            <div class="brand-sub">${t.appSubtitle}</div>
          </div>
          <div class="topbar-controls">
            ${isBonusActive ? `<button type="button" id="btn-back-daily">${t.backToDaily}</button>` : ''}
            <span class="pill-streak">${t.streakLabel}: ${streak}${t.daysUnit}</span>
            <button type="button" id="lang-en" class="${state.locale === 'en' ? 'active' : ''}">EN</button>
            <button type="button" id="lang-de" class="${state.locale === 'de' ? 'active' : ''}">DE</button>
          </div>
        </header>

        <nav class="mode-tabs">
          <button type="button" id="tab-logic" class="${activeTab === 'logic' ? 'active' : ''}">${t.tabLogic}${prog.logicSolved ? ' [OK]' : ''}</button>
          <button type="button" id="tab-nono" class="${activeTab === 'nono' ? 'active' : ''}">${t.tabNono}${prog.nonoSolved ? ' [OK]' : ''}</button>
          <button type="button" id="tab-archive" class="${activeTab === 'archive' ? 'active' : ''}">${t.tabArchive}</button>
        </nav>

        ${renderVictoryCard(t, activePuzzle, prog)}
        ${activeTab === 'logic' ? renderLogicTab(t, activePuzzle, prog) : ''}
        ${activeTab === 'nono' ? renderNonoTab(t, activePuzzle, prog) : ''}
        ${activeTab === 'archive' ? renderArchiveTab(t) : ''}

        <footer class="footer-note">${t.footer}${config.publicContactEmail ? ` - ${t.contactLabel}: <a href="mailto:${config.publicContactEmail}">${config.publicContactEmail}</a>` : ''}</footer>
      </div>
    `;

    document.getElementById('btn-back-daily')?.addEventListener('click', () => {
      activePuzzle = dailyEntry; activeTab = 'logic'; feedbackMsg = ''; render();
    });
    document.getElementById('lang-en')?.addEventListener('click', () => {
      state.locale = 'en'; feedbackMsg = ''; copyStatus = ''; manualShareText = ''; savePersistentState(state); render();
    });
    document.getElementById('lang-de')?.addEventListener('click', () => {
      state.locale = 'de'; feedbackMsg = ''; copyStatus = ''; manualShareText = ''; savePersistentState(state); render();
    });
    document.getElementById('tab-logic')?.addEventListener('click', () => { activeTab = 'logic'; feedbackMsg = ''; render(); });
    document.getElementById('tab-nono')?.addEventListener('click', () => { activeTab = 'nono'; feedbackMsg = ''; render(); });
    document.getElementById('tab-archive')?.addEventListener('click', async () => {
      activeTab = 'archive'; feedbackMsg = ''; await ensureArchiveLoaded(); render();
    });

    document.getElementById('btn-share')?.addEventListener('click', async () => {
      const txt = buildShareText(activePuzzle, prog, config, state.locale);
      const copied = await copyTextSafe(txt);
      if (copied) {
        copyStatus = t.copiedMsg;
        manualShareText = '';
      } else {
        copyStatus = t.copyFallbackPrompt;
        manualShareText = txt;
      }
      render();
    });

    root.querySelectorAll('.cell-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        handleLogicCellTap(btn.dataset.grid, Number(btn.dataset.r), Number(btn.dataset.c));
      });
    });
    root.querySelectorAll('[data-clue-idx]').forEach((li) => {
      li.addEventListener('click', () => {
        const idx = Number(li.dataset.clueIdx);
        prog.crossedClues[idx] = !prog.crossedClues[idx];
        savePersistentState(state);
        render();
      });
    });
    document.getElementById('tool-cycle')?.addEventListener('click', () => { state.logicTool = 'cycle'; savePersistentState(state); render(); });
    document.getElementById('tool-x')?.addEventListener('click', () => { state.logicTool = 'x'; savePersistentState(state); render(); });
    document.getElementById('tool-o')?.addEventListener('click', () => { state.logicTool = 'o'; savePersistentState(state); render(); });
    document.getElementById('toggle-autocross')?.addEventListener('click', () => { state.autoCross = !state.autoCross; savePersistentState(state); render(); });
    document.getElementById('logic-undo')?.addEventListener('click', () => {
      const prev = prog.undoLogic.pop();
      if (prev) { prog.SL = prev.SL; prog.ST = prev.ST; prog.LT = prev.LT; savePersistentState(state); render(); }
    });
    document.getElementById('logic-reset')?.addEventListener('click', () => {
      const fresh = createEmptyPuzzleProgress(activePuzzle.logic.n, activePuzzle.nonogram.size);
      prog.SL = fresh.SL; prog.ST = fresh.ST; prog.LT = fresh.LT; prog.crossedClues = {}; prog.logicSolved = false;
      feedbackMsg = ''; savePersistentState(state); render();
    });
    document.getElementById('sel-suspect')?.addEventListener('change', (e) => { prog.accuseSuspect = Number(e.target.value); savePersistentState(state); });
    document.getElementById('sel-time')?.addEventListener('change', (e) => { prog.accuseTime = Number(e.target.value); savePersistentState(state); });
    document.getElementById('btn-verify-logic')?.addEventListener('click', () => {
      const sol = activePuzzle.logic.solution;
      if (prog.accuseSuspect === sol.culpritSuspectIdx && prog.accuseTime === sol.culpritTimeIdx) {
        prog.logicSolved = true;
        feedbackMsg = t.gridSolvedAuto;
        markSolvedRecord(activePuzzle, 'logic');
      } else {
        feedbackMsg = t.wrongAccusation;
      }
      render();
    });

    root.querySelectorAll('.nono-cell').forEach((btn) => {
      btn.addEventListener('click', () => {
        handleNonoCellTap(Number(btn.dataset.nr), Number(btn.dataset.nc));
      });
    });
    document.getElementById('nono-tool-fill')?.addEventListener('click', () => { state.nonoTool = 'fill'; savePersistentState(state); render(); });
    document.getElementById('nono-tool-cross')?.addEventListener('click', () => { state.nonoTool = 'cross'; savePersistentState(state); render(); });
    document.getElementById('nono-undo')?.addEventListener('click', () => {
      const prev = prog.undoNono.pop();
      if (prev) { prog.nonoGrid = prev; savePersistentState(state); render(); }
    });
    document.getElementById('nono-reset')?.addEventListener('click', () => {
      const fresh = createEmptyPuzzleProgress(activePuzzle.logic.n, activePuzzle.nonogram.size);
      prog.nonoGrid = fresh.nonoGrid; prog.nonoSolved = false;
      savePersistentState(state); render();
    });

    document.getElementById('btn-unlock-archive')?.addEventListener('click', async () => {
      const val = document.getElementById('inp-archive-key')?.value || '';
      if (verifyLicenseKeyClient(val)) {
        state.archiveKey = val.toUpperCase().trim();
        feedbackMsg = '';
        savePersistentState(state);
        await ensureArchiveLoaded();
      } else {
        feedbackMsg = t.archiveInvalidKey;
      }
      render();
    });

    root.querySelectorAll('[data-bonus-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = (archiveData?.cases || []).find((c) => c.id === btn.dataset.bonusId);
        if (found) {
          activePuzzle = found;
          activeTab = 'logic';
          feedbackMsg = '';
          render();
        }
      });
    });
  }

  await ensureArchiveLoaded();
  render();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

if (typeof document !== 'undefined') {
  bootApp().catch((err) => {
    const root = document.getElementById('app');
    if (root) root.textContent = 'Failed to load daily puzzle schedule: ' + err.message;
  });
}
