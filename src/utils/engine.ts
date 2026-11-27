import { ANIMATION_IDS, ANIMATIONS } from './constants';
import { SND } from './sound';

const TAU = Math.PI * 2;
function R(a: number, b: number) { return a + Math.random() * (b - a); }
function clamp(v: number, a: number, b: number) { return v < a ? a : v > b ? b : v; }
function lerp(a: number, b: number, k: number) { return a + (b - a) * k; }
function eo(t: number) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
function eio(t: number) { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function mk(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}
function pick<T>(a: T[]): T { return a[Math.floor(Math.random() * a.length)]; }

const SPR: Record<string, HTMLCanvasElement> = {};
function glowH(h: number, l: number = 60): HTMLCanvasElement {
  h = Math.round(((h % 360) + 360) % 360 / 6) * 6;
  const k = h + ':' + l;
  if (SPR[k]) return SPR[k];
  const c = mk(64, 64), g = c.getContext('2d')!;
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.12, `hsla(${h},100%,${l + 20}%,1)`);
  gr.addColorStop(0.35, `hsla(${h},100%,${l}%,0.38)`);
  gr.addColorStop(1, `hsla(${h},100%,${l}%,0)`);
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  return (SPR[k] = c);
}

function makeStars(n: number, w: number, h: number) {
  const a = [];
  for (let i = 0; i < n; i++) {
    a.push({ x: R(0, w), y: R(0, h), r: Math.pow(Math.random(), 2.4) * 1.6 + 0.3, p: R(0, TAU), s: R(0.6, 2.4) });
  }
  return a;
}
function drawStars(g: CanvasRenderingContext2D, a: any[], t: number) {
  g.fillStyle = '#fff';
  for (let i = 0; i < a.length; i++) {
    const s = a[i];
    g.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(s.p + t * s.s));
    g.beginPath();
    g.arc(s.x, s.y, s.r, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
}
function shootStar(list: any[], w: number, h: number) {
  list.push({ x: R(0.1, 0.9) * w, y: R(0, 0.35) * h, vx: R(-1, 1) > 0 ? R(380, 560) : -R(380, 560), vy: R(140, 240), life: 0, max: R(0.6, 1) });
}
function drawShoot(g: CanvasRenderingContext2D, list: any[], dt: number) {
  for (let i = list.length - 1; i >= 0; i--) {
    const s = list[i];
    s.life += dt;
    if (s.life > s.max) { list.splice(i, 1); continue; }
    const a = Math.sin(Math.PI * s.life / s.max);
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    const gr = g.createLinearGradient(s.x, s.y, s.x - s.vx * 0.18, s.y - s.vy * 0.18);
    gr.addColorStop(0, `rgba(255,255,255,${a})`);
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.strokeStyle = gr;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(s.x, s.y);
    g.lineTo(s.x - s.vx * 0.18, s.y - s.vy * 0.18);
    g.stroke();
  }
}

function burst(arr: any[], x: number, y: number, o: any) {
  const n = o.n || 80, sp = o.spd || 240, hue = o.hue == null ? R(0, 360) : o.hue;
  for (let i = 0; i < n; i++) {
    let a, v, vx, vy;
    if (o.shape === 'ring') {
      a = (i / n) * TAU; v = sp; vx = Math.cos(a) * v; vy = Math.sin(a) * v * (o.flat || 1);
    } else {
      a = R(0, TAU); v = Math.sqrt(Math.random()) * sp; vx = Math.cos(a) * v; vy = Math.sin(a) * v;
    }
    arr.push({
      x, y, vx, vy, age: 0, life: R(o.life || 1.3, (o.life || 1.3) * 1.45),
      h: hue + R(-(o.hv || 14), o.hv || 14), l: o.l || 60, drag: o.drag || 0.965,
      gr: o.g == null ? 90 : o.g, sz: R(1.1, 2.1) * (o.sz || 1), trail: o.trail || 0.05, crk: !!o.crk
    });
  }
}
function drawSparks(g: CanvasRenderingContext2D, arr: any[], dt: number, k: number) {
  g.globalCompositeOperation = 'lighter';
  g.lineCap = 'round';
  for (let i = arr.length - 1; i >= 0; i--) {
    const p = arr[i];
    p.age += dt;
    if (p.age > p.life) { arr.splice(i, 1); continue; }
    const f = Math.pow(p.drag, dt * 60);
    p.vx *= f;
    p.vy *= f;
    p.vy += p.gr * k * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    const u = p.age / p.life, a = Math.pow(1 - u, 0.9);
    g.globalAlpha = a;
    g.strokeStyle = `hsl(${p.h},100%,${p.l + 8}%)`;
    g.lineWidth = p.sz;
    g.beginPath();
    g.moveTo(p.x - p.vx * p.trail, p.y - p.vy * p.trail);
    g.lineTo(p.x, p.y);
    g.stroke();
    const s = p.sz * 7;
    g.drawImage(glowH(p.h, p.l), p.x - s, p.y - s, s * 2, s * 2);
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}

const GOLDS = ['#ffd76a', '#f5c142', '#fff1b8', '#e0a526', '#ffffff', '#c98e1d'];
const PARTY = ['#ff3d71', '#ffd23f', '#3dd6ff', '#7c5cff', '#2ee59d', '#ff8a3d', '#ffffff'];
function confetti(arr: any[], x: number, y: number, n: number, o: any = {}) {
  for (let i = 0; i < n; i++) {
    const a = (o.dir == null ? -Math.PI / 2 : o.dir) + R(-(o.spread || 1.2), o.spread || 1.2);
    const v = R(o.v0 || 200, o.v1 || 620);
    arr.push({
      x: x + R(-(o.xs || 4), o.xs || 4), y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      r: R(0, TAU), vr: R(-7, 7), f: R(0, TAU), vf: R(4, 11),
      w: R(6, 11) * (o.sz || 1), h: R(3, 6) * (o.sz || 1), c: pick(o.cols || PARTY), sw: R(0, TAU)
    });
  }
}
function drawConfetti(g: CanvasRenderingContext2D, arr: any[], dt: number, H: number, k: number) {
  for (let i = arr.length - 1; i >= 0; i--) {
    const p = arr[i];
    const f = Math.pow(0.985, dt * 60);
    p.vx *= f;
    p.vy = p.vy * f + 260 * k * dt;
    if (p.vy > 140 * k) p.vy = 140 * k;
    p.sw += dt * 3;
    p.x += (p.vx + Math.sin(p.sw) * 30 * k) * dt;
    p.y += p.vy * dt;
    p.r += p.vr * dt;
    p.f += p.vf * dt;
    if (p.y > H + 30) { arr.splice(i, 1); continue; }
    const c = Math.cos(p.f);
    g.save();
    g.translate(p.x, p.y);
    g.rotate(p.r);
    g.scale(1, c);
    g.fillStyle = p.c;
    g.globalAlpha = 0.75 + 0.25 * Math.abs(c);
    g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    g.restore();
  }
  g.globalAlpha = 1;
}

function goldText(g: CanvasRenderingContext2D, str: string, cx: number, cy: number, size: number, o: any = {}) {
  g.save();
  g.font = `900 ${size}px ${o.fam || 'Cinzel, Georgia, serif'}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const d = Math.max(2, size * 0.06);
  for (let i = Math.round(d); i > 0; i--) {
    g.fillStyle = `rgb(${70 + i * 4},${40 + i * 2},8)`;
    g.fillText(str, cx, cy + i);
  }
  g.shadowColor = o.glow || 'rgba(255,190,60,0.55)';
  g.shadowBlur = size * 0.25;
  const gr = g.createLinearGradient(0, cy - size * 0.5, 0, cy + size * 0.5);
  gr.addColorStop(0, '#fff8d8');
  gr.addColorStop(0.35, '#ffd76a');
  gr.addColorStop(0.55, '#e0a020');
  gr.addColorStop(0.72, '#fff0b0');
  gr.addColorStop(1, '#b87818');
  g.fillStyle = gr;
  g.fillText(str, cx, cy);
  g.restore();
}
function fitFont(g: CanvasRenderingContext2D, str: string, wMax: number, hMax: number, fam: string) {
  let s = hMax;
  g.font = `900 ${s}px ${fam}`;
  const m = g.measureText(str).width;
  if (m > wMax) s *= wMax / m;
  return s;
}

function skyline(w: number, h: number, small: boolean) {
  const H = h * 0.2, c = mk(w, H), g = c.getContext('2d')!;
  let x = 0;
  while (x < w) {
    const bw = R(small ? 10 : 22, small ? 26 : 64), bh = R(0.25, 1) * H;
    g.fillStyle = '#06030f';
    g.fillRect(x, H - bh, bw, bh);
    g.fillStyle = 'rgba(140,90,255,0.25)';
    g.fillRect(x, H - bh, bw, 1.5);
    x += bw + R(0, 3);
  }
  return c;
}

const ANIM: Record<string, any> = {
  fireworks: {
    reveal: 0.9,
    init(E: Engine) {
      return { stars: makeStars(E.small ? 40 : 150, E.w, E.h * 0.75), sky: skyline(E.w, E.h, E.small), rk: [] as any[], p: [] as any[], next: 0.15, flash: 0, n0: 0 };
    },
    launch(E: Engine, s: any) {
      s.rk.push({ x: R(0.14, 0.86) * E.w, y: E.h * 0.96, ty: R(0.1, 0.42) * E.h, vx: R(-25, 25) * E.k, vy: -R(620, 780) * E.k, h: R(0, 360) });
    },
    boom(E: Engine, s: any, x: number, y: number, h: number) {
      const sm = E.small ? 0.45 : 1;
      burst(s.p, x, y, { n: 110 * sm, spd: 270 * E.k, hue: h });
      s.flash = Math.min(1, s.flash + 0.7);
      SND.boom();
    },
    draw(E: Engine, s: any) {
      const g = E.g, w = E.w, h = E.h, dt = E.dt;
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#04010d');
      gr.addColorStop(0.55, '#120a36');
      gr.addColorStop(1, '#2c1454');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      if (s.flash > 0.01) {
        g.fillStyle = `rgba(255,214,170,${s.flash * 0.1})`;
        g.fillRect(0, 0, w, h);
        s.flash *= Math.pow(0.9, dt * 60);
      }
      drawStars(g, s.stars, E.t);
      s.next -= dt;
      if (s.next <= 0 && s.p.length < 1600) {
        this.launch(E, s);
        s.n0++;
        s.next = s.n0 < 4 ? 0.25 : R(0.35, 0.85) * (E.small ? 1.6 : 1);
      }
      g.globalCompositeOperation = 'lighter';
      for (let i = s.rk.length - 1; i >= 0; i--) {
        const r = s.rk[i];
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy += 160 * E.k * dt;
        g.drawImage(glowH(r.h, 70), r.x - 9, r.y - 9, 18, 18);
        if (r.y <= r.ty || r.vy > -60) {
          s.rk.splice(i, 1);
          this.boom(E, s, r.x, r.y, r.h);
        }
      }
      g.globalCompositeOperation = 'source-over';
      drawSparks(g, s.p, dt, E.k);
      g.drawImage(s.sky, 0, h - s.sky.height);
    }
  },

  galaxy: {
    reveal: 2.4,
    init(E: Engine) {
      const w = E.w, h = E.h;
      const s: { stars: any[]; sh: any[]; neb: HTMLCanvasElement; pts: any[]; rc: any; fs: number } = {
        stars: makeStars(E.small ? 50 : 170, w, h),
        sh: [] as any[],
        neb: mk(w, h),
        pts: [] as any[],
        rc: null,
        fs: 0
      };
      const ng = s.neb.getContext('2d')!;
      ([[0.25, 0.3, 'rgba(120,60,255,0.28)'], [0.8, 0.25, 'rgba(0,200,255,0.18)']] as [number, number, string][]).forEach(b => {
        const r = Math.max(w, h) * 0.55, gr = ng.createRadialGradient(b[0] * w, b[1] * h, 0, b[0] * w, b[1] * h, r);
        gr.addColorStop(0, b[2]);
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        ng.fillStyle = gr;
        ng.fillRect(0, 0, w, h);
      });
      const N = E.small ? 360 : 1300;
      for (let i = 0; i < N; i++) {
        const arm = i % 3, rr = Math.pow(Math.random(), 0.7) * Math.max(w, h) * 0.55;
        s.pts.push({ arm, r: rr, a: (arm * TAU) / 3 + rr * 0.011 + R(-0.35, 0.35), d: R(0, 1.3), tx: 0, ty: 0, hue: 0, sz: R(0.8, 1.9), ph: R(0, TAU) });
      }
      this.relayout(E, s);
      return s;
    },
    relayout(E: Engine, s: any) {
      const rc = E.yearRect(), g = mk(rc.w, rc.h), x = g.getContext('2d')!, str = String(E.year);
      const fs = fitFont(x, str, rc.w * 0.96, rc.h * 0.92, 'Cinzel, Georgia, serif');
      x.font = `900 ${fs}px Cinzel, Georgia, serif`;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillStyle = '#fff';
      x.fillText(str, rc.w / 2, rc.h / 2);
      const d = x.getImageData(0, 0, g.width, g.height).data, on = [];
      for (let yy = 0; yy < g.height; yy += 2) {
        for (let xx = 0; xx < g.width; xx += 2) {
          if (d[(yy * g.width + xx) * 4 + 3] > 140) on.push(xx, yy);
        }
      }
      const M = on.length / 2;
      s.rc = rc; s.fs = fs;
      if (!M) return;
      for (let i = 0; i < s.pts.length; i++) {
        const j = Math.floor(Math.random() * M) * 2, p = s.pts[i];
        p.tx = rc.x + on[j]; p.ty = rc.y + on[j + 1]; p.hue = lerp(36, 52, on[j] / rc.w);
      }
    },
    draw(E: Engine, s: any) {
      const g = E.g, w = E.w, h = E.h, t = E.t, cx = w / 2, cy = h * 0.5;
      g.fillStyle = '#030210';
      g.fillRect(0, 0, w, h);
      g.drawImage(s.neb, 0, 0);
      drawStars(g, s.stars, t);
      if (s.rc && t > 2.3) {
        const ga = eo((t - 2.3) / 1.1);
        g.globalAlpha = ga;
        goldText(g, String(E.year), s.rc.x + s.rc.w / 2, s.rc.y + s.rc.h / 2, s.fs, { glow: 'rgba(255,200,90,0.8)' });
        g.globalAlpha = 1;
      }
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < s.pts.length; i++) {
        const p = s.pts[i], k = eio((t - 0.5 - p.d) / 1.7);
        const ang = p.a + t * (55 / (p.r + 60)), gx = cx + Math.cos(ang) * p.r, gy = cy + Math.sin(ang) * p.r * 0.55;
        const x = lerp(gx, p.tx, k), y = lerp(gy, p.ty, k);
        const hue = lerp(250 - p.r * 0.08, p.hue, k), sz = p.sz * (3.2 - 1.4 * k);
        g.globalAlpha = 0.55 + 0.45 * k;
        g.drawImage(glowH(hue, k > 0.5 ? 62 : 66), x - sz, y - sz, sz * 2, sz * 2);
      }
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
    }
  },

  countdown: {
    reveal: 3.15,
    init(E: Engine) {
      const s: { bok: any[]; p: any[]; cf: any[]; last: number; boomed: boolean; next: number } = {
        bok: makeStars(E.small ? 12 : 34, E.w, E.h),
        p: [] as any[],
        cf: [] as any[],
        last: -1,
        boomed: false,
        next: 0
      };
      return s;
    },
    draw(E: Engine, s: any) {
      const g = E.g, w = E.w, h = E.h, t = E.t, k = E.k, dt = E.dt;
      const gr = g.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h * 0.45, Math.max(w, h) * 0.75);
      gr.addColorStop(0, '#22185e');
      gr.addColorStop(1, '#04020c');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      const rc = E.yearRect(), cx = w / 2, cy = rc.y + rc.h / 2;
      if (t < 3) {
        const n = 3 - Math.floor(t), u = t % 1, rr = Math.min(w, h) * 0.2;
        if (n !== s.last) { s.last = n; SND.tick(); }
        g.lineWidth = Math.max(3, rr * 0.06);
        g.strokeStyle = 'rgba(255,255,255,0.12)';
        g.beginPath();
        g.arc(cx, cy, rr, 0, TAU);
        g.stroke();
        g.save();
        g.strokeStyle = '#ffd76a';
        g.beginPath();
        g.arc(cx, cy, rr, -Math.PI / 2, -Math.PI / 2 + u * TAU);
        g.stroke();
        g.restore();
        goldText(g, String(n), cx, cy, rr * 1.15);
      } else {
        if (!s.boomed) {
          s.boomed = true;
          SND.boom();
          burst(s.p, w / 2, h * 0.2, { n: 120, spd: 280 * k });
          confetti(s.cf, 0, h, 80, { dir: -1.05, spread: 0.35, v0: 500 * k, v1: 1000 * k });
        }
        drawSparks(g, s.p, dt, k);
        drawConfetti(g, s.cf, dt, h, k);
        goldText(g, String(E.year), cx, cy, rc.h * 0.9);
      }
    }
  },

  lanterns: {
    reveal: 0.8,
    init(E: Engine) {
      const w = E.w, h = E.h;
      const s: { stars: any[]; L: any[]; wy: number; hills: HTMLCanvasElement; sh: any[] } = {
        stars: makeStars(E.small ? 30 : 110, w, h * 0.55),
        L: [] as any[],
        wy: h * 0.8,
        hills: skyline(w, h, E.small),
        sh: [] as any[]
      };
      for (let i = 0; i < (E.small ? 10 : 30); i++) {
        s.L.push({ x: R(0.05, 0.78) * w, y: R(0.05, 0.78) * h, z: Math.random() * 0.8 + 0.2, ph: R(0, TAU), fl: R(0, TAU) });
      }
      return s;
    },
    lantern(g: CanvasRenderingContext2D, x: number, y: number, sz: number, fl: number) {
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 0.38 * fl;
      const gs = sz * 3.4;
      g.drawImage(glowH(30, 55), x - gs, y - gs, gs * 2, gs * 2);
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
      const tw = sz * 0.62, bw = sz * 0.86, hh = sz * 1.15;
      const gr = g.createLinearGradient(0, y - hh / 2, 0, y + hh / 2);
      gr.addColorStop(0, '#ff7a2a');
      gr.addColorStop(1, '#fff1a8');
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(x - tw / 2, y - hh / 2);
      g.lineTo(x + tw / 2, y - hh / 2);
      g.lineTo(x + bw / 2, y + hh / 2);
      g.lineTo(x - bw / 2, y + hh / 2);
      g.closePath();
      g.fill();
    },
    draw(E: Engine, s: any) {
      const g = E.g, w = E.w, h = E.h, t = E.t, dt = E.dt, k = E.k, wy = s.wy;
      const gr = g.createLinearGradient(0, 0, 0, wy);
      gr.addColorStop(0, '#0a0a2e');
      gr.addColorStop(1, '#ff9a4d');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, wy);
      drawStars(g, s.stars, t);
      g.drawImage(s.hills, 0, wy - s.hills.height + 2);
      s.L.forEach((L: any) => {
        L.y -= (10 + 34 * L.z) * k * dt;
        L.ph += dt * 0.8;
        const x = L.x + Math.sin(L.ph) * 10 * L.z;
        const fl = 0.8 + 0.2 * Math.sin(t * 9 + L.fl);
        const sz = (8 + 30 * L.z) * k;
        if (L.y < -50) L.y = wy + 40;
        this.lantern(g, x, L.y, sz, fl);
      });
    }
  },

  gold: {
    reveal: 0.7,
    init(E: Engine) {
      const s: { cf: any[]; b: any[]; sp: any[]; bursted: boolean } = { cf: [] as any[], b: [] as any[], sp: [] as any[], bursted: false };
      for (let i = 0; i < 60; i++) confetti(s.cf, R(0, E.w), R(-E.h, E.h), 1, { dir: Math.PI / 2, spread: 0.4, v0: 20, v1: 80, cols: GOLDS });
      return s;
    },
    draw(E: Engine, s: any) {
      const g = E.g, w = E.w, h = E.h, t = E.t, dt = E.dt, k = E.k;
      const gr = g.createRadialGradient(w / 2, h * 0.25, 0, w / 2, h * 0.25, Math.max(w, h) * 0.9);
      gr.addColorStop(0, '#3d2c0b');
      gr.addColorStop(1, '#050403');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      if (!s.bursted && t > this.reveal) {
        s.bursted = true;
        confetti(s.cf, w / 2, h * 0.32, 120, { dir: -Math.PI / 2, spread: Math.PI, v0: 200 * k, v1: 700 * k, cols: GOLDS });
        SND.pop();
      }
      drawConfetti(g, s.cf, dt, h, k);
    }
  },

  neon: {
    reveal: 0.6,
    init(E: Engine) {
      const w = E.w, h = E.h, hz = h * 0.62;
      const r = Math.min(w, h) * 0.24, c = mk(r * 2 + 4, r * 2 + 4), g = c.getContext('2d')!;
      const gr = g.createLinearGradient(0, 0, 0, r * 2);
      gr.addColorStop(0, '#ffe45e');
      gr.addColorStop(1, '#a21cff');
      g.fillStyle = gr;
      g.beginPath();
      g.arc(r + 2, r + 2, r, 0, TAU);
      g.fill();
      return { hz, sun: c, r };
    },
    draw(E: Engine, s: any) {
      const g = E.g, w = E.w, h = E.h, hz = s.hz;
      const gr = g.createLinearGradient(0, 0, 0, hz);
      gr.addColorStop(0, '#07011a');
      gr.addColorStop(1, '#3a0f5c');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, hz);
      g.drawImage(s.sun, w / 2 - s.r - 2, hz - s.r * 1.45 - 2);
      const fg = g.createLinearGradient(0, hz, 0, h);
      fg.addColorStop(0, '#1a0430');
      fg.addColorStop(1, '#090014');
      g.fillStyle = fg;
      g.fillRect(0, hz, w, h - hz);
    }
  },

  gift: {
    reveal: 2.0,
    init(E: Engine) {
      const b = Math.min(E.w * 0.36, E.h * 0.2);
      const s: { b: number; cx: number; cy: number; lid: any; open: boolean; cf: any[]; p: any[] } = {
        b,
        cx: E.w / 2,
        cy: E.h * 0.7,
        lid: { y: 0, vy: 0, r: 0, vr: 0 },
        open: false,
        cf: [] as any[],
        p: [] as any[]
      };
      return s;
    },
    draw(E: Engine, s: any) {
      const g = E.g, w = E.w, h = E.h, t = E.t, dt = E.dt, k = E.k;
      const gr = g.createRadialGradient(w / 2, h * 0.6, 0, w / 2, h * 0.6, Math.max(w, h) * 0.8);
      gr.addColorStop(0, '#8a1236');
      gr.addColorStop(1, '#14000a');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      if (!s.open && t > 1.8) {
        s.open = true;
        SND.pop();
        confetti(s.cf, s.cx, s.cy, 120, { dir: -Math.PI / 2, spread: 0.8, v0: 400 * k, v1: 1100 * k });
      }
      drawConfetti(g, s.cf, dt, h, k);
    }
  },

  aurora: {
    reveal: 0.8,
    init(E: Engine) {
      const w = E.w, h = E.h;
      const s: { stars: any[]; sn: any[] } = { stars: makeStars(100, w, h * 0.7), sn: makeStars(100, w, h) };
      return s;
    },
    draw(E: Engine, s: any) {
      const g = E.g, w = E.w, h = E.h, t = E.t;
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#020a1a');
      gr.addColorStop(1, '#0b2f4a');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      drawStars(g, s.stars, t);
    }
  },

  sparkler: {
    reveal: 2.7,
    init(E: Engine) {
      const s: { stars: any[]; p: any[]; txt: HTMLCanvasElement | null; ox: number; oy: number; cols: any[]; x0: number; x1: number } = {
        stars: makeStars(100, E.w, E.h),
        p: [] as any[],
        txt: null,
        ox: 0,
        oy: 0,
        cols: [] as any[],
        x0: 0,
        x1: 100
      };
      this.relayout(E, s);
      return s;
    },
    relayout(E: Engine, s: any) {
      const rc = E.nameRect(), str = E.nameText() || 'Your Name', pad = 24;
      const c = mk(rc.w + pad * 2, rc.h + pad * 2), x = c.getContext('2d')!;
      const fam = 'Poppins, sans-serif', fs = fitFont(x, str, rc.w * 0.98, rc.h * 0.82, fam);
      goldText(x, str, c.width / 2, c.height / 2, fs, { fam });
      s.txt = c; s.ox = rc.x - pad; s.oy = rc.y - pad; s.x1 = rc.w;
    },
    draw(E: Engine, s: any) {
      const g = E.g, w = E.w, h = E.h, t = E.t, dt = E.dt, k = E.k;
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#05030f');
      gr.addColorStop(1, '#3a1208');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      drawStars(g, s.stars, t);
      if (s.txt && t > 0.35) {
        g.drawImage(s.txt, s.ox, s.oy);
      }
      drawSparks(g, s.p, dt, k);
    }
  }
};

export class Engine {
  c: HTMLCanvasElement;
  g: CanvasRenderingContext2D;
  small: boolean;
  id: string;
  year: number;
  sfx: any;
  onReveal: any;
  yr: any;
  nr: any;
  nameText: any;
  t: number = 0;
  dt: number = 0;
  run: boolean = false;
  ptr: any = null;
  w: number = 100;
  h: number = 100;
  k: number = 1;
  st: any;
  revealed: boolean = false;

  constructor(cv: HTMLCanvasElement, o: any = {}) {
    this.c = cv;
    this.g = cv.getContext('2d')!;
    this.small = !!o.small;
    this.id = o.id || 'fireworks';
    this.year = o.year || 2027;
    this.sfx = o.sfx || (() => {});
    this.onReveal = o.onReveal || null;
    this.yr = o.yearRect || null;
    this.nr = o.nameRect || null;
    this.nameText = o.nameText || (() => 'Your Name');
    this.size();
  }

  yearRect() {
    const r = this.yr && this.yr();
    if (r && r.w > 10) return r;
    return { x: this.w * 0.08, y: this.h * 0.38, w: this.w * 0.84, h: Math.min(this.h * 0.2, this.w * 0.26) };
  }

  nameRect() {
    const r = this.nr && this.nr();
    if (r && r.w > 10) return r;
    return { x: this.w * 0.06, y: this.h * 0.2, w: this.w * 0.88, h: Math.min(this.h * 0.14, this.w * 0.2) };
  }

  size() {
    const r = this.c.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, this.small ? 1 : 2);
    this.w = Math.max(10, r.width);
    this.h = Math.max(10, r.height);
    this.k = clamp(Math.min(this.w, this.h * 0.75) / 600, 0.35, 1.4);
    this.c.width = Math.round(this.w * dpr);
    this.c.height = Math.round(this.h * dpr);
    this.g.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.st = ANIM[this.id].init(this);
    this.revealed = false;
  }

  resize() {
    const t = this.t;
    this.size();
    this.t = t;
    this.revealed = t > ANIM[this.id].reveal;
  }

  set(id: string) {
    this.id = id;
    this.t = 0;
    this.st = ANIM[id].init(this);
    this.revealed = false;
  }

  relayout() {
    const A = ANIM[this.id];
    if (A.relayout) A.relayout(this, this.st);
  }

  frame(dt: number) {
    this.dt = dt;
    this.t += dt;
    const A = ANIM[this.id];
    A.draw(this, this.st);
    if (!this.revealed && this.t >= A.reveal) {
      this.revealed = true;
      if (this.onReveal) this.onReveal();
    }
  }

  start() {
    if (this.run) return;
    this.run = true;
    const E = this;
    let last = performance.now();
    const gap = this.small ? 1000 / 24 : 0;
    function f(now: number) {
      if (!E.run) return;
      requestAnimationFrame(f);
      if (now - last < gap) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      E.frame(dt);
    }
    requestAnimationFrame(f);
  }

  stop() {
    this.run = false;
  }
}
