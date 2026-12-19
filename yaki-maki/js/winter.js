/* New Year look: slow falling snow and a garland of lights. Off when CONFIG.newYear is false. */
{
  if (window.CONFIG && window.CONFIG.newYear) {
    document.body.classList.add('ny');

    // ---- garland: a sagging wire with red and white bulbs ----
    const g = document.createElement('div');
    g.id = 'garland';
    g.setAttribute('aria-hidden', 'true');
    const sags = 3, bulbsPerSag = 5;
    const wire = Array.from({ length: sags }, (_, k) => {
      const x0 = (k / sags) * 100, x1 = ((k + 1) / sags) * 100, xm = (x0 + x1) / 2;
      return `M${x0} 4 Q${xm} 30 ${x1} 4`;
    }).join(' ');
    let bulbs = '';
    for (let k = 0; k < sags; k++) {
      for (let j = 1; j <= bulbsPerSag; j++) {
        const u = j / (bulbsPerSag + 1);                    // position along one sag
        const x = ((k + u) / sags) * 100;
        const y = 4 + 2 * u * (1 - u) * 26;                 // the quadratic curve's height (px)
        const cls = (k * bulbsPerSag + j) % 2 ? 'r' : 'w';
        bulbs += `<i class="${cls}" style="left:${x.toFixed(2)}%;top:${(y + 1).toFixed(1)}px;transform:rotate(${((u - 0.5) * -40).toFixed(0)}deg)"></i>`;
      }
    }
    g.innerHTML = `<svg viewBox="0 0 100 44" preserveAspectRatio="none"><path d="${wire}" fill="none" stroke="#2C2C30" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>${bulbs}`;
    document.body.appendChild(g);

    // ---- snow ----
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const cv = document.createElement('canvas');
    cv.id = 'snow';
    cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, flakes = [], raf = 0;

    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const make = (top) => ({
      x: Math.random() * W, y: top ? -10 : Math.random() * H,
      r: 1 + Math.random() * 2.6,                   // radius
      s: 0.25 + Math.random() * 0.55,               // fall speed (slow)
      a: Math.random() * Math.PI * 2,               // sway phase
      w: 0.004 + Math.random() * 0.01,              // sway speed
      o: 0.45 + Math.random() * 0.5                 // opacity
    });
    const reset = () => { const n = Math.round(Math.min(70, W * H / 9000)); flakes = Array.from({ length: n }, () => make(false)); };

    const frame = () => {
      ctx.clearRect(0, 0, W, H);
      const onWhite = !!document.querySelector('.lang') || (document.documentElement.dataset.theme === 'light' && !document.querySelector('.mapview'));   // white screens get soft grey-blue flakes
      for (const f of flakes) {
        f.a += f.w; f.y += f.s; f.x += Math.sin(f.a) * 0.35;
        if (f.y > H + 6) Object.assign(f, make(true));
        if (f.x < -6) f.x = W + 6; else if (f.x > W + 6) f.x = -6;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = onWhite ? `rgba(150,170,190,${f.o})` : `rgba(255,255,255,${f.o})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };
    const start = () => { cancelAnimationFrame(raf); if (!reduce.matches && !document.hidden) raf = requestAnimationFrame(frame); else ctx.clearRect(0, 0, W, H); };

    size(); reset(); start();
    addEventListener('resize', () => { size(); reset(); });
    document.addEventListener('visibilitychange', start);
    reduce.addEventListener('change', start);
  }
}
