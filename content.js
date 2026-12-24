// LeetCurtain — covers the code editor on LeetCode problem pages until you choose to reset or reveal.
(() => {
  const ROOT = document.documentElement;
  const TARGET = 'data-lcc-target';
  const done = new Set(); // problem slugs already revealed/reset in this tab
  let curtain = null;
  let busy = false;      // curtain steps aside so LeetCode's confirm dialog can be clicked
  let resetting = false; // a reset is in progress

  const log = (...a) => console.warn('[LeetCurtain]', ...a);
  const slug = () => (location.pathname.match(/^\/problems\/([^/]+)/) || [])[1] || null;
  const curtainWanted = () => {
    const s = slug();
    return !!s && !done.has(s);
  };

  // The code editor is the largest Monaco instance on the page.
  function editorEl() {
    let best = null, bestArea = 0;
    document.querySelectorAll('.monaco-editor').forEach(el => {
      const r = el.getBoundingClientRect();
      const a = r.width * r.height;
      if (a > bestArea) { bestArea = a; best = el; }
    });
    return best;
  }

  // Tag the code editor so the hiding CSS applies to it alone, not every Monaco box on the page.
  function markTarget(ed) {
    document.querySelectorAll(`[${TARGET}]`).forEach(el => { if (el !== ed) el.removeAttribute(TARGET); });
    if (ed && !ed.hasAttribute(TARGET)) ed.setAttribute(TARGET, '');
    ROOT.classList.toggle('lcc-found', !!ed);
  }

  function buildCurtain() {
    const el = document.createElement('div');
    el.id = 'lcc-curtain';
    el.innerHTML = `
      <div class="lcc-emoji">🙈</div>
      <div class="lcc-title">Recall mode</div>
      <div class="lcc-sub">Your previous code is hidden. Write it from memory.</div>
      <div class="lcc-row">
        <button class="lcc-fresh" type="button">Reset &amp; start fresh</button>
        <button class="lcc-show" type="button">Show my previous code</button>
      </div>
      <div class="lcc-msg"></div>`;
    el.querySelector('.lcc-fresh').addEventListener('click', startFresh);
    el.querySelector('.lcc-show').addEventListener('click', reveal);
    return el;
  }

  function setMsg(text) {
    if (curtain) curtain.querySelector('.lcc-msg').textContent = text || '';
  }

  function setResetting(on) {
    resetting = on;
    if (!curtain) return;
    curtain.classList.toggle('lcc-busy', on);
    curtain.querySelectorAll('button').forEach(b => { b.disabled = on; });
  }

  function hide() {
    if (curtain) curtain.style.display = 'none';
  }

  function tick() {
    const want = curtainWanted();
    ROOT.classList.toggle('lcc-on', want);
    const ed = want ? editorEl() : null;
    markTarget(ed);
    if (!want || busy || !ed || !document.body) { hide(); return; }
    if (!curtain) curtain = buildCurtain();
    if (!curtain.isConnected) document.body.appendChild(curtain);
    const r = ed.getBoundingClientRect();
    if (r.width < 60 || r.height < 60) { hide(); return; }
    Object.assign(curtain.style, {
      display: 'flex',
      top: r.top + 'px',
      left: r.left + 'px',
      width: r.width + 'px',
      height: r.height + 'px',
    });
    // Don't let you type blind into the hidden editor.
    if (ed.contains(document.activeElement)) document.activeElement.blur();
  }

  function reveal() {
    if (resetting) return;
    const s = slug();
    if (s) done.add(s);
    setMsg('');
    tick();
  }

  const wait = ms => new Promise(r => setTimeout(r, ms));

  async function waitFor(fn, timeout) {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      const v = fn();
      if (v) return v;
      await wait(80);
    }
    return null;
  }

  // Text of the editor's rendered lines. It is hidden by CSS but still in the DOM.
  function codeText() {
    const ed = editorEl();
    const lines = ed && ed.querySelector('.view-lines');
    return lines ? lines.textContent : null;
  }

  // LeetCode's "reset to default code" button (↺) sits in the toolbar strip just above the editor.
  // Anything elsewhere (e.g. the page header's "Reset") is ignored.
  function findResetButton() {
    const ed = editorEl();
    if (!ed) return null;
    const er = ed.getBoundingClientRect();
    const cands = new Set();
    document.querySelectorAll('button, [role="button"]').forEach(b => {
      const label = ['aria-label', 'title', 'data-tooltip', 'data-e2e-locator']
        .map(a => b.getAttribute(a) || '').join(' ').toLowerCase();
      if (/\breset\b|default code/.test(label)) cands.add(b);
    });
    document.querySelectorAll(
      'svg.fa-arrow-rotate-left, svg.fa-rotate-left, svg[data-icon*="rotate-left"], svg[data-icon*="arrow-rotate"]'
    ).forEach(svg => cands.add(svg.closest('button, [role="button"]')));
    const inToolbar = b => {
      const r = b.getBoundingClientRect();
      return r.width > 0 &&
        r.bottom <= er.top + 10 && r.bottom >= er.top - 60 &&
        r.left >= er.left - 10 && r.right <= er.right + 10;
    };
    const score = b => {
      const r = b.getBoundingClientRect();
      return Math.abs(er.top - r.bottom) + Math.abs(er.right - r.right) / 4;
    };
    return [...cands].filter(Boolean).filter(inToolbar).sort((a, b) => score(a) - score(b))[0] || null;
  }

  function findConfirmButton() {
    return [...document.querySelectorAll('button')].find(b => {
      const t = b.textContent.trim().toLowerCase();
      return (t === 'confirm' || t === '确认') && b.getBoundingClientRect().width > 0;
    });
  }

  // Ask main.js (page world) to load LeetCode's starter code straight into Monaco.
  function resetViaMonaco() {
    return new Promise(resolve => {
      const id = Math.random().toString(36).slice(2);
      const onMsg = e => {
        if (e.source !== window || !e.data || e.data.lcc !== 'reset-result' || e.data.id !== id) return;
        window.removeEventListener('message', onMsg);
        clearTimeout(timer);
        resolve(e.data);
      };
      const timer = setTimeout(() => {
        window.removeEventListener('message', onMsg);
        resolve({ ok: false, error: 'timed out' });
      }, 8000);
      window.addEventListener('message', onMsg);
      window.postMessage({ lcc: 'reset', id }, location.origin);
    });
  }

  function finishFresh(s) {
    busy = false;
    setResetting(false);
    setMsg('');
    if (s) done.add(s);
    tick();
    const ed = editorEl();
    const input = ed && ed.querySelector('textarea');
    if (input) input.focus();
  }

  // The curtain stays up: show why, and how to get out manually.
  function failFresh(why) {
    busy = false;
    setResetting(false);
    tick();
    setMsg(`Couldn't reset (${why}). Click the ↺ icon above the editor, then "Show my previous code".`);
  }

  async function startFresh() {
    if (!curtain || resetting) return;
    const s = slug();
    setResetting(true);
    setMsg('Resetting…');
    const res = await resetViaMonaco();
    if (res.ok) { finishFresh(s); return; }
    log('direct reset failed:', res.error, '- trying the toolbar button');
    const btn = findResetButton();
    if (!btn) { failFresh(res.error); return; }
    const before = codeText();
    // Code text stays invisible (lcc-on) while the curtain steps aside for LeetCode's confirm dialog.
    busy = true;
    tick();
    btn.click();
    const confirm = await waitFor(findConfirmButton, 2500);
    if (confirm) confirm.click();
    // Only lift the curtain once the code has really changed, so a failed reset never spoils it.
    const changed = before !== null && await waitFor(() => { const t = codeText(); return t !== null && t !== before; }, 2500);
    if (changed) finishFresh(s);
    else { log('toolbar reset did not change the code'); failFresh('toolbar reset had no effect'); }
  }

  tick();
  setInterval(tick, 200);
  window.addEventListener('resize', tick);
  window.addEventListener('scroll', tick, true);
})();
