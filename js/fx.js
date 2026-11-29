/* Efectos visuales que reaccionan a la música.
   Cada efecto dibuja su propio fondo; el escenario hace fundidos entre efectos. */
(function(){
const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const TURQ = [79,243,220], ROSE = [255,143,207], GOLD = [246,211,142];
const rgba = (c, a) => `rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const mix = (a, b, t) => [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t];

function vgrad(ctx, h, stops){ const g = ctx.createLinearGradient(0,0,0,h); stops.forEach(([o,c]) => g.addColorStop(o,c)); return g; }
function glow(ctx, x, y, r, c, a){ const g = ctx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0, rgba(c,a)); g.addColorStop(1, rgba(c,0)); ctx.fillStyle = g; ctx.fillRect(x-r,y-r,r*2,r*2); }

/* Silueta de ciudad (Sinea) */
function skyline(w, h, seed, maxH){
  const b = []; let x = -10; let s = seed || 1;
  const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  while (x < w + 20){
    const bw = 18 + r() * 60, bh = (0.25 + r() * 0.75) * maxH * (r() < .08 ? 1.6 : 1);
    const wins = []; for (let yy = h - bh + 8; yy < h - 6; yy += 9) for (let xx = x + 4; xx < x + bw - 4; xx += 8) if (r() < .22) wins.push([xx, yy, r()]);
    b.push({x, w: bw, h: bh, spire: r() < .1, wins}); x += bw + r() * 4;
  }
  return b;
}
function drawSkyline(ctx, w, h, bs, col, winCol, lit){
  ctx.fillStyle = col;
  for (const b of bs){
    ctx.fillRect(b.x, h - b.h, b.w, b.h);
    if (b.spire){ ctx.beginPath(); ctx.moveTo(b.x + b.w/2 - 2, h - b.h); ctx.lineTo(b.x + b.w/2, h - b.h - 40); ctx.lineTo(b.x + b.w/2 + 2, h - b.h); ctx.fill(); }
  }
  if (winCol) for (const b of bs) for (const wn of b.wins){ ctx.fillStyle = rgba(winCol, (0.25 + wn[2]*0.6) * lit); ctx.fillRect(wn[0], wn[1], 3, 4); }
}

/* Silueta de fortaleza (Verdegrado) */
function fortress(w, h){
  const parts = []; const base = h * 0.78; let x = w * 0.08;
  while (x < w * 0.92){
    const tower = Math.random() < .3, tw = tower ? rnd(40, 70) : rnd(70, 140), th = tower ? rnd(h*.25, h*.42) : rnd(h*.1, h*.18);
    parts.push({x, w: tw, top: base - th, tower}); x += tw;
  }
  return {parts, base};
}
function drawFortress(ctx, w, h, f, col){
  ctx.fillStyle = col; ctx.beginPath();
  ctx.moveTo(0, h); ctx.lineTo(0, f.base + 10);
  for (const p of f.parts){
    ctx.lineTo(p.x, p.top);
    const m = 12; for (let x = p.x; x < p.x + p.w - 2; x += m){ ctx.lineTo(x, p.top); ctx.lineTo(x, p.top - 8); ctx.lineTo(x + m/2, p.top - 8); ctx.lineTo(x + m/2, p.top); }
    ctx.lineTo(p.x + p.w, p.top);
    if (p.tower){ ctx.lineTo(p.x + p.w, p.top); }
  }
  ctx.lineTo(w, f.base + 10); ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
  for (const p of f.parts) if (p.tower){ ctx.beginPath(); ctx.moveTo(p.x - 4, p.top - 8); ctx.lineTo(p.x + p.w/2, p.top - p.w*1.1); ctx.lineTo(p.x + p.w + 4, p.top - 8); ctx.fill(); }
}

function stars(n, w, h){ return Array.from({length: n}, () => ({x: Math.random()*w, y: Math.random()*h, r: Math.random()*1.4 + .2, p: Math.random()*TAU})); }
function drawStars(ctx, st, t, a, k){ for (const s of st){ const tw = .5 + .5*Math.sin(t*2 + s.p); ctx.fillStyle = `rgba(255,255,255,${(.25 + tw*.6 + a.high*.4) * k})`; ctx.fillRect(s.x, s.y, s.r, s.r); } }

const E = {};

/* 1 · Ondas de amor: cintas de luz turquesa y rosa */
E.waves = (w, h) => {
  let st = stars(140, w, h*.7), sparks = [];
  return {
    resize(W, H){ w = W; h = H; st = stars(140, w, h*.7); },
    draw(ctx, t, dt, a){
      ctx.fillStyle = vgrad(ctx, h, [[0,"#0a0726"],[.55,"#2a1452"],[1,"#11092c"]]); ctx.fillRect(0,0,w,h);
      drawStars(ctx, st, t, a, 1);
      glow(ctx, w*.5, h*.62, w*.5*(1 + a.bass*.4), [140,60,190], .25);
      ctx.globalCompositeOperation = "lighter";
      const N = 7;
      for (let i = 0; i < N; i++){
        const c = mix(TURQ, ROSE, i/(N-1)), base = h*(.38 + i*.055), amp = h*(.05 + a.bass*.11) * (1 - i*.06);
        for (const [lw, al] of [[14, .05], [5, .14], [1.6, .75]]){
          ctx.beginPath();
          for (let x = -20; x <= w + 20; x += 12){
            const y = base + Math.sin(x*.004 + t*(.6+i*.07) + i) * amp + Math.sin(x*.011 - t*1.3 + i*2) * amp*.35 * (1 + a.mid) + Math.sin(x*.0017 + t*.3) * h*.06;
            x < -10 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
          }
          ctx.strokeStyle = rgba(c, al * (.7 + a.level*.6)); ctx.lineWidth = lw; ctx.stroke();
        }
      }
      if (Math.random() < .4 + a.high*2) sparks.push({x: Math.random()*w, y: h*(.35 + Math.random()*.4), v: rnd(10, 40), l: 1, c: Math.random() < .5 ? TURQ : ROSE});
      for (const s of sparks){ s.y -= s.v*dt; s.l -= dt*.5; glow(ctx, s.x, s.y, 6 + a.high*10, s.c, s.l*.8); }
      sparks = sparks.filter(s => s.l > 0);
      ctx.globalCompositeOperation = "source-over";
    }
  };
};

/* 2 · Lluvia (suave) y lluvia de la discordia (negra) */
const rainFx = black => (w, h) => {
  let drops = [], rip = [], city = skyline(w, h, black ? 7 : 3, h*.32), flash = 0;
  const init = () => { drops = Array.from({length: Math.round(w*h/2600)}, () => ({x: Math.random()*w, y: Math.random()*h, v: rnd(500, 900), l: rnd(10, 26)})); };
  init();
  return {
    resize(W, H){ w = W; h = H; city = skyline(w, h, black ? 7 : 3, h*.32); init(); },
    draw(ctx, t, dt, a){
      ctx.fillStyle = black ? vgrad(ctx, h, [[0,"#07040f"],[.6,"#24092e"],[1,"#0b0410"]]) : vgrad(ctx, h, [[0,"#060b22"],[.6,"#17244f"],[1,"#0a0f26"]]);
      ctx.fillRect(0,0,w,h);
      if (black && a.beat) flash = 1; flash *= .9;
      if (black) glow(ctx, w*.5, h*.15, w*.7, [160,20,90], .15 + flash*.35);
      else glow(ctx, w*.5, h*.85, w*.6, TURQ, .08 + a.bass*.12);
      drawSkyline(ctx, w, h, city, black ? "#0b0613" : "#0b1230", black ? [255,90,160] : [255,214,140], black ? .4 : .9);
      const sp = .55 + a.level*1.2, wind = Math.sin(t*.3) * 60;
      ctx.lineWidth = black ? 1.6 : 1.1;
      ctx.strokeStyle = black ? "rgba(120,20,90,.75)" : "rgba(170,210,255,.45)";
            ctx.beginPath();
      for (const d of drops){
        d.y += d.v*dt*sp; d.x += wind*dt*sp*.3;
        if (d.y > h - rnd(0, h*.25)){ if (Math.random() < .25) rip.push({x: d.x, y: d.y, r: 1, l: 1}); d.y = -d.l - Math.random()*h*.3; d.x = Math.random()*w; }
        ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + wind*.02, d.y + d.l);
      }
      ctx.stroke();
      if (black){ ctx.strokeStyle = `rgba(255,70,170,${.18 + a.bass*.3})`; ctx.lineWidth = .8; ctx.stroke(); }
      for (const r of rip){ r.r += dt*40; r.l -= dt*1.6; ctx.strokeStyle = black ? `rgba(255,80,170,${r.l*.35})` : `rgba(180,230,255,${r.l*.4})`; ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r*.3, 0, 0, TAU); ctx.stroke(); }
      rip = rip.filter(r => r.l > 0).slice(-160);
      if (flash > .05){ ctx.fillStyle = `rgba(255,40,140,${flash*.12})`; ctx.fillRect(0,0,w,h); }
    }
  };
};
E.rain = rainFx(false); E.blackrain = rainFx(true);

/* 3 · Tormenta con relámpagos al ritmo */
E.storm = (w, h) => {
  let drops = [], clouds = [], bolts = [], flash = 0, cool = 0, city = skyline(w, h, 11, h*.28);
  const init = () => {
    drops = Array.from({length: Math.round(w*h/2000)}, () => ({x: Math.random()*w*1.3, y: Math.random()*h, v: rnd(900, 1400)}));
    clouds = Array.from({length: 9}, () => ({x: Math.random()*w, y: rnd(0, h*.35), r: rnd(w*.15, w*.35), v: rnd(5, 18)}));
  };
  init();
  const bolt = () => { const pts = []; let x = rnd(w*.15, w*.85), y = 0; while (y < h*rnd(.6, .9)){ pts.push([x, y]); x += rnd(-40, 40); y += rnd(15, 45); } pts.push([x, y]); return {pts, l: 1, br: Math.random() < .6 ? pts.slice(rnd(3, 6)|0).map(([px, py], i) => [px + i*rnd(-12, 18), py + i*6]) : null}; };
  return {
    resize(W, H){ w = W; h = H; init(); city = skyline(w, h, 11, h*.28); },
    draw(ctx, t, dt, a){
      ctx.fillStyle = vgrad(ctx, h, [[0,"#05040c"],[.5,"#141432"],[1,"#07060f"]]); ctx.fillRect(0,0,w,h);
      cool -= dt;
      if ((a.beat && cool <= 0 && Math.random() < .8) || Math.random() < .002){ bolts.push(bolt()); flash = 1; cool = .35; }
      if (flash > .02){ ctx.fillStyle = `rgba(200,210,255,${flash*.35})`; ctx.fillRect(0,0,w,h); }
      for (const c of clouds){ c.x += c.v*dt; if (c.x - c.r > w) c.x = -c.r; glow(ctx, c.x, c.y, c.r, flash > .1 ? [150,150,210] : [40,40,80], .55); }
      ctx.globalCompositeOperation = "lighter";
      for (const b of bolts){
        for (const [lw, col] of [[10, `rgba(140,150,255,${b.l*.15})`], [3, `rgba(200,210,255,${b.l*.6})`], [1.2, `rgba(255,255,255,${b.l})`]]){
          ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath(); b.pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
          if (b.br){ ctx.beginPath(); b.br.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); }
        }
        b.l -= dt*3;
      }
      ctx.globalCompositeOperation = "source-over";
      bolts = bolts.filter(b => b.l > 0); flash *= .86;
      drawSkyline(ctx, w, h, city, "#040309", [255,220,150], .6 + flash);
      ctx.strokeStyle = "rgba(160,170,230,.35)"; ctx.lineWidth = 1; ctx.beginPath();
      const sp = .8 + a.level;
      for (const d of drops){ d.y += d.v*dt*sp; d.x -= d.v*dt*sp*.25; if (d.y > h){ d.y = -20; d.x = Math.random()*w*1.3; } ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + 5, d.y - 20); }
      ctx.stroke();
    }
  };
};

/* 4 · Penumbra de la fortaleza: niebla y luciérnagas */
E.fog = (w, h) => {
  let f = fortress(w, h), mist = [], flies = [];
  const init = () => {
    mist = Array.from({length: 14}, () => ({x: Math.random()*w, y: rnd(h*.45, h), r: rnd(w*.15, w*.35), v: rnd(-12, 12)}));
    flies = Array.from({length: Math.round(w*h/14000)}, () => ({x: Math.random()*w, y: rnd(h*.3, h), p: Math.random()*TAU, s: rnd(.3, 1)}));
  };
  init();
  return {
    resize(W, H){ w = W; h = H; f = fortress(w, h); init(); },
    draw(ctx, t, dt, a){
      ctx.fillStyle = vgrad(ctx, h, [[0,"#0b0820"],[.5,"#2d1747"],[1,"#120a22"]]); ctx.fillRect(0,0,w,h);
      glow(ctx, w*.72, h*.22, h*.18, [230,220,255], .5); glow(ctx, w*.72, h*.22, h*.5*(1 + a.bass*.3), [170,120,230], .18);
      ctx.fillStyle = "#efe7ff"; ctx.beginPath(); ctx.arc(w*.72, h*.22, h*.06, 0, TAU); ctx.fill();
      drawFortress(ctx, w, h, f, "#0d0819");
      for (const p of f.parts) if (p.tower){ const fl = .5 + .5*Math.sin(t*3 + p.x); glow(ctx, p.x + p.w/2, p.top + 30, 14 + a.mid*20, GOLD, .5*fl + a.mid*.4); }
      ctx.globalCompositeOperation = "lighter";
      const sp = .3 + a.level;
      for (const m of mist){ m.x += m.v*dt*sp; if (m.x > w + m.r) m.x = -m.r; if (m.x < -m.r) m.x = w + m.r; glow(ctx, m.x, m.y, m.r, [120,90,170], .09 + a.bass*.05); }
      for (const fl of flies){ fl.p += dt*fl.s*(1 + a.high*3); const x = fl.x + Math.sin(fl.p)*30, y = fl.y + Math.cos(fl.p*1.3)*20; const b = .5 + .5*Math.sin(fl.p*3); glow(ctx, x, y, 8 + a.high*16, [190,255,170], .35*b + a.high*.4); }
      ctx.globalCompositeOperation = "source-over";
    }
  };
};

/* 5 · Amanecer sobre las colinas verdes */
E.dawn = (w, h) => {
  let motes = [];
  return {
    resize(W, H){ w = W; h = H; },
    draw(ctx, t, dt, a){
      const k = .5 + a.level*.5;
      ctx.fillStyle = vgrad(ctx, h, [[0,"#1d1450"],[.35,"#7a3a7f"],[.62,`rgb(${240},${140+40*k|0},${120})`],[1,"#ffd99a"]]); ctx.fillRect(0,0,w,h);
      const sx = w*.5, sy = h*.7 - a.level*h*.06;
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(t*.04);
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 24; i++){ ctx.rotate(TAU/24); ctx.fillStyle = `rgba(255,230,170,${.04 + a.mid*.06})`; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(w, -w*.05); ctx.lineTo(w, w*.05); ctx.fill(); }
      ctx.restore();
      glow(ctx, sx, sy, h*.5*(1 + a.bass*.4), [255,210,140], .55);
      ctx.fillStyle = "#fff4d6"; ctx.beginPath(); ctx.arc(sx, sy, h*.08*(1 + a.bass*.15), 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = "source-over";
      const hills = [[.74, "#3f6a4c", .4], [.82, "#2b4d3a", .7], [.9, "#18301f", 1]];
      for (const [y0, c, s] of hills){ ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, h); for (let x = 0; x <= w; x += 10) ctx.lineTo(x, h*y0 + Math.sin(x*.004*s + y0*9)*h*.04 + Math.sin(x*.013 + y0)*h*.012); ctx.lineTo(w, h); ctx.fill(); }
      if (Math.random() < .5 + a.high*3) motes.push({x: Math.random()*w, y: h, v: rnd(20, 60), l: 1});
      ctx.globalCompositeOperation = "lighter";
      for (const m of motes){ m.y -= m.v*dt*(1 + a.level); m.x += Math.sin(t + m.y*.02)*.3; m.l -= dt*.25; glow(ctx, m.x, m.y, 5, GOLD, m.l*.8); }
      ctx.globalCompositeOperation = "source-over"; motes = motes.filter(m => m.l > 0);
    }
  };
};

/* 6 · Cielo estrellado con la constelación del zorro */
const FOX = [[-.5,-.05],[-.38,-.7],[-.16,-.3],[0,-.34],[.16,-.3],[.38,-.7],[.5,-.05],[.3,.25],[0,.5],[-.3,.25],[-.5,-.05]];
E.stars = (w, h) => {
  let st = [], shoot = [];
  const init = () => { st = Array.from({length: 420}, () => ({x: rnd(-1, 1), y: rnd(-1, 1), z: Math.random()})); };
  init();
  return {
    resize(W, H){ w = W; h = H; },
    draw(ctx, t, dt, a){
      ctx.fillStyle = vgrad(ctx, h, [[0,"#03020c"],[1,"#140c35"]]); ctx.fillRect(0,0,w,h);
      glow(ctx, w*.3, h*.4, w*.5, [80,40,140], .25); glow(ctx, w*.75, h*.6, w*.4, [30,90,130], .2);
      const sp = .03 + a.level*.25, cx = w/2, cy = h/2;
      for (const s of st){
        s.z -= dt*sp; if (s.z <= .02){ s.z = 1; s.x = rnd(-1, 1); s.y = rnd(-1, 1); }
        const x = cx + s.x/s.z*w*.25, y = cy + s.y/s.z*h*.25; if (x < 0 || x > w || y < 0 || y > h) continue;
        const r = (1 - s.z)*2.2; ctx.fillStyle = `rgba(255,255,255,${(1 - s.z)*.9})`; ctx.fillRect(x, y, r, r);
      }
      const R = Math.min(w, h)*.32, fx = cx, fy = cy - R*.05, on = .35 + a.high*1.2;
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = `rgba(255,170,90,${clamp(on*.5, 0, .8)})`; ctx.lineWidth = 1.2; ctx.setLineDash([4, 6]); ctx.beginPath();
      FOX.forEach(([x, y], i) => { const px = fx + x*R + Math.sin(t*.5 + i)*2, py = fy + y*R; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }); ctx.stroke(); ctx.setLineDash([]);
      FOX.slice(0, -1).forEach(([x, y], i) => { const tw = .6 + .4*Math.sin(t*3 + i); glow(ctx, fx + x*R, fy + y*R, 10 + a.bass*14, [255,190,110], tw*on); ctx.fillStyle = "#fff"; ctx.fillRect(fx + x*R - 1.5, fy + y*R - 1.5, 3, 3); });
      [[-.18,-.05],[.18,-.05]].forEach(([x, y]) => glow(ctx, fx + x*R, fy + y*R, 8, TURQ, .7*on));
      if (a.beat || Math.random() < .005) shoot.push({x: rnd(0, w), y: rnd(0, h*.4), vx: rnd(300, 600), vy: rnd(100, 250), l: 1});
      for (const s of shoot){ s.x += s.vx*dt; s.y += s.vy*dt; s.l -= dt*1.5; const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx*.15, s.y - s.vy*.15); g.addColorStop(0, `rgba(255,255,255,${s.l})`); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx*.15, s.y - s.vy*.15); ctx.stroke(); }
      shoot = shoot.filter(s => s.l > 0);
      ctx.globalCompositeOperation = "source-over";
    }
  };
};

/* 7 · Pétalos y corazones (y hojas de otoño) */
const fallFx = autumn => (w, h) => {
  let ps = [], hearts = [], bok = [];
  const cols = autumn ? [[230,120,40],[200,70,40],[245,180,60],[160,60,30]] : [[255,170,210],[255,210,230],[250,130,190],[255,240,245]];
  const init = () => {
    ps = Array.from({length: Math.round(w*h/9000)}, () => ({x: Math.random()*w, y: Math.random()*h, r: rnd(5, 12), a: Math.random()*TAU, va: rnd(-2, 2), vy: rnd(25, 60), sw: Math.random()*TAU, c: cols[Math.random()*cols.length|0]}));
    bok = Array.from({length: 18}, () => ({x: Math.random()*w, y: Math.random()*h, r: rnd(20, 80), p: Math.random()*TAU}));
  };
  init();
  const heart = (ctx, x, y, s) => { ctx.beginPath(); ctx.moveTo(x, y + s*.3); ctx.bezierCurveTo(x - s, y - s*.4, x - s*.5, y - s, x, y - s*.45); ctx.bezierCurveTo(x + s*.5, y - s, x + s, y - s*.4, x, y + s*.3); ctx.fill(); };
  return {
    resize(W, H){ w = W; h = H; init(); },
    draw(ctx, t, dt, a){
      ctx.fillStyle = autumn ? vgrad(ctx, h, [[0,"#2a1430"],[.6,"#6b3424"],[1,"#2a140e"]]) : vgrad(ctx, h, [[0,"#1c0d34"],[.55,"#55204f"],[1,"#22102c"]]);
      ctx.fillRect(0,0,w,h);
      ctx.globalCompositeOperation = "lighter";
      for (const b of bok){ const tw = .5 + .5*Math.sin(t*.7 + b.p); glow(ctx, b.x, b.y, b.r*(1 + a.bass*.5), autumn ? GOLD : ROSE, .08*tw + a.bass*.05); }
      ctx.globalCompositeOperation = "source-over";
      const sp = .4 + a.level*1.1;
      for (const p of ps){
        p.y += p.vy*dt*sp; p.sw += dt*sp; p.x += Math.sin(p.sw)*30*dt + (autumn ? 25 : 8)*dt*sp; p.a += p.va*dt*sp;
        if (p.y > h + 20){ p.y = -20; p.x = Math.random()*w; } if (p.x > w + 20) p.x = -20;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.scale(1, .55 + .45*Math.sin(p.sw*2));
        ctx.fillStyle = rgba(p.c, .85);
        ctx.beginPath();
        if (autumn){ ctx.moveTo(0, -p.r); ctx.quadraticCurveTo(p.r, -p.r*.2, 0, p.r); ctx.quadraticCurveTo(-p.r, -p.r*.2, 0, -p.r); }
        else ctx.ellipse(0, 0, p.r, p.r*.6, 0, 0, TAU);
        ctx.fill(); ctx.restore();
      }
      if (a.beat && !autumn) for (let i = 0; i < 4; i++) hearts.push({x: w/2 + rnd(-w*.25, w*.25), y: h*.75, vx: rnd(-40, 40), vy: rnd(-140, -70), l: 1, s: rnd(10, 22)});
      for (const hh of hearts){ hh.x += hh.vx*dt; hh.y += hh.vy*dt; hh.l -= dt*.5; ctx.fillStyle = `rgba(255,120,190,${hh.l*.9})`; heart(ctx, hh.x, hh.y, hh.s); }
      hearts = hearts.filter(hh => hh.l > 0);
    }
  };
};
E.petals = fallFx(false); E.leaves = fallFx(true);

/* 8 · Luz de luna sobre el agua */
E.moon = (w, h) => {
  let st = stars(160, w, h*.6), clouds = [];
  const init = () => { clouds = Array.from({length: 5}, () => ({x: Math.random()*w, y: rnd(h*.08, h*.4), r: rnd(w*.12, w*.25), v: rnd(6, 16)})); };
  init();
  return {
    resize(W, H){ w = W; h = H; st = stars(160, w, h*.6); init(); },
    draw(ctx, t, dt, a){
      const hz = h*.66;
      ctx.fillStyle = vgrad(ctx, h, [[0,"#05061a"],[.66,"#1f2058"],[.661,"#0b0c28"],[1,"#050615"]]); ctx.fillRect(0,0,w,h);
      drawStars(ctx, st, t, a, .9);
      const mx = w*.5, my = h*.3, mr = Math.min(w, h)*.11;
      glow(ctx, mx, my, mr*4*(1 + a.bass*.5), [190,200,255], .3);
      const g = ctx.createRadialGradient(mx - mr*.3, my - mr*.3, mr*.1, mx, my, mr); g.addColorStop(0, "#fffef6"); g.addColorStop(1, "#d8d6ee");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill();
      ctx.fillStyle = "rgba(170,165,200,.35)"; [[-.3,-.2,.18],[.25,.1,.22],[-.05,.35,.12]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(mx + x*mr, my + y*mr, r*mr, 0, TAU); ctx.fill(); });
      for (const c of clouds){ c.x += c.v*dt; if (c.x - c.r > w) c.x = -c.r; glow(ctx, c.x, c.y, c.r, [60,60,110], .35); }
      ctx.globalCompositeOperation = "lighter";
      for (let y = hz + 4; y < h; y += 5){
        const k = (y - hz)/(h - hz), wid = mr*(.6 + k*2.6)*(1 + a.bass*.6)*(.6 + .4*Math.sin(y*.5 + t*3));
        ctx.fillStyle = `rgba(220,225,255,${(.5 - k*.35)*(.6 + a.mid)})`; ctx.fillRect(mx - wid/2 + Math.sin(y*.2 + t*2)*8, y, wid, 1.6);
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#04040f"; ctx.beginPath(); ctx.moveTo(0, hz); for (let x = 0; x <= w; x += 20) ctx.lineTo(x, hz - Math.abs(Math.sin(x*.01))*h*.03 - (x < w*.25 || x > w*.78 ? h*.04 : 0)); ctx.lineTo(w, hz); ctx.fill();
    }
  };
};

/* 9 · El mar al atardecer */
E.sea = (w, h) => {
  return {
    resize(W, H){ w = W; h = H; },
    draw(ctx, t, dt, a){
      const hz = h*.55;
      ctx.fillStyle = vgrad(ctx, hz, [[0,"#2b1a5c"],[.5,"#b0507e"],[1,"#ffb27a"]]); ctx.fillRect(0,0,w,hz);
      glow(ctx, w*.5, hz, h*.4*(1 + a.bass*.3), [255,190,120], .6);
      ctx.fillStyle = "#ffe3b0"; ctx.beginPath(); ctx.arc(w*.5, hz, h*.07, Math.PI, 0); ctx.fill();
      ctx.fillStyle = vgrad(ctx, h, [[0,"#3a2a6a"],[.55,"#3a2a6a"],[1,"#0c0b26"]]); ctx.fillRect(0, hz, w, h - hz);
      for (let i = 0; i < 9; i++){
        const y0 = hz + (h - hz)*(i/9)**1.5 + 4, amp = (3 + i*3)*(1 + a.bass*1.5), c = mix([90,70,150], [20,20,60], i/9);
        ctx.fillStyle = rgba(c, .9); ctx.beginPath(); ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 8) ctx.lineTo(x, y0 + Math.sin(x*(.02 - i*.0015) + t*(1 + i*.15) + i)*amp);
        ctx.lineTo(w, h); ctx.fill();
      }
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 90; i++){ const y = hz + Math.random()*(h - hz)*.8, k = (y - hz)/(h - hz), x = w*.5 + (Math.random() - .5)*w*(.08 + k*.8); ctx.fillStyle = `rgba(255,210,150,${(.6 - k*.5)*(.4 + a.high*1.5)})`; ctx.fillRect(x, y, 6 + k*20, 1.5); }
      ctx.globalCompositeOperation = "source-over";
    }
  };
};

/* 10 · Aurora boreal */
E.aurora = (w, h) => {
  let st = stars(200, w, h);
  return {
    resize(W, H){ w = W; h = H; st = stars(200, w, h); },
    draw(ctx, t, dt, a){
      ctx.fillStyle = vgrad(ctx, h, [[0,"#020414"],[1,"#0b1630"]]); ctx.fillRect(0,0,w,h);
      drawStars(ctx, st, t, a, .8);
      ctx.globalCompositeOperation = "lighter";
      const bands = [[TURQ, .28, 0], [[150,255,170], .36, 2], [[200,120,255], .22, 4]];
      for (const [c, yb, ph] of bands){
        for (let x = 0; x < w; x += 3){
          const s = a.spec ? a.spec[(x/w*80 + ph*6)|0]/255 : .5;
          const y = h*yb + Math.sin(x*.004 + t*.4 + ph)*h*.08 + Math.sin(x*.013 - t*.7)*h*.03;
          const len = h*(.12 + s*.35 + a.bass*.1);
          const g = ctx.createLinearGradient(0, y, 0, y + len); g.addColorStop(0, rgba(c, 0)); g.addColorStop(.25, rgba(c, .16 + s*.2)); g.addColorStop(1, rgba(c, 0));
          ctx.fillStyle = g; ctx.fillRect(x, y, 2.4, len);
        }
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#01030a"; ctx.beginPath(); ctx.moveTo(0, h); for (let x = 0; x <= w; x += 14) ctx.lineTo(x, h*.86 - (((x*7919)%97)/97)*h*.08 - Math.sin(x*.006)*h*.04); ctx.lineTo(w, h); ctx.fill();
    }
  };
};

/* 11 · Rosetón: espectro radial en caleidoscopio */
E.mandala = (w, h) => {
  return {
    resize(W, H){ w = W; h = H; },
    draw(ctx, t, dt, a){
      ctx.fillStyle = "rgba(10,6,30,1)"; ctx.fillRect(0,0,w,h);
      glow(ctx, w/2, h/2, Math.min(w, h)*.7, [90,40,150], .35);
      const cx = w/2, cy = h/2, R0 = Math.min(w, h)*(.12 + a.bass*.05), K = 12, n = 48;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(t*.08);
      ctx.globalCompositeOperation = "lighter";
      for (let k = 0; k < K; k++){
        ctx.save(); ctx.rotate(k*TAU/K); if (k % 2) ctx.scale(1, -1);
        for (let i = 0; i < n; i++){
          const v = a.spec ? a.spec[i*2]/255 : .4 + .3*Math.sin(t*2 + i*.3);
          const ang = i/n*TAU/K, len = Math.min(w, h)*.32*v, c = mix(TURQ, ROSE, i/n);
          ctx.strokeStyle = rgba(c, .1 + v*.32); ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(Math.cos(ang)*R0, Math.sin(ang)*R0); ctx.lineTo(Math.cos(ang)*(R0 + len), Math.sin(ang)*(R0 + len)); ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
      ctx.strokeStyle = rgba(GOLD, .6); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, R0*.9, 0, TAU); ctx.stroke();
      glow(ctx, cx, cy, R0*1.2, ROSE, .4 + a.bass*.4);
      ctx.globalCompositeOperation = "source-over";
    }
  };
};

/* 12 · Luciérnagas en el jardín */
E.fireflies = (w, h) => {
  let flies = [], grass = [];
  const init = () => {
    flies = Array.from({length: Math.round(w*h/9000)}, () => ({x: Math.random()*w, y: rnd(h*.2, h*.9), p: Math.random()*TAU, s: rnd(.3, 1.2), r: rnd(20, 60)}));
    grass = Array.from({length: Math.round(w/4)}, (_, i) => ({x: i*4 + rnd(-2, 2), hh: rnd(h*.05, h*.16), p: Math.random()*TAU}));
  };
  init();
  return {
    resize(W, H){ w = W; h = H; init(); },
    draw(ctx, t, dt, a){
      ctx.fillStyle = vgrad(ctx, h, [[0,"#040c1c"],[.7,"#12263a"],[1,"#06120e"]]); ctx.fillRect(0,0,w,h);
      glow(ctx, w*.2, h*.15, h*.25, [200,220,255], .15);
      ctx.globalCompositeOperation = "lighter";
      for (const f of flies){ f.p += dt*f.s*(.6 + a.level*2); const x = f.x + Math.cos(f.p)*f.r, y = f.y + Math.sin(f.p*1.7)*f.r*.5, b = .5 + .5*Math.sin(f.p*4); glow(ctx, x, y, 10 + a.high*18, [210,255,140], b*.5 + a.high*.3); ctx.fillStyle = `rgba(255,255,220,${b})`; ctx.fillRect(x - 1, y - 1, 2, 2); }
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = "#03100a"; ctx.lineWidth = 2; ctx.beginPath();
      for (const g of grass){ const sw = Math.sin(t*1.2 + g.p + g.x*.01)*(6 + a.bass*14); ctx.moveTo(g.x, h); ctx.quadraticCurveTo(g.x, h - g.hh*.6, g.x + sw, h - g.hh); }
      ctx.stroke();
    }
  };
};

/* 13 · Máscara del dulce engaño: espejo de camerino con el rostro de Natalia */
const MASK_IMG = new Image(); let maskReq = false;
function maskPath(ctx, s){
  // antifaz veneciano: contorno exterior + dos ojos (relleno evenodd)
  ctx.beginPath();
  ctx.moveTo(-s, -s*.05);
  ctx.bezierCurveTo(-s*.95, -s*.55, -s*.4, -s*.5, 0, -s*.22);
  ctx.bezierCurveTo(s*.4, -s*.5, s*.95, -s*.55, s, -s*.05);
  ctx.bezierCurveTo(s*.92, s*.35, s*.45, s*.42, s*.12, s*.18);
  ctx.quadraticCurveTo(0, s*.08, -s*.12, s*.18);
  ctx.bezierCurveTo(-s*.45, s*.42, -s*.92, s*.35, -s, -s*.05);
  ctx.closePath();
  for (const d of [-1, 1]){ ctx.moveTo(d*s*.16, -s*.02); ctx.bezierCurveTo(d*s*.25, -s*.22, d*s*.62, -s*.2, d*s*.7, -s*.02); ctx.bezierCurveTo(d*s*.6, s*.12, d*s*.26, s*.12, d*s*.16, -s*.02); }
}
function drawMask(ctx, x, y, s, rot, a, glowK){
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.shadowColor = `rgba(255,200,120,${.5*glowK})`; ctx.shadowBlur = 24*glowK;
  maskPath(ctx, s);
  const g = ctx.createLinearGradient(-s, -s*.5, s, s*.4); g.addColorStop(0, `rgba(255,250,240,${a})`); g.addColorStop(.5, `rgba(240,225,205,${a})`); g.addColorStop(1, `rgba(255,245,230,${a})`);
  ctx.fillStyle = g; ctx.fill("evenodd"); ctx.shadowBlur = 0;
  ctx.lineWidth = Math.max(1.2, s*.035); ctx.strokeStyle = `rgba(232,186,96,${a})`; ctx.stroke();
  // filigrana y notas
  ctx.strokeStyle = `rgba(200,150,70,${a*.8})`; ctx.lineWidth = Math.max(.8, s*.015);
  for (const d of [-1, 1]){ ctx.beginPath(); ctx.moveTo(d*s*.78, s*.05); ctx.bezierCurveTo(d*s*.9, s*.25, d*s*.55, s*.3, d*s*.6, s*.12); ctx.stroke(); }
  ctx.fillStyle = `rgba(90,60,40,${a*.75})`; ctx.font = `${Math.max(8, s*.16)}px serif`; ctx.textAlign = "center";
  ctx.fillText("♪", -s*.42, -s*.27); ctx.fillText("♫", s*.45, -s*.26); ctx.fillText("♪", s*.8, s*.18);
  // joyas
  [[-.86, -.22, [230,60,120]], [-.74, -.3, [40,200,190]], [-.8, -.12, [170,110,220]]].forEach(([jx, jy, c]) => { ctx.fillStyle = rgba(c, a); ctx.beginPath(); ctx.arc(jx*s, jy*s, s*.055, 0, TAU); ctx.fill(); });
  ctx.restore();
}
E.mask = (w, h) => {
  if (!maskReq){ maskReq = true; MASK_IMG.src = "img/fx/natalia-mask.jpg"; }
  let dust = [], notes = [], ghosts = [], warp = 0;
  const init = () => {
    dust = Array.from({length: Math.round(w*h/5000)}, () => ({x: Math.random()*w, y: Math.random()*h, v: rnd(10, 35), r: rnd(.6, 2), p: Math.random()*TAU}));
    ghosts = Array.from({length: 5}, (_, i) => ({ang: i/5*TAU, rad: rnd(.36, .46), s: rnd(.07, .11), sp: rnd(.08, .16)*(i % 2 ? 1 : -1), rot: rnd(-.4, .4)}));
  };
  init();
  return {
    resize(W, H){ w = W; h = H; init(); },
    draw(ctx, t, dt, a){
      // terciopelo y telón
      ctx.fillStyle = vgrad(ctx, h, [[0,"#14030c"],[.5,"#3a0a1e"],[1,"#10030a"]]); ctx.fillRect(0,0,w,h);
      glow(ctx, w/2, h*.45, Math.min(w, h)*.75, [255,170,90], .12 + a.bass*.1);
      const cw = w*.16;
      for (const side of [0, 1]){
        for (let i = 0; i < 9; i++){
          const fx = side ? w - cw + i*cw/9 : i*cw/9, sway = Math.sin(t*.8 + i*.7)*3*(1 + a.mid*2);
          const g = ctx.createLinearGradient(fx, 0, fx + cw/9, 0); g.addColorStop(0, "#4a0716"); g.addColorStop(.5, "#9b1530"); g.addColorStop(1, "#3a0512");
          ctx.fillStyle = g; ctx.fillRect(fx + sway, 0, cw/9 + 1, h);
        }
      }
      ctx.fillStyle = vgrad(ctx, h*.12, [[0,"#7a0f26"],[1,"#3a0512"]]); ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(w,0); ctx.lineTo(w, h*.07);
      for (let x = w; x >= 0; x -= w/14) ctx.quadraticCurveTo(x - w/28, h*.13, x - w/14, h*.07); ctx.fill();
      // espejo de camerino
      const cx = w/2, cy = h*.46, ry = Math.min(h*.33, w*.3), rx = ry*.8;
      ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.clip();
      ctx.fillStyle = "#1a0d12"; ctx.fillRect(cx - rx, cy - ry, rx*2, ry*2);
      if (a.beat) warp = 1; warp *= .93;
      if (MASK_IMG.complete && MASK_IMG.naturalWidth){
        const iw = MASK_IMG.naturalWidth, ih = MASK_IMG.naturalHeight, sc = Math.max(rx*2/iw, ry*2/ih)*1.05*(1 + a.bass*.04);
        const dw = iw*sc, dh = ih*sc, dx = cx - dw*.6, dy = cy - dh*.5, slices = 36;
        for (let i = 0; i < slices; i++){
          const sy = ih*i/slices, sh = ih/slices + 1, off = Math.sin(i*.6 + t*9)*warp*rx*.12;
          ctx.drawImage(MASK_IMG, 0, sy, iw, sh, dx + off, dy + sy*sc, dw, sh*sc + 1);
        }
        ctx.fillStyle = `rgba(255,200,150,${.06 + a.high*.1})`; ctx.fillRect(cx - rx, cy - ry, rx*2, ry*2);
      } else drawMask(ctx, cx, cy, rx*.8, 0, 1, 1);
      const sh = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry); sh.addColorStop(.3, "rgba(255,255,255,0)"); sh.addColorStop(.45, `rgba(255,255,255,${.1 + warp*.2})`); sh.addColorStop(.6, "rgba(255,255,255,0)");
      ctx.fillStyle = sh; ctx.fillRect(cx - rx, cy - ry, rx*2, ry*2);
      const vg = ctx.createRadialGradient(cx, cy, ry*.55, cx, cy, ry*1.05); vg.addColorStop(0, "rgba(20,4,10,0)"); vg.addColorStop(1, "rgba(20,4,10,.75)"); ctx.fillStyle = vg; ctx.fillRect(cx - rx, cy - ry, rx*2, ry*2);
      ctx.restore();
      ctx.lineWidth = Math.max(6, ry*.07); ctx.strokeStyle = "#b8873a"; ctx.beginPath(); ctx.ellipse(cx, cy, rx + ctx.lineWidth/2, ry + ctx.lineWidth/2, 0, 0, TAU); ctx.stroke();
      ctx.lineWidth = 1.5; ctx.strokeStyle = "#f3d58a"; ctx.beginPath(); ctx.ellipse(cx, cy, rx + 2, ry + 2, 0, 0, TAU); ctx.stroke();
      // bombillas del camerino
      const nb = 18;
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < nb; i++){
        const an = i/nb*TAU, bx = cx + Math.cos(an)*(rx + ry*.16), by = cy + Math.sin(an)*(ry + ry*.16);
        const fl = .55 + .45*Math.sin(t*6 + i*1.7)*(a.high > .2 ? 1 : .3) + (a.beat ? .4 : 0);
        glow(ctx, bx, by, ry*.12*(.8 + a.bass*.6), [255,214,150], .45*fl);
        ctx.fillStyle = `rgba(255,246,220,${.6 + .4*fl})`; ctx.beginPath(); ctx.arc(bx, by, Math.max(2.5, ry*.025), 0, TAU); ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
      // máscaras fantasma que giran alrededor
      const sp = .4 + a.level*1.2;
      for (const gm of ghosts){
        gm.ang += gm.sp*dt*sp;
        const gx = cx + Math.cos(gm.ang)*w*gm.rad, gy = cy + Math.sin(gm.ang)*h*gm.rad*.9;
        if (Math.abs(gx - cx) < rx*1.15 && Math.abs(gy - cy) < ry*1.1) continue;
        drawMask(ctx, gx, gy, Math.min(w, h)*gm.s*(1 + a.bass*.25), gm.rot + Math.sin(t*.7 + gm.ang)*.25, .32 + a.mid*.35, .6);
      }
      // polvo dorado y notas
      ctx.globalCompositeOperation = "lighter";
      for (const d of dust){ d.y += d.v*dt*sp; d.x += Math.sin(t + d.p)*.3; if (d.y > h){ d.y = -5; d.x = Math.random()*w; } const tw = .5 + .5*Math.sin(t*4 + d.p); ctx.fillStyle = `rgba(255,215,140,${(.3 + tw*.6)*(.6 + a.high)})`; ctx.fillRect(d.x, d.y, d.r, d.r); }
      if (a.beat || Math.random() < .03) notes.push({x: cx + rnd(-rx, rx), y: cy + ry, v: rnd(25, 60), l: 1, c: Math.random() < .5 ? "♪" : "♫", s: rnd(14, 26)});
      ctx.textAlign = "center";
      for (const n of notes){ n.y -= n.v*dt*sp; n.x += Math.sin(t*2 + n.y*.03)*.6; n.l -= dt*.3; ctx.font = `${n.s}px serif`; ctx.fillStyle = `rgba(255,214,150,${n.l*.8})`; ctx.fillText(n.c, n.x, n.y); }
      notes = notes.filter(n => n.l > 0);
      ctx.globalCompositeOperation = "source-over";
    }
  };
};

/* 14 · Espejismos dibujados: dibujo a lápiz que se traza solo y tiembla como un espejismo */
E.sketch = (w, h) => {
  let paper = document.createElement("canvas"), pc, strokes = [], cur = null, dust = [], fadeT = 0, seq = 0;
  const PAPER = "#ddd4c5";
  const mk = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    paper.width = w*dpr; paper.height = h*dpr; pc = paper.getContext("2d"); pc.setTransform(dpr, 0, 0, dpr, 0, 0);
    pc.fillStyle = PAPER; pc.fillRect(0, 0, w, h);
    pc.strokeStyle = "rgba(90,120,170,.18)"; pc.lineWidth = 1;
    for (let y = h*.12; y < h; y += 26){ pc.beginPath(); pc.moveTo(0, y); pc.lineTo(w, y); pc.stroke(); }
    pc.strokeStyle = "rgba(200,80,90,.25)"; pc.beginPath(); pc.moveTo(w*.08, 0); pc.lineTo(w*.08, h); pc.stroke();
    strokes = []; cur = null;
  };
  // figuras: cada una es una lista de trazos (puntos normalizados)
  const ell = (cx, cy, rx, ry, a0 = 0, a1 = TAU) => Array.from({length: 40}, (_, i) => { const a = a0 + (a1 - a0)*i/39; return [cx + Math.cos(a)*rx, cy + Math.sin(a)*ry]; });
  const steam = (x, y) => Array.from({length: 30}, (_, i) => [x + Math.sin(i*.5)*.03, y - i*.012]);
  const SHAPES = [
    () => [ell(-.25, .25, .12, .035), ell(-.25, .25, .1, .1, 0, Math.PI), ell(-.12, .3, .04, .04, -1.3, 1.3), steam(-.27, .17), steam(-.22, .15)],
    () => [ell(.25, .25, .12, .035), ell(.25, .25, .1, .1, 0, Math.PI), ell(.38, .3, .04, .04, -1.3, 1.3)],
    () => [FOX.map(([x, y]) => [x*.26 + .05, y*.26 - .32]), ell(.005, -.33, .012, .012), ell(.095, -.33, .012, .012)],
    () => { const p = []; for (let i = 0; i <= 50; i++){ const t = i/50*TAU; p.push([.016*16*Math.sin(t)**3, -.016*(13*Math.cos(t) - 5*Math.cos(2*t) - 2*Math.cos(3*t) - Math.cos(4*t)) - .05]); } return [p]; },
    () => [[[-.55, .42], [.55, .42]], [[-.45, .42], [-.45, .75]], [[.45, .42], [.45, .75]]],
    () => [[[-.7, -.6], [-.7, .1], [-.35, .1], [-.35, -.6], [-.7, -.6]], [[-.525, -.6], [-.525, .1]], [[-.7, -.25], [-.35, -.25]]],
    () => { const p = []; let x = rnd(-.6, .2), y = rnd(-.5, .4); for (let i = 0; i < 60; i++){ x += Math.cos(i*.4 + seq)*.03; y += Math.sin(i*.33 + seq*1.3)*.025; p.push([x, y]); } return [p]; }
  ];
  const nextShape = () => { const s = SHAPES[seq++ % SHAPES.length](); for (const pts of s) strokes.push({pts, i: 0}); };
  mk();
  return {
    resize(W, H){ w = W; h = H; mk(); },
    draw(ctx, t, dt, a){
      const R = Math.min(w, h)*.9, cx = w*.55, cy = h*.46, sp = (14 + a.level*60)*dt;
      if (!cur){ if (!strokes.length) nextShape(); cur = strokes.shift(); }
      // trazar con lápiz
      pc.lineCap = "round"; pc.lineJoin = "round";
      let n = Math.max(1, sp|0);
      while (cur && n-- > 0){
        const p = cur.pts;
        if (cur.i >= p.length - 1){ cur = strokes.shift() || null; if (!cur) break; continue; }
        const [x0, y0] = p[cur.i], [x1, y1] = p[cur.i + 1]; cur.i++;
        for (let k = 0; k < 2; k++){
          pc.strokeStyle = `rgba(40,38,48,${.35 + Math.random()*.35})`; pc.lineWidth = .8 + Math.random()*1.2;
          pc.beginPath(); pc.moveTo(cx + x0*R + rnd(-1, 1), cy + y0*R + rnd(-1, 1)); pc.lineTo(cx + x1*R + rnd(-1, 1), cy + y1*R + rnd(-1, 1)); pc.stroke();
        }
      }
      // el color se filtra al papel con el ritmo
      if (a.beat){
        const c = [[255,120,170],[255,200,90],[120,190,255],[120,220,180]][Math.random()*4|0], x = cx + rnd(-.6, .6)*R*.6, y = cy + rnd(-.4, .4)*R*.5, r = rnd(40, 110);
        pc.globalCompositeOperation = "multiply"; const g = pc.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(c, .35)); g.addColorStop(1, rgba(c, 0)); pc.fillStyle = g; pc.fillRect(x - r, y - r, r*2, r*2); pc.globalCompositeOperation = "source-over";
      }
      // cada tanto el dibujo se desvanece como tiza y vuelve a empezar
      fadeT += dt;
      if (fadeT > 26){
        pc.fillStyle = "rgba(221,212,197,.06)"; pc.fillRect(0, 0, w, h);
        if (Math.random() < .6) dust.push({x: cx + rnd(-R*.5, R*.5), y: cy + rnd(-R*.3, R*.4), vy: rnd(10, 40), l: 1});
        if (fadeT > 30){ fadeT = 0; mk(); }
      }
      // espejismo: el papel ondula en franjas horizontales
      ctx.fillStyle = PAPER; ctx.fillRect(0, 0, w, h);
      const sl = 48, amp = 1.5 + a.bass*9, sw = paper.width, sh = paper.height;
      for (let i = 0; i < sl; i++){
        const y = h*i/sl, hh = h/sl + 1, off = Math.sin(i*.45 + t*2.2)*amp;
        ctx.drawImage(paper, 0, sh*i/sl, sw, sh/sl + 1, off, y, w, hh);
      }
      for (const d of dust){ d.y += d.vy*dt; d.l -= dt*.6; ctx.fillStyle = `rgba(250,248,240,${d.l})`; ctx.fillRect(d.x, d.y, 2, 2); }
      dust = dust.filter(d => d.l > 0);
      // punta del lápiz
      if (cur && cur.pts[cur.i]){ const [px, py] = cur.pts[cur.i]; glow(ctx, cx + px*R, cy + py*R, 18 + a.high*20, [255,190,120], .5); }
      const vg = ctx.createRadialGradient(w/2, h/2, Math.min(w, h)*.35, w/2, h/2, Math.max(w, h)*.75); vg.addColorStop(0, "rgba(30,20,40,0)"); vg.addColorStop(1, "rgba(30,20,40,.7)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
    }
  };
};

/* Motor con fundidos */
class Stage {
  constructor(canvas){
    this.c = canvas; this.ctx = canvas.getContext("2d"); this.cur = null; this.old = null; this.fade = 1; this.name = null;
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(canvas); this.resize();
  }
  resize(){
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5), r = this.c.getBoundingClientRect();
    this.w = Math.max(1, r.width); this.h = Math.max(1, r.height);
    this.c.width = this.w*dpr; this.c.height = this.h*dpr; this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (this.cur) this.cur.resize(this.w, this.h); if (this.old) this.old.resize(this.w, this.h);
  }
  set(name){
    if (name === this.name || !E[name]) return;
    this.old = this.cur; this.cur = E[name](this.w, this.h); this.name = name; this.fade = this.old ? 0 : 1;
  }
  draw(t, dt, a){
    if (!this.cur) return;
    const ctx = this.ctx;
    if (this.old && this.fade < 1){
      ctx.globalAlpha = 1; this.old.draw(ctx, t, dt, a);
      this.fade = Math.min(1, this.fade + dt/1.4); ctx.globalAlpha = this.fade;
      this.cur.draw(ctx, t, dt, a); ctx.globalAlpha = 1;
      if (this.fade >= 1) this.old = null;
    } else this.cur.draw(ctx, t, dt, a);
  }
}

/* Cielo de la página: cintas transparentes sobre la imagen de fondo */
class Sky {
  constructor(canvas){
    this.c = canvas; this.ctx = canvas.getContext("2d"); this.tint = [TURQ, ROSE]; this.tgt = [TURQ, ROSE]; this.motes = [];
    addEventListener("resize", () => this.resize()); this.resize();
  }
  resize(){ const dpr = Math.min(devicePixelRatio || 1, 1.25); this.w = innerWidth; this.h = innerHeight; this.c.width = this.w*dpr; this.c.height = this.h*dpr; this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0); this.st = stars(110, this.w, this.h*.6); }
  setTint(a, b){ this.tgt = [a, b]; }
  draw(t, dt, a, scrollK){
    const ctx = this.ctx, w = this.w, h = this.h;
    this.tint = this.tint.map((c, i) => mix(c, this.tgt[i], Math.min(1, dt*1.5)));
    ctx.clearRect(0, 0, w, h);
    drawStars(ctx, this.st, t, a, .6);
    ctx.globalCompositeOperation = "lighter";
    const N = 5, yo = h*(.52 - scrollK*.25);
    for (let i = 0; i < N; i++){
      const c = mix(this.tint[0], this.tint[1], i/(N-1)), base = yo + i*h*.05, amp = h*(.05 + a.bass*.09);
      for (const [lw, al] of [[18, .035], [6, .09], [1.6, .55]]){
        ctx.beginPath();
        for (let x = -20; x <= w + 20; x += 14){
          const y = base + Math.sin(x*.0035 + t*(.35 + i*.05) + i*1.3)*amp + Math.sin(x*.009 - t*.8 + i)*amp*.35*(1 + a.mid) + Math.sin(x*.0012 + t*.2)*h*.08;
          x < -10 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.strokeStyle = rgba(c, al*(.75 + a.level*.8)); ctx.lineWidth = lw; ctx.stroke();
      }
    }
    if (Math.random() < .25 + a.high) this.motes.push({x: Math.random()*w, y: h*(.4 + Math.random()*.5), v: rnd(8, 30), l: 1, c: Math.random() < .5 ? this.tint[0] : this.tint[1]});
    for (const m of this.motes){ m.y -= m.v*dt; m.l -= dt*.35; glow(ctx, m.x, m.y, 5 + a.high*8, m.c, m.l*.7); }
    this.motes = this.motes.filter(m => m.l > 0).slice(-140);
    ctx.globalCompositeOperation = "source-over";
  }
}

/* Paletas para teñir el cielo según el efecto */
const TINTS = {waves: [TURQ, ROSE], rain: [[120,170,255],[160,220,255]], blackrain: [[255,60,150],[120,20,90]], storm: [[170,180,255],[255,255,255]], fog: [[170,120,230],[246,211,142]], dawn: [[255,200,120],[255,140,170]], stars: [[255,190,110],[140,200,255]], petals: [ROSE, [255,220,235]], moon: [[200,210,255],[255,255,255]], sea: [[255,180,120],[120,110,220]], aurora: [TURQ, [180,120,255]], mandala: [TURQ, ROSE], leaves: [[240,150,60],[255,210,120]], fireflies: [[200,255,140],[120,220,200]], mask: [[255,200,120],[220,50,90]], sketch: [[230,220,200],[255,150,190]]};

window.FX = {Stage, Sky, names: Object.keys(E), TINTS};
})();
