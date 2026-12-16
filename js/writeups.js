// Writeups page logic
(function() {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----- flatten all challenges ----- */
  let allChallenges = [];
  Object.entries(ctfData).forEach(([ctfName, ctf]) => {
    (ctf.challenges || []).forEach((ch) => {
      allChallenges.push({
        ...ch,
        ctf: ctfName,
        ctfRank: ctf.rank,
        ctfFile: ctf.file,
        url: `writeups/writeup.html?ctf=${encodeURIComponent(ctfName)}&id=${encodeURIComponent(ch.id)}`
      });
    });
  });

  /* ----- populate filters ----- */
  const ctfFilter = $('ctf-filter');
  const catFilter = $('cat-filter');
  const searchInput = $('search');
  const grid = $('writeup-grid');
  const countEl = $('result-count');
  const yearEl = $('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const ctfs = [...new Set(allChallenges.map(c => c.ctf))].sort();
  const cats = [...new Set(allChallenges.map(c => c.category))].sort();

  ctfs.forEach(name => {
    const opt = document.createElement('option');
    opt.value = name;
    opt.textContent = name;
    ctfFilter.appendChild(opt);
  });
  cats.forEach(name => {
    const opt = document.createElement('option');
    opt.value = name;
    opt.textContent = name;
    catFilter.appendChild(opt);
  });

  /* ----- render ----- */
  function render(list) {
    if (!grid) return;
    if (list.length === 0) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px 20px;color:var(--muted)">No writeups match your filters.</div>`;
      return;
    }
    grid.innerHTML = list.map((ch) => `
      <a class="card tick wcard reveal" href="${ch.url}">
        <span><span class="tag">${esc(ch.category)}</span></span>
        <div class="t">${esc(ch.title)}</div>
        <div class="tags">${(ch.tags || []).slice(0, 4).map((t) => '#' + esc(t)).join(' ')}</div>
        <div class="from">${esc(ch.ctf)} · ${esc(ch.ctfRank)}</div>
      </a>`).join('');
    // trigger reveals
    requestAnimationFrame(() => {
      grid.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
    });
  }

  function updateCount(n) {
    if (countEl) countEl.textContent = `${n} / ${allChallenges.length}`;
  }

  /* ----- filter logic ----- */
  function applyFilters() {
    const ctfVal = ctfFilter.value;
    const catVal = catFilter.value;
    const searchVal = searchInput.value.toLowerCase().trim();

    let filtered = allChallenges;
    if (ctfVal) filtered = filtered.filter(c => c.ctf === ctfVal);
    if (catVal) filtered = filtered.filter(c => c.category === catVal);
    if (searchVal) {
      filtered = filtered.filter(c =>
        c.title.toLowerCase().includes(searchVal) ||
        (c.tags || []).some(t => t.toLowerCase().includes(searchVal)) ||
        c.category.toLowerCase().includes(searchVal)
      );
    }
    render(filtered);
    updateCount(filtered.length);
  }

  ctfFilter.addEventListener('change', applyFilters);
  catFilter.addEventListener('change', applyFilters);
  let searchTimer;
  searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(applyFilters, 150);
  });

  /* ----- initial render ----- */
  render(allChallenges);
  updateCount(allChallenges.length);

  /* ----- reveal on scroll for initial load ----- */
  const revealElements = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
  revealElements.forEach((el) => revealObserver.observe(el));
})();