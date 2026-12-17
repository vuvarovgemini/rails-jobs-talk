// Last slide: a ruby mine feeding a job assembly line. One unit = 8 stage pixels.
Object.assign(PALETTE, { v:'#34468f', V:'#222f63', G:'#2fae66' });
const MINER = [
  "....kkkkkkk.....","...kyyyyyyyk....","..kyyywwyyyyk...",".kwkyyyyyyyyyk..",".kwkkkkkkkkkkkk.",
  "...knnnnnnnnk...","...kssssssnnk...","...kskssksnnk...","...ksssssssnk...","...kswwwsssk....","....ksssssk.....",
  "...kkkkkkkkk....","..kvvwwkwwvvvk..","..kvvvwkwvvvvk..","..kvvvwkwvwvvk..","..kvvvvkvvvvvk..","..kvvvvvvvvvvk..",
  "..kkkkkkkkkkkk..","..kVVVVkkVVVVk..","..kVVVk..kVVVk..","..kVVVk..kVVVk..",".kkkkkk.kkkkkk.."];
const DONE = ["...kkkkk...",".kkyyyyykk.",".kyyyyyyyk.","kyyyyyyGyyk","kyyyyyGGyyk","kyGyyGGyyyk","kyGGGGyyyyk","kyyGGyyyyyk",
  ".kyyyyyyyk.",".kkyyyyykk.","...kkkkk..."];

const mine = (() => {
  const cv = document.getElementById('mine'), g = cv.getContext('2d'), U = 8;
  const FLOOR = 110, BELT = 98, PERIOD = 1.4, HIT = .9, SPEED = 20, FLY = .75, X0 = 84, X1 = 199, M1 = 110, M2 = 165;
  const RIDE = (X1 - X0) / SPEED, WARM = PERIOD * 6;
  let raf = 0, t0 = 0;

  const bake = (rows, flip) => {
    const c = document.createElement('canvas'); c.width = Math.max(...rows.map(r => r.length)); c.height = rows.length;
    const x = c.getContext('2d');
    rows.forEach((r, j) => [...r].forEach((ch, i) => { if (PALETTE[ch]) { x.fillStyle = PALETTE[ch]; x.fillRect(i, j, 1, 1); } }));
    return c;
  };
  const art = { miner: bake(MINER), gem: bake(SPRITES.gem), job: bake(SPRITES.job), done: bake(DONE), kiq: bake(SPRITES.sidekiq) };
  const put = (c, img, x, y, k = 1) => c.drawImage(img, x, y, img.width * k, img.height * k);
  const box = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };

  // Everything that never moves is drawn once.
  const back = document.createElement('canvas'); back.width = 240; back.height = 135;
  const rock = document.createElement('canvas'); rock.width = 44; rock.height = 60;
  (() => {
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const b = back.getContext('2d');
    box(b, '#2a1b40', 0, 0, 240, 135);
    for (let i = 0; i < 150; i++) {
      const x = rnd() * 240 | 0, y = rnd() * 112 | 0, w = 5 + rnd() * 12 | 0, h = 3 + rnd() * 5 | 0, c = ['#33224d', '#24173a', '#3a2858'][i % 3];
      box(b, c, x + 1, y, w - 2, h); box(b, c, x, y + 1, w, h - 2);
    }
    [[24, 34], [216, 34]].forEach(([x, y]) => {
      [[34, .07], [24, .09], [15, .14]].forEach(([r, a]) => {
        b.fillStyle = `rgba(255,190,80,${a})`;
        for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); b.fillRect(x - w, y + j, w * 2, 1); }
      });
      box(b, '#0b0d1a', x - 1, 0, 1, 28); box(b, '#0b0d1a', x - 4, 28, 7, 11);
      box(b, '#f5c800', x - 3, 30, 5, 7); box(b, '#ffffff', x - 2, 32, 3, 3);
    });
    for (let x = 0, h = 6; x < 240; x += 3) { h = Math.max(3, Math.min(11, h + (rnd() * 5 | 0) - 2)); box(b, '#120b20', x, 0, 3, h); box(b, '#4a3468', x, h, 3, 1); }
    box(b, '#171026', 0, FLOOR, 240, 25);
    for (let x = 0; x < 240; x += 4) box(b, '#5b4180', x, FLOOR - (rnd() > .6 ? 1 : 0), 4, 2);
    const r = rock.getContext('2d');  r.imageSmoothingEnabled = false;
    for (let y = 0, w = 12; y < 60; y += 3) {
      w = Math.min(38, Math.max(12, 12 + y * .8 + rnd() * 5 | 0));
      box(r, '#0b0d1a', 0, y, w + 1, 3); box(r, '#5a4a6e', 0, y, w, 3); box(r, '#75628c', w - 4, y, 3, 2);
      box(r, '#44375a', rnd() * w * .6 | 0, y + 1, 6, 2);
    }
    put(r, art.gem, 0, 18); put(r, art.gem, 16, 24); put(r, art.gem, 1, 32, 2); put(r, art.gem, 26, 37); put(r, art.gem, 22, 49);
  })();

  const line = (x0, y0, x1, y1, size, col) => {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) * 2; g.fillStyle = col;
    for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n - size / 2), Math.round(y0 + (y1 - y0) * i / n - size / 2), size, size);
  };
  function pickaxe(p, sx, sy) {
    const up = 118, down = -8, a = p < .62 ? down + (up - down) * (1 - (1 - p / .62) ** 2)
      : p < HIT / PERIOD ? up + (down - up) * ((p - .62) / (HIT / PERIOD - .62)) ** 2 : down;
    const r = a * Math.PI / 180, dx = -Math.cos(r), dy = -Math.sin(r), hx = sx + dx * 6, hy = sy + dy * 6, tx = hx + dx * 12, ty = hy + dy * 12;
    line(hx - dx * 2, hy - dy * 2, tx, ty, 2, '#b9793f');
    for (const [size, col] of [[4, '#0b0d1a'], [2, '#cfe0f5']])
      for (let u = -7; u <= 7; u += .5) { const c = u * u / 12; g.fillStyle = col; g.fillRect(Math.round(tx - dy * u - dx * c - size / 2), Math.round(ty + dx * u - dy * c - size / 2), size, size); }
    line(sx, sy, hx, hy, 4, '#0b0d1a'); line(sx, sy, hx, hy, 2, '#34468f'); line(hx, hy, hx, hy, 3, '#f2b98a');
  }
  function machine(x, busy, lamp, t) {
    const y = busy ? 81 : 82, l = x - 13;
    box(g, '#0b0d1a', l, y, 26, FLOOR - y); box(g, '#1d5fa8', l + 1, y + 1, 24, FLOOR - y - 2); box(g, '#3ea3dd', l + 1, y + 1, 24, 2);
    box(g, '#0b0d1a', l + 4, y + 5, 18, 14); box(g, busy ? '#fff3b8' : '#16305c', l + 5, y + 6, 16, 12);
    box(g, busy ? '#f5c800' : lamp, l + 3, y + 22, 3, 3); box(g, '#0b0d1a', l + 9, y + 22, 13, 1); box(g, '#0b0d1a', l + 9, y + 24, 13, 1);
    return y;
  }

  function draw(t) {
    g.setTransform(U, 0, 0, U, 0, 0); g.imageSmoothingEnabled = false;
    g.drawImage(back, 0, 0);
    const swing = t % PERIOD, since = (swing - HIT + PERIOD) % PERIOD;
    put(g, rock, since < .12 ? -1 : 0, 51);
    const tw = Math.floor(t * 3) % 5; [[8, 71], [24, 77], [10, 90], [30, 89], [26, 101]].forEach(([x, y], i) => {
      if (i === tw) { box(g, '#fff', x, y - 2, 1, 5); box(g, '#fff', x - 2, y, 5, 1); }
    });

    // belt
    g.fillStyle = '#0b0d1a'; for (const x of [82, 136, 190]) g.fillRect(x, BELT, 4, FLOOR - BELT);
    box(g, '#0b0d1a', 78, BELT, 122, 7); box(g, '#4b5368', 79, BELT + 1, 120, 5); box(g, '#9aa3b5', 79, BELT + 1, 120, 1);
    g.save(); g.beginPath(); g.rect(79, BELT + 1, 120, 5); g.clip();
    for (let x = 71 + (t * SPEED) % 8; x < 200; x += 8) box(g, '#0b0d1a', x, BELT + 3, 3, 2);
    g.restore();

    // every swing makes one ruby; its age decides where it is
    const last = Math.floor((t - HIT) / PERIOD); let done = 0, b1 = false, b2 = 0; const fly = [];
    for (let k = Math.max(0, last - 8); k <= last; k++) {
      const age = t - HIT - k * PERIOD;
      if (age < FLY) { fly.push([age / FLY]); continue; }
      const x = X0 + (age - FLY) * SPEED;
      if (x < X1) {
        const img = x < M1 ? art.gem : x < M2 ? art.job : art.done;
        put(g, img, x - img.width / 2, BELT - img.height + .5);
        if (Math.abs(x - M1) < 9) b1 = true;
        if (Math.abs(x - M2) < 9) b2 = (x - M2 + 9) / 18;
      } else {
        const q = (age - FLY - RIDE) / .45;
        if (q < 1) put(g, art.done, X1 - 5.5 + q * 15, 87.5 - Math.sin(q * Math.PI) * 9 + q * 12);
      }
    }
    done = Math.max(0, Math.floor((t - HIT - FLY - RIDE - .45) / PERIOD) + 1);

    const y1 = machine(M1, b1, '#e8392f'); put(g, art.job, M1 - 7, y1 + 7);
    const y2 = machine(M2, b2 > 0, '#2fae66'); put(g, art.kiq, M2 - 9 + Math.sin(b2 * Math.PI) * 3, y2 - 18 - Math.sin(b2 * Math.PI) * 3);
    put(g, art.gem, M2 - 6, y2 + 7.5);
    for (const x of [M1 + 8, M2 - 11]) for (let i = 0; i < 3; i++) {
      const p = (t * .6 + i / 3) % 1; g.globalAlpha = (1 - p) * .45; box(g, '#cfe0f5', x + Math.sin(p * 5 + i) * 2, 79 - p * 14, 2 + p * 2, 2 + p * 2); g.globalAlpha = 1;
    }

    // cart
    for (let i = 0; i < Math.min(5, done); i++) put(g, art.done, [204, 213, 209, 203, 214][i], [92, 92, 88, 90, 90][i]);
    box(g, '#0b0d1a', 201, 97, 27, 10); box(g, '#7a4a24', 202, 98, 25, 8); box(g, '#b9793f', 202, 98, 25, 1); box(g, '#0b0d1a', 210, 98, 1, 8); box(g, '#0b0d1a', 218, 98, 1, 8);
    for (const x of [205, 218]) { box(g, '#0b0d1a', x, 105, 6, 6); box(g, '#9aa3b5', x + 2, 107, 2, 2); }

    // miner
    const p = swing / PERIOD, lean = since < .2 ? -1 : 0;
    put(g, art.miner, 49 + lean, FLOOR - 22); pickaxe(p, 56 + lean, FLOOR - 8);
    fly.forEach(([q]) => put(g, art.gem, 32 + q * (X0 - 6 - 32), 94 + q * -4.5 - Math.sin(q * Math.PI) * 24));
    if (since < .4) for (let i = 0; i < 9; i++) {
      const a = i * .7 - 1.8, d = since * 45; g.fillStyle = i % 3 ? '#f5c800' : '#fff';
      g.fillRect(38 + Math.cos(a) * d, 101 + Math.sin(a) * d * .8 + since * since * 60, 1.5, 1.5);
    }
    return done;
  }

  const count = document.getElementById('done');
  function frame(now) {
    const t = WARM + (now - t0) / 1000, n = String(draw(t)).padStart(3, '0');
    if (count.textContent !== n) count.textContent = n;
    raf = requestAnimationFrame(frame);
  }
  return on => {
    if (!on) { cancelAnimationFrame(raf); raf = 0; }
    else if (calm) draw(WARM + 1);
    else if (!raf) { t0 = performance.now(); raf = requestAnimationFrame(frame); }
  };
})();

const menu = (() => {
  const items = [...document.querySelectorAll('.menu button')];
  const run = { again: () => go(0), sidekiq: () => go(slides.findIndex(s => s.id === 'inside')), talks: () => window.open('https://sfruby.com/videos', '_blank', 'noopener') };
  let at = 0;
  const pick = i => { at = (i + items.length) % items.length; items.forEach((b, j) => b.classList.toggle('sel', j === at)); };
  items.forEach((b, i) => {
    b.addEventListener('mouseenter', () => pick(i)); b.addEventListener('focus', () => pick(i));
    b.addEventListener('click', e => { e.stopPropagation(); b.blur(); run[b.dataset.go](); });
  });
  pick(0);
  return key => {
    if (key === 'ArrowDown') pick(at + 1); else if (key === 'ArrowUp') pick(at - 1);
    else if (key === 'Enter') items[at].click(); else return false;
    return true;
  };
})();
