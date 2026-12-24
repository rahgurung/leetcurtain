// LeetCurtain — runs in the page's own JS world so it can reach LeetCode's Monaco editor.
(() => {
  // Monaco language id -> LeetCode langSlug candidates.
  const MONACO_TO_LC = {
    python: ['python3', 'python'], cpp: ['cpp'], c: ['c'], java: ['java'], csharp: ['csharp'],
    javascript: ['javascript'], typescript: ['typescript'], php: ['php'], swift: ['swift'],
    kotlin: ['kotlin'], dart: ['dart'], go: ['golang'], golang: ['golang'], ruby: ['ruby'],
    scala: ['scala'], rust: ['rust'], racket: ['racket'], erlang: ['erlang'], elixir: ['elixir'],
  };

  function slug() {
    return (location.pathname.match(/^\/problems\/([^/]+)/) || [])[1] || null;
  }

  const langOf = model =>
    typeof model.getLanguageId === 'function' ? model.getLanguageId() : model.getModeId();

  const area = node => {
    if (!node) return 0;
    const r = node.getBoundingClientRect();
    return r.width * r.height;
  };

  // The code editor is the largest Monaco editor that has a model.
  function codeEditor() {
    const m = window.monaco;
    if (!m || !m.editor) throw new Error('Monaco editor not found on page');
    if (typeof m.editor.getEditors !== 'function') throw new Error('This Monaco version has no getEditors()');
    const eds = m.editor.getEditors()
      .filter(e => e.getModel && e.getModel())
      .sort((a, b) => area(b.getDomNode()) - area(a.getDomNode()));
    if (!eds.length || area(eds[0].getDomNode()) === 0) throw new Error('No code editor open');
    return eds[0];
  }

  async function snippets(titleSlug) {
    const csrf = (document.cookie.match(/csrftoken=([^;]+)/) || [])[1];
    const res = await fetch('/graphql/', {
      method: 'POST',
      credentials: 'include',
      headers: Object.assign({ 'content-type': 'application/json' }, csrf ? { 'x-csrftoken': csrf } : {}),
      body: JSON.stringify({
        query: 'query q($s: String!) { question(titleSlug: $s) { codeSnippets { langSlug code } } }',
        variables: { s: titleSlug },
      }),
    });
    if (!res.ok) throw new Error('LeetCode API returned ' + res.status);
    const j = await res.json();
    const list = j && j.data && j.data.question && j.data.question.codeSnippets;
    if (!list || !list.length) throw new Error('No starter code returned');
    return list;
  }

  function pickSnippet(list, monacoLang) {
    const bySlug = s => list.find(x => x.langSlug === s);
    let globalLang = null;
    try { globalLang = JSON.parse(localStorage.getItem('global_lang')); } catch (e) {}
    const candidates = MONACO_TO_LC[monacoLang] || [monacoLang];
    // Trust LeetCode's selected language if it agrees with the editor's language.
    if (globalLang && candidates.includes(globalLang) && bySlug(globalLang)) return bySlug(globalLang);
    for (const c of candidates) if (bySlug(c)) return bySlug(c);
    if (globalLang && bySlug(globalLang)) return bySlug(globalLang);
    throw new Error('No starter code for language ' + monacoLang);
  }

  async function reset() {
    const s = slug();
    if (!s) throw new Error('Not on a problem page');
    const ed = codeEditor();
    const model = ed.getModel();
    const snip = pickSnippet(await snippets(s), langOf(model));
    // Undo stops on both sides, so Cmd/Ctrl+Z brings the old code back in one step.
    ed.pushUndoStop();
    ed.executeEdits('leetcurtain', [{ range: model.getFullModelRange(), text: snip.code }]);
    ed.pushUndoStop();
    ed.setPosition({ lineNumber: 1, column: 1 });
    return snip.langSlug;
  }

  window.addEventListener('message', async e => {
    // Only our own content script (same window) may ask for a reset, never a frame.
    if (e.source !== window || !e.data || e.data.lcc !== 'reset') return;
    const reply = { lcc: 'reset-result', id: e.data.id };
    try {
      reply.lang = await reset();
      reply.ok = true;
    } catch (err) {
      reply.ok = false;
      reply.error = String((err && err.message) || err);
    }
    window.postMessage(reply, location.origin);
  });
})();
