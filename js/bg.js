/* binary stream + network graph hybrid background */
(function() {
  const canvas = document.getElementById('bg');
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let W = 0, H = 0, DPR = 1;
  let cols = 0, rows = 0;
  let streams = [];
  let nodes = [], edges = [];
  let mouse = { x: -1e4, y: -1e4, vx: 0, vy: 0 };
  let lastMouse = { x: -1e4, y: -1e4 };
  let tick = 0;

  const BINARY = '01';
  const COLORS = {
    stream: [163, 190, 140],   // --accent (lime)
    streamDim: [136, 192, 208], // --ok (cyan)
    node: [163, 190, 140],
    edge: [136, 192, 208],
    highlight: [163, 190, 140]
  };

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.width = Math.floor(window.innerWidth * DPR);
    H = canvas.height = Math.floor(window.innerHeight * DPR);
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.scale(DPR, DPR);

    const cw = window.innerWidth;
    const ch = window.innerHeight;
    const cell = 22;

    cols = Math.ceil(cw / cell) + 2;
    rows = Math.ceil(ch / cell) + 2;

    // Binary streams (one per column)
    streams = [];
    for (let c = 0; c < cols; c++) {
      const x = (c - 1) * cell + cell / 2;
      const speed = 0.5 + Math.random() * 1.5;
      const len = 8 + Math.floor(Math.random() * 12);
      const delay = Math.random() * 200;
      streams.push({ x, y: -len * cell, speed, len, delay, chars: [], phase: 0 });
      for (let i = 0; i < len; i++) {
        streams[c].chars.push({ char: BINARY[Math.floor(Math.random() * 2)], alpha: 1 - i / len });
      }
    }

    // Network graph nodes
    const nodeCount = Math.min(40, Math.floor((cw * ch) / 15000));
    nodes = [];
    for (let i = 0; i < nodeCount; i++) {
      nodes.push({
        x: Math.random() * cw,
        y: Math.random() * ch,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: 2 + Math.random() * 2.5,
        baseR: 2 + Math.random() * 2.5,
        hue: Math.random() > 0.5 ? 0 : 1 // 0 = accent, 1 = ok
      });
    }

    // Edges (connect nearby nodes)
    edges = [];
    const maxDist = 160;
    for (let i = 0; i < nodeCount; i++) {
      for (let j = i + 1; j < nodeCount; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const d = Math.hypot(dx, dy);
        if (d < maxDist && Math.random() < 0.3) {
          edges.push({ a: i, b: j, dist: d, alpha: 1 - d / maxDist });
        }
      }
    }
  }

  function drawStream(s, cw, ch, cell, t) {
    if (s.delay > 0) { s.delay -= 1; return; }

    s.phase += s.speed;
    const dy = s.phase * 0.8;
    s.y += dy;
    s.phase %= 1;

    // Recycle stream when off screen
    if (s.y - s.len * cell > ch + 50) {
      s.y = -s.len * cell;
      s.speed = 0.5 + Math.random() * 1.5;
      s.len = 8 + Math.floor(Math.random() * 12);
      s.chars = [];
      for (let i = 0; i < s.len; i++) {
        s.chars.push({ char: BINARY[Math.floor(Math.random() * 2)], alpha: 1 - i / s.len });
      }
    }

    // Draw chars
    const fs = Math.max(10, cell * 0.7);
    ctx.font = `${fs}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < s.chars.length; i++) {
      const cy = s.y + i * cell;
      if (cy < -cell || cy > ch + cell) continue;

      const ch_obj = s.chars[i];
      // Occasionally mutate
      if (Math.random() < 0.008) {
        ch_obj.char = BINARY[Math.floor(Math.random() * 2)];
      }

      // Head character (brightest)
      const isHead = i === 0;
      let alpha = ch_obj.alpha * (isHead ? 1 : 0.6);
      let color = isHead ? COLORS.stream : (Math.random() < 0.1 ? COLORS.streamDim : COLORS.stream);

      // Mouse proximity glow
      const dx = mouse.x - s.x;
      const dy_m = mouse.y - cy;
      const mdist = Math.hypot(dx, dy_m);
      if (mdist < 120) {
        const boost = (1 - mdist / 120) * 0.8;
        alpha = Math.min(1, alpha + boost);
        color = COLORS.highlight;
      }

      ctx.fillStyle = `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha})`;
      ctx.fillText(ch_obj.char, s.x, cy);
    }
  }

  function drawGraph(cw, ch, t) {
    // Update nodes
    for (const n of nodes) {
      // Drift
      n.x += n.vx;
      n.y += n.vy;

      // Mouse repulsion
      const dx = mouse.x - n.x;
      const dy = mouse.y - n.y;
      const d = Math.hypot(dx, dy);
      if (d < 180 && d > 1) {
        const force = (180 - d) / 180 * 0.8;
        n.vx -= (dx / d) * force;
        n.vy -= (dy / d) * force;
      }

      // Boundaries with wrap
      if (n.x < -50) n.x = cw + 50;
      if (n.x > cw + 50) n.x = -50;
      if (n.y < -50) n.y = ch + 50;
      if (n.y > ch + 50) n.y = -50;

      // Velocity decay
      n.vx *= 0.98;
      n.vy *= 0.98;

      // Pulsing radius
      n.r = n.baseR + Math.sin(t * 0.003 + n.x * 0.01) * 0.5;
    }

    // Draw edges
    ctx.lineWidth = 0.5;
    for (const e of edges) {
      const a = nodes[e.a];
      const b = nodes[e.b];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const d = Math.hypot(dx, dy);
      if (d > 200) continue;

      const alpha = e.alpha * (1 - d / 200) * 0.25;
      if (alpha < 0.02) continue;

      // Mouse proximity on edges
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const mdx = mouse.x - mx;
      const mdy = mouse.y - my;
      const mdist = Math.hypot(mdx, mdy);
      let edgeAlpha = alpha;
      let edgeColor = COLORS.edge;
      if (mdist < 100) {
        const boost = (1 - mdist / 100) * 0.6;
        edgeAlpha = Math.min(0.6, alpha + boost);
        edgeColor = COLORS.highlight;
      }

      ctx.strokeStyle = `rgba(${edgeColor[0]}, ${edgeColor[1]}, ${edgeColor[2]}, ${edgeAlpha})`;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    // Draw nodes
    for (const n of nodes) {
      const color = n.hue === 0 ? COLORS.node : COLORS.streamDim;
      const mdx = mouse.x - n.x;
      const mdy = mouse.y - n.y;
      const mdist = Math.hypot(mdx, mdy);
      let alpha = 0.6;
      let r = n.r;
      if (mdist < 80) {
        const boost = 1 - mdist / 80;
        alpha = Math.min(1, 0.6 + boost * 0.4);
        r = n.r * (1 + boost * 0.8);
      }

      // Glow
      const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, r * 3);
      grad.addColorStop(0, `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha * 0.4})`);
      grad.addColorStop(1, `rgba(${color[0]}, ${color[1]}, ${color[2]}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(n.x, n.y, r * 3, 0, Math.PI * 2);
      ctx.fill();

      // Core
      ctx.fillStyle = `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha})`;
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function animate(t) {
    if (reduce) return;

    const cw = window.innerWidth;
    const ch = window.innerHeight;

    // Clear with trail effect
    ctx.fillStyle = 'rgba(14, 17, 22, 0.18)';
    ctx.fillRect(0, 0, W, H);

    // Draw binary streams
    for (const s of streams) {
      drawStream(s, cw, ch, 22, t);
    }

    // Draw network graph
    drawGraph(cw, ch, t);

    tick++;
    requestAnimationFrame(animate);
  }

  function onMove(e) {
    lastMouse.x = mouse.x;
    lastMouse.y = mouse.y;
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.vx = mouse.x - lastMouse.x;
    mouse.vy = mouse.y - lastMouse.y;
  }

  function onLeave() {
    mouse.x = -1e4;
    mouse.y = -1e4;
  }

  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseleave', onLeave);
  window.addEventListener('touchmove', e => onMove(e.touches[0]), { passive: true });

  resize();
  requestAnimationFrame(animate);
})();