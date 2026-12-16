// Shared functionality for index.html
(function() {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----- data processing ----- */
  const ctfs = Object.entries(ctfData).map(([name, c]) => ({
    name, ...c,
    place: parseInt((c.rank || '').match(/\d+/)?.[0] ?? '9999', 10)
  }));
  const totalChals = ctfs.reduce((n, c) => n + (c.solved ?? c.challenges.length), 0);
  const totalWriteups = ctfs.reduce((n, c) => n + c.challenges.length, 0);
  const byPlace = [...ctfs].sort((a, b) => a.place - b.place);
  const ctfLink = (c, id) => `writeups/writeup.html?ctf=${encodeURIComponent(c.name)}${id ? '&id=' + encodeURIComponent(id) : ''}`;
  const suffix = (n) => (n % 100 >= 11 && n % 100 <= 13) ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th');

  /* ----- typed eyebrow ----- */
  const taglines = ['ctf player · security enthusiast', 'patterns before exploits', 'rev · pwn · web · crypto'];
  if (!reduce) {
    const typed = $('typed');
    let pick = 0, i = taglines[0].length, dir = -1;
    const step = () => {
      i += dir;
      typed.textContent = taglines[pick].slice(0, i);
      if (dir < 0 && i === 0) { pick = (pick + 1) % taglines.length; dir = 1; return setTimeout(step, 350); }
      if (dir > 0 && i === taglines[pick].length) { dir = -1; return setTimeout(step, 2600); }
      setTimeout(step, dir > 0 ? 45 : 22);
    };
    setTimeout(step, 2600);
  }

  /* ----- counters ----- */
  const count = (el, to) => {
    if (reduce || !el) { if (el) el.textContent = to; return; }
    const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / 1300);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  count($('stat-ctfs'), ctfs.length);
  count($('stat-chals'), totalChals);
  count($('stat-best'), byPlace[0]?.place ?? 0);
  if ($('spec-ctfs')) $('spec-ctfs').textContent = `${ctfs.length} events`;
  if ($('spec-writeups')) $('spec-writeups').textContent = `${totalWriteups} writeups`;
  if ($('w-count')) $('w-count').textContent = totalWriteups;
  if ($('year')) $('year').textContent = new Date().getFullYear();

  /* ----- track record ----- */
  const podiumEl = $('podium');
  if (podiumEl && byPlace.length) {
    podiumEl.innerHTML = byPlace.slice(0, 3).map((c) => `
      <a class="card tick reveal" href="${ctfLink(c)}">
        <span class="tag plain">${c.name.match(/20\d\d/)?.[0] ?? 'ctf'}</span>
        <div class="place">${c.place}<sup>${suffix(c.place)}</sup></div>
        <div class="ev">${esc(c.name)}</div>
        <div class="meta">${c.solved ?? c.challenges.length} challenges solved</div>
      </a>`).join('');
  }

  const resultsBody = $('results')?.querySelector('tbody');
  if (resultsBody) {
    resultsBody.innerHTML = ctfs.map((c) => `
      <tr>
        <td><a href="${ctfLink(c)}"><span>${esc(c.name)}</span><span class="r">${esc(c.rank)}</span><span class="c">${c.challenges.length} writeups</span><span class="go">→</span></a></td>
      </tr>`).join('');
  }

  /* ----- featured writeups: one per top event, distinct categories ----- */
  const featuredEl = $('featured');
  if (featuredEl) {
    const seen = new Set(), featured = [];
    for (const c of byPlace) {
      const ch = c.challenges.find((x) => !seen.has(x.category)) || c.challenges[0];
      if (!ch) continue;
      seen.add(ch.category);
      featured.push({ c, ch });
      if (featured.length === 6) break;
    }
    featuredEl.innerHTML = featured.map(({ c, ch }) => `
      <a class="card tick wcard reveal" href="${ctfLink(c, ch.id)}">
        <span><span class="tag">${esc(ch.category)}</span></span>
        <div class="t">${esc(ch.title)}</div>
        <div class="tags">${(ch.tags || []).slice(0, 4).map((t) => '#' + esc(t)).join(' ')}</div>
        <div class="from">${esc(c.name)} · ${esc(c.rank)}</div>
      </a>`).join('');
  }

  /* ----- projects (show first 4) ----- */
  const projectListEl = $('project-list');
  if (projectListEl && typeof PROJECTS !== 'undefined') {
    projectListEl.innerHTML = PROJECTS.slice(0, 4).map((p, i) => `
      <a class="card tick pcard reveal" href="https://github.com/${p.githubUser || 'gxn3sh'}/${p.repo}" target="_blank" rel="noopener">
        <div class="top"><span class="idx">0${i + 1}</span><span class="link">source ↗</span></div>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.desc)}</p>
        <div class="stack">${p.stack.map((s) => `<span class="tag plain">${esc(s)}</span>`).join('')}</div>
      </a>`).join('');
  }

  /* ----- reveal on scroll ----- */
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

  /* ----- discord copy ----- */
  const discordBtn = $('#discord');
  if (discordBtn) {
    discordBtn.addEventListener('click', () => {
      navigator.clipboard.writeText('gxn3sh').then(() => {
        const original = discordBtn.textContent;
        discordBtn.textContent = 'copied!';
        discordBtn.style.borderColor = 'var(--ok)';
        discordBtn.style.color = 'var(--ok)';
        setTimeout(() => {
          discordBtn.textContent = original;
          discordBtn.style.borderColor = '';
          discordBtn.style.color = '';
        }, 2000);
      });
    });
  }
})();