// Individual writeup page loader
(function() {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Parse URL: writeup.html?ctf=CTF_NAME&id=CHALLENGE_ID
  const params = new URLSearchParams(window.location.search);
  const ctfName = params.get('ctf');
  const chalId = params.get('id');

  const container = $('writeup-content');
  const titleEl = $('page-title');
  const metaDesc = $('meta-desc');
  const yearEl = $('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  if (!ctfName || !chalId || !ctfData[ctfName]) {
    container.innerHTML = `
      <div style="text-align:center;padding:60px 20px;color:var(--muted)">
        <h2 style="font-family:var(--display);margin-bottom:16px;color:var(--text)">Writeup not found</h2>
        <p>The requested writeup doesn't exist.</p>
        <a class="btn px" href="../writeups.html" style="margin-top:20px;display:inline-block">← Back to writeups</a>
      </div>`;
    return;
  }

  const ctf = ctfData[ctfName];
  const chal = ctf.challenges.find(c => c.id === chalId);

  if (!chal) {
    container.innerHTML = `
      <div style="text-align:center;padding:60px 20px;color:var(--muted)">
        <h2 style="font-family:var(--display);margin-bottom:16px;color:var(--text)">Challenge not found</h2>
        <p>Challenge "${esc(chalId)}" not found in ${esc(ctfName)}.</p>
        <a class="btn px" href="../writeups.html" style="margin-top:20px;display:inline-block">← Back to writeups</a>
      </div>`;
    return;
  }

  // Set page title and meta
  const fullTitle = `${chal.title} — ${ctfName} — nani::void`;
  titleEl.textContent = fullTitle;
  if (metaDesc) metaDesc.content = `${chal.title} writeup from ${ctfName}. ${chal.category} challenge.`;

  // Category tag class
  const catClass = chal.category.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

  // Build content from chal.content or generate placeholder
  const content = chal.content || generatePlaceholderContent(chal, ctf);

  // Table of contents from h2 headings
  const tocMatches = content.match(/<h2[^>]*>(.*?)<\/h2>/gi) || [];
  const tocItems = tocMatches.map(h => {
    const text = h.replace(/<[^>]+>/g, '');
    const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/,'');
    return `<li><a href="#${id}">${esc(text)}</a></li>`;
  });

  container.innerHTML = `
    <header class="writeup-header">
      <div class="writeup-meta">
        <span><span class="tag category-${catClass}">${esc(chal.category)}</span></span>
        <span>${esc(ctfName)} · ${esc(ctf.rank)}</span>
        ${chal.tags && chal.tags.length ? `<span>${chal.tags.map(t => '#' + esc(t)).join(' ')}</span>` : ''}
      </div>
      <h1 class="writeup-title">${esc(chal.title)}</h1>
      <p class="writeup-ctf">From <a href="../writeups.html#ctf/${encodeURIComponent(ctfName)}">${esc(ctfName)}</a></p>
    </header>

    ${tocItems.length ? `
    <nav class="writeup-toc">
      <h3>Table of Contents</h3>
      <ul>${tocItems.join('')}</ul>
    </nav>` : ''}

    <div class="writeup-body">${content}</div>

    <nav class="writeup-nav">
      <a class="btn ghost" href="../writeups.html">← All writeups</a>
      <a class="btn ghost" href="../writeups.html#ctf/${encodeURIComponent(ctfName)}">← ${esc(ctfName)}</a>
    </nav>
  `;

  // Add IDs to h2 elements for TOC linking
  container.querySelectorAll('.writeup-body h2').forEach((h2, i) => {
    const text = h2.textContent;
    const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/,'');
    h2.id = id;
  });

  function generatePlaceholderContent(chal, ctf) {
    return `
      <p><strong>Challenge:</strong> ${esc(chal.title)}</p>
      <p><strong>Category:</strong> ${esc(chal.category)}</p>
      <p><strong>CTF:</strong> ${esc(ctf.name)} (${esc(ctf.rank)})</p>
      ${chal.tags ? `<p><strong>Tags:</strong> ${chal.tags.map(t => '#' + esc(t)).join(', ')}</p>` : ''}

      <h2>Overview</h2>
      <p>Writeup content not yet added. Edit <code>js/data.js</code> and add a <code>content</code> field to this challenge with full HTML writeup.</p>

      <h2>Reconnaissance</h2>
      <p>Describe initial analysis, file type, strings, entry points...</p>

      <h2>Vulnerability</h2>
      <p>Explain the bug/flaw discovered.</p>

      <h2>Exploitation</h2>
      <p>Step-by-step exploitation process.</p>

      <h2>Flag</h2>
      <div class="writeup-flag">
        <span class="flag-label">Flag</span>
        <code>FLAG{placeholder_flag_here}</code>
      </div>

      <h2>References</h2>
      <ul>
        <li><a href="#" target="_blank" rel="noopener">Related writeup / tool / documentation</a></li>
      </ul>
    `;
  }
})();