/* Shared helpers: escaping, copy buttons, tabs, simple storage */
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const store = {
    get(k, d) { try { const v = localStorage.getItem('netAcademy.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('netAcademy.' + k, JSON.stringify(v)); } catch (e) {} }
  };
  const code = (c, lang) => `<div class="cb">${lang ? `<span class="cb-l">${esc(lang)}</span>` : ''}<pre><code>${esc(c)}</code></pre><button type="button" data-copy>কপি</button></div>`;
  document.addEventListener('click', e => {
    const cp = e.target.closest('[data-copy]'); if (!cp) return;
    const pre = cp.parentElement.querySelector('pre'); const txt = pre.textContent;
    const ok = () => { cp.textContent = 'কপি হয়েছে'; setTimeout(() => cp.textContent = 'কপি', 1500); };
    const sel = () => { const r = document.createRange(); r.selectNodeContents(pre); const s = getSelection(); s.removeAllRanges(); s.addRange(r); cp.textContent = 'সিলেক্ট হয়েছে — Ctrl+C'; };
    try { navigator.clipboard.writeText(txt).then(ok, sel); } catch (err) { sel(); }
  });
  /* tabs: container with [data-tabs] holding buttons [data-tab=id]; panels [data-panel=id] */
  function tabs(root, onChange) {
    const btns = [...root.querySelectorAll('[data-tab]')];
    function set(id) {
      btns.forEach(b => b.setAttribute('aria-selected', b.dataset.tab === id));
      if (onChange) onChange(id);
    }
    root.addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) set(b.dataset.tab); });
    return set;
  }
  window.UI = { esc, bn, store, code, tabs };
})();
