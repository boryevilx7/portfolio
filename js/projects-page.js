// Projects page logic
(function() {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const grid = $('project-grid');
  const yearEl = $('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  if (grid && typeof PROJECTS !== 'undefined') {
    grid.innerHTML = PROJECTS.map((p, i) => `
      <a class="card tick pcard reveal" href="https://github.com/${p.githubUser || 'nani'}/${p.repo}" target="_blank" rel="noopener">
        <div class="top"><span class="idx">0${i + 1}</span><span class="link">source ↗</span></div>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.desc)}</p>
        <div class="stack">${p.stack.map((s) => `<span class="tag plain">${esc(s)}</span>`).join('')}</div>
      </a>`).join('');

    // trigger reveals
    requestAnimationFrame(() => {
      grid.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
    });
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
})();