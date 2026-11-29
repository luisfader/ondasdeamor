/* Ondas de amor · página oficial */
(function(){
const D = window.OA, T = window.I18N, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const LIT = "https://luisfader.github.io/litmir/", POD = "https://luisfader.github.io/podcasts/";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const store = {get(k, d){ try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch(e){ return d; } }, set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }};
const fmt = s => !isFinite(s) ? "0:00" : `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2, "0")}`;

let lang = (() => {
  const q = new URLSearchParams(location.search).get("lang"), h = (location.hash.match(/^#\/(ru|es|it)\b/) || [])[1];
  if (h) return h; if (T[q]) return q; const s = store.get("oa-lang"); if (T[s]) return s;
  const n = (navigator.language || "es").slice(0, 2); return T[n] ? n : "es";
})();
let L = T[lang];

/* ---------- Música: elección de efectos ---------- */
const RULES = [
  [/tormenta|controcorrente|сражени|гроза/, "storm"],
  [/^cade la pioggia$|^дождь$|^la pioggia$|разлад|discord/, "blackrain"],
  [/lluvia|pioggia|дожд/, "rain"],
  [/luna|луной|лун[аы]/, "moon"],
  [/к морю|\bmare\b|acequia/, "sea"],
  [/осень|autunno|otoño/, "leaves"],
  [/fortezza|крепост|penombra|полумрак|segreto verde|зелёная тайна|misterio|русалка/, "fog"],
  [/verdegrad|inno|гимн|доброе утро|улыба|улыбн|alba|amanecer/, "dawn"],
  [/вселенн|destino|судьб|profondit|глубина|stelle|звёзд|noche/, "stars"],
  [/onde d'amore|волны|ondas/, "waves"],
  [/quaderno|тетрад|ricordi|помнишь|te conozco|это не прощание/, "fireflies"],
  [/mi senti|слышишь|золотая нить|город без улыбок/, "aurora"],
  [/tocco|прикосновение|три ноты|due parole|звон/, "mandala"],
  [/нарисованн|мгновени|momenti/, "stars"],
  [/весна|primavera/, "dawn"],
  [/огн[яеи]|fuoco|fuego/, "fireflies"],
  [/маск|maschera|máscara/, "fog"],
  [/одиночеств|solitud/, "moon"],
  [/боль|dolor/, "rain"],
  [/твоих нот|четыре руки/, "mandala"],
  [/caricias|abrazos|bella con te|столько любви|я твоя|olvidar|ciao, amore|подарок|no pudo|танцуй|одно сердце/, "petals"]
];
const POOL = {A: ["petals","waves","stars","fireflies"], L: ["rain","moon","sea"], F: ["storm","mandala"], M: ["fog","aurora","fireflies"], E: ["dawn","sea","waves"]};
function assignFx(list){
  let prev = null;
  for (const t of list){
    if (t.fx){ prev = t.fx; continue; }
    const s = (t.t || "").toLowerCase(); let f = null;
    for (const [re, name] of RULES) if (re.test(s)){ f = name; break; }
    if (!f || f === prev){ const p = POOL[t.m] || POOL.A; f = p.find(x => x !== prev && x !== f) || p[0]; }
    t.fx = f; prev = f;
  }
}
const MUSIC = {};
for (const lg of Object.keys(D.music)){
  for (const d of D.music[lg]){ for (const t of d.tracks) t.cover = d.cover, t.disc = d.name; assignFx(d.tracks); }
  MUSIC[lg] = D.music[lg];
}

/* ---------- Audio y análisis ---------- */
const audio = $("#audio");
let actx = null, an = null, spec = new Uint8Array(128), cur = null, curList = [], curIdx = -1, discIdx = 0, fxOverride = null, silentSince = 0, synthetic = false, triedNoCors = false;
const A = {bass: 0, mid: 0, high: 0, level: 0, beat: false, spec: null};
let bassAvg = 0, lastBeat = 0;
function ensureCtx(){
  if (actx) return;
  try {
    actx = new (window.AudioContext || window.webkitAudioContext)();
    const src = actx.createMediaElementSource(audio); an = actx.createAnalyser(); an.fftSize = 256; an.smoothingTimeConstant = .78;
    src.connect(an); an.connect(actx.destination);
  } catch(e){ an = null; }
}
function analyse(t, dt){
  const playing = !audio.paused && !audio.ended;
  let b = 0, m = 0, h = 0, l = 0;
  if (playing && an && !synthetic){
    an.getByteFrequencyData(spec);
    let sum = 0; for (let i = 0; i < 128; i++) sum += spec[i];
    if (sum === 0){ if (!silentSince) silentSince = t; if (t - silentSince > 2.5 && audio.currentTime > 2) synthetic = true; } else silentSince = 0;
    for (let i = 1; i < 7; i++) b += spec[i]; b /= 6*255;
    for (let i = 8; i < 32; i++) m += spec[i]; m /= 24*255;
    for (let i = 40; i < 96; i++) h += spec[i]; h /= 56*255;
    l = sum/(128*255);
    A.spec = spec;
  } else if (playing){
    b = .35 + .3*Math.pow(Math.max(0, Math.sin(t*3.6)), 6) + .1*Math.sin(t*.7); m = .3 + .15*Math.sin(t*1.9); h = .15 + .12*Math.sin(t*5.3); l = .35;
    for (let i = 0; i < 128; i++) spec[i] = 255*Math.max(0, (.6 - i/200) + .25*Math.sin(t*3 + i*.4))*(.6 + b); A.spec = spec;
  } else A.spec = null;
  const k = Math.min(1, dt*12);
  A.bass += (b - A.bass)*k; A.mid += (m - A.mid)*k; A.high += (h - A.high)*k; A.level += (l - A.level)*k;
  bassAvg += (b - bassAvg)*Math.min(1, dt*2);
  A.beat = playing && b > bassAvg*1.18 && b > .32 && t - lastBeat > .28; if (A.beat) lastBeat = t;
}

/* ---------- Escena y cielo ---------- */
const sky = new FX.Sky($("#sky")), stage = new FX.Stage($("#stageCanvas"));
stage.set("waves");
let stageVisible = false, last = performance.now();
new IntersectionObserver(es => { stageVisible = es[0].isIntersecting; updateMini(); }, {threshold: .15}).observe($("#stage"));
function loop(now){
  const dt = Math.min(.05, (now - last)/1000); last = now; const t = now/1000;
  analyse(t, dt);
  if (!document.hidden){
    const sk = Math.min(1, scrollY/innerHeight);
    sky.draw(t, dt, A, sk);
    if (stageVisible || $("#stage").classList.contains("full")) stage.draw(t, dt, A);
    if (cur && $("#stage").classList.contains("show-lyrics")) syncLyrics();
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

function setFx(name){
  stage.set(name);
  $("#fxName").textContent = "✦ " + (L.fx[name] || name);
  const tn = FX.TINTS[name]; if (tn) sky.setTint(tn[0], tn[1]);
  const acc = tn ? tn[0] : [79,243,220]; document.documentElement.style.setProperty("--accent", `rgb(${acc.join(",")})`);
}
$("#stage").addEventListener("click", e => { if (e.target.closest("button,.bar,.lyrics")) return; cycleFx(); });
$("#fxNext").onclick = cycleFx;
function cycleFx(){ const n = FX.names, i = n.indexOf(stage.name); fxOverride = n[(i + 1) % n.length]; setFx(fxOverride); }

/* ---------- Reproductor ---------- */
function play(list, i){
  ensureCtx(); if (actx && actx.state === "suspended") actx.resume();
  curList = list; curIdx = i; cur = list[i]; fxOverride = null; synthetic = false; silentSince = 0; triedNoCors = false;
  if (!audio.hasAttribute("crossorigin")) audio.setAttribute("crossorigin", "anonymous");
  audio.src = cur.src; audio.play().catch(() => {});
  setFx(cur.fx || "waves");
  $("#nowT").textContent = cur.t; $("#nowS").textContent = cur.s ? `${cur.disc} · ${cur.s}` : cur.disc;
  $("#miniT").textContent = cur.t; $("#miniS").textContent = cur.disc; $("#miniCover").src = cur.cover;
  loadLyrics(cur);
  markTrack();
  if ("mediaSession" in navigator){
    try { navigator.mediaSession.metadata = new MediaMetadata({title: cur.t, artist: "Luis Fader", album: cur.disc, artwork: [{src: new URL(cur.cover, location.href).href, sizes: "640x640", type: "image/jpeg"}]});
    navigator.mediaSession.setActionHandler("nexttrack", next); navigator.mediaSession.setActionHandler("previoustrack", prev); } catch(e){}
  }
  updateMini();
}
function toggle(){
  if (!cur){ const d = MUSIC[lang][discIdx]; return play(d.tracks, 0); }
  if (audio.paused){ if (actx) actx.resume(); audio.play().catch(() => {}); } else audio.pause();
}
function next(){
  if (!cur) return toggle();
  if (curIdx + 1 < curList.length) return play(curList, curIdx + 1);
  const ds = MUSIC[lang], di = ds.findIndex(d => d.tracks === curList);
  if (di >= 0){ const nd = (di + 1) % ds.length; if (nd !== di){ discIdx = nd; renderDisc(); } return play(ds[nd].tracks, 0); }
  play(curList, 0);
}
function prev(){ if (!cur) return toggle(); if (audio.currentTime > 4) audio.currentTime = 0; else play(curList, Math.max(0, curIdx - 1)); }
audio.addEventListener("ended", next);
audio.addEventListener("error", () => {
  if (cur && audio.hasAttribute("crossorigin") && !triedNoCors){ triedNoCors = true; synthetic = true; const ct = audio.currentTime; audio.removeAttribute("crossorigin"); audio.src = cur.src; audio.currentTime = ct; audio.play().catch(() => {}); }
});
const playState = () => { const p = !audio.paused; document.body.classList.toggle("playing", p); $("#playBtn").classList.toggle("playing", p); updateMini(); };
audio.addEventListener("play", playState); audio.addEventListener("pause", playState);
audio.addEventListener("timeupdate", () => {
  const p = audio.duration ? audio.currentTime/audio.duration*100 : 0;
  $("#barFill").style.width = p + "%"; $("#miniFill").style.width = p + "%";
  $("#tCur").textContent = fmt(audio.currentTime); $("#tDur").textContent = fmt(audio.duration);
});
$("#bar").addEventListener("click", e => { if (!audio.duration) return; const r = e.currentTarget.getBoundingClientRect(); audio.currentTime = (e.clientX - r.left)/r.width*audio.duration; });
$("#playBtn").onclick = toggle; $("#nextBtn").onclick = next; $("#prevBtn").onclick = prev;
$("#miniPlay").onclick = toggle; $("#miniNext").onclick = next; $("#miniGo").onclick = () => $("#musica").scrollIntoView({behavior: "smooth"});
$("#heroPlay").onclick = () => { if (!cur) play(MUSIC[lang][0].tracks, 0); else toggle(); };
$("#immersive").onclick = () => {
  const s = $("#stage"), on = !s.classList.contains("full"); s.classList.toggle("full", on); document.body.classList.toggle("locked", on);
  if (on && s.requestFullscreen) s.requestFullscreen().catch(() => {}); else if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
};
document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement){ $("#stage").classList.remove("full"); if (!$("#reader").hidden || !$("#bookModal").hidden) return; document.body.classList.remove("locked"); } });
function updateMini(){ $("#mini").hidden = !cur || (stageVisible && $("#reader").hidden); $("#miniPlay").classList.toggle("playing", !audio.paused); }

/* Letras: avanzan en proporción al tiempo de la canción */
let lyr = [], lyrIdx = -1;
async function loadLyrics(t){
  lyr = []; lyrIdx = -1; $("#lyricsInner").innerHTML = ""; $("#lyricsBtn").hidden = !t.ly;
  if (!t.ly){ $("#stage").classList.remove("show-lyrics"); return; }
  try {
    const txt = await (await fetch(t.ly)).text(); if (cur !== t) return;
    const lines = txt.replace(/\r/g, "").split("\n").map(s => s.trim());
    while (lines.length && !lines[lines.length - 1]) lines.pop();
    let w = 0; lyr = lines.map(s => { const o = {s, w: s ? 1 + s.length/40 : .6, at: w}; w += o.w; return o; }); lyr.total = w;
    $("#lyricsInner").innerHTML = lyr.map(o => o.s ? `<p>${esc(o.s)}</p>` : `<p class="gap"></p>`).join("");
    if (store.get("oa-lyrics", true)) $("#stage").classList.add("show-lyrics");
    $("#lyricsBtn").classList.toggle("on", $("#stage").classList.contains("show-lyrics"));
  } catch(e){ $("#lyricsBtn").hidden = true; }
}
function syncLyrics(){
  if (!lyr.length || !audio.duration) return;
  const start = audio.duration*.07, span = audio.duration*.86, pos = (audio.currentTime - start)/span*lyr.total;
  let i = 0; for (let k = 0; k < lyr.length; k++) if (lyr[k].at <= pos) i = k;
  while (i > 0 && !lyr[i].s) i--;
  if (i === lyrIdx) return; lyrIdx = i;
  const ps = $$("#lyricsInner p"); ps.forEach((p, k) => p.classList.toggle("cur", k === i));
  const el = ps[i]; if (el) $("#lyricsInner").style.transform = `translateY(${-(el.offsetTop + el.offsetHeight/2)}px)`;
}
$("#lyricsBtn").onclick = () => { const on = $("#stage").classList.toggle("show-lyrics"); store.set("oa-lyrics", on); $("#lyricsBtn").classList.toggle("on", on); lyrIdx = -1; };

/* ---------- Pintar la página ---------- */
function render(){
  L = T[lang]; document.documentElement.lang = L.htmlLang; store.set("oa-lang", lang);
  document.title = `${L.title} · ${L.author}`;
  $$("[data-t]").forEach(el => { const v = L[el.dataset.t]; if (v != null) el.innerHTML = v; });
  $$("#langs button").forEach(b => b.classList.toggle("on", b.dataset.lang === lang));
  $("#bgimg").style.backgroundImage = `url(img/bg/${lang}.jpg)`;
  splitTitle();
  $("#heroBy").textContent = L.author + " · " + ({ru: "музыка Луиса Фадера", es: "música de Luis Fader", it: "musica di Luis Fader"})[lang];
  $("#storyText").innerHTML = L.story.map(p => `<p>${esc(p)}</p>`).join("");
  $("#storyQuote").innerHTML = `<span>«${esc(L.quote)}»</span><small>${esc(L.quoteBy)}</small>`;
  const others = ["ru","es","it"].filter(x => x !== lang);
  $("#twins").innerHTML = `<span>${esc(L.twinsLabel)}</span>` + others.map(x => `<button data-lang="${x}">${esc(T[x].title)} <small>(${esc(L.langName[x])})</small></button>`).join("");
  $("#footTitle").textContent = L.title;
  $("#footMusic").href = "https://luisfader.github.io/luisfadermusica/?lang=" + lang + L.musicSite;
  renderShelf(); discIdx = 0; renderDiscs(); renderDisc(); renderChars(); renderGallery();
  if (cur) setFx(fxOverride || cur.fx); else $("#fxName").textContent = "✦ " + L.fx.waves;
  if (!cur){ $("#nowT").textContent = MUSIC[lang][0].tracks[0].t; $("#nowS").textContent = MUSIC[lang][0].name; }
  observeReveal();
}

let titleTimer;
function splitTitle(){
  const h = $("#heroTitle"), chars = [...L.title]; clearTimeout(titleTimer);
  h.classList.remove("done"); h.classList.add("split");
  h.innerHTML = chars.map((c, i) => c === " " ? " " : `<span class="ch" style="animation-delay:${.5 + i*.07}s">${esc(c)}</span>`).join("");
  requestAnimationFrame(() => {
    const cs = [...h.querySelectorAll(".ch")]; if (!cs.length) return;
    const x0 = Math.min(...cs.map(c => c.offsetLeft)), W = Math.max(...cs.map(c => c.offsetLeft + c.offsetWidth)) - x0;
    h.style.setProperty("--W", W*2.2 + "px"); cs.forEach(c => c.style.backgroundPosition = `${-(c.offsetLeft - x0)}px 0`);
  });
  titleTimer = setTimeout(() => { h.classList.remove("split"); h.classList.add("done"); h.textContent = L.title; }, (.5 + chars.length*.07 + 1.3)*1000);
}
function renderShelf(){
  const ns = D.novels[lang], one = ns.length === 1;
  $("#shelf").className = "shelf" + (one ? " one" : ns.length < 4 ? " few" : "");
  const badges = n => `${n.wip ? `<span class="badge wip">${esc(L.wip)}</span>` : ""}${n.gamebook ? `<span class="badge game">${esc(L.gamebook)}</span>` : ""}<span class="badge">${esc(n.rating)}</span>`;
  if (one){
    const n = ns[0], p = store.get("oa-prog-" + n.slug, 0);
    $("#shelf").innerHTML = `<article class="feature reveal">
      <div class="card" data-slug="${n.slug}" tabindex="0"><div class="cv"><img src="${n.cover}" alt="${esc(n.title)}"></div><div class="shine"></div></div>
      <div class="f-info"><div class="bmeta">${badges(n)}<span class="badge">${n.chapters.length} ${esc(L.chapters)}</span>${n.stars ? `<span class="badge">${"★".repeat(Math.round(n.stars))}</span>` : ""}</div>
        <h3>${esc(n.title)}</h3><div class="g">${esc(n.genre)}</div>
        <div class="bdesc">${n.desc.split("\n").map(s => `<p>${esc(s)}</p>`).join("")}</div>
        <div class="bact"><a class="btn primary" href="#/${lang}/leer/${n.slug}/${p || 1}">${esc(p > 1 ? L.cont + " · " + L.chapter + " " + p : L.readStart)}</a><a class="btn ghost" href="#/${lang}/libro/${n.slug}">${esc(L.toc)}</a></div>
      </div></article>`;
  } else {
    $("#shelf").innerHTML = ns.map((n, i) => `
    <article class="card reveal" data-slug="${n.slug}" tabindex="0" style="transition-delay:${(i % 4)*.08}s">
      <div class="cv"><img src="${n.cover}" alt="${esc(n.title)}" loading="lazy"></div>
      <div class="shine"></div>
      <div class="meta"><div class="part">${esc(L.part)} ${n.n}</div><h3>${esc(n.title.replace(/^(Волны любви|Onde d'amore( \d)?):\s*/, "") || n.title)}</h3><div class="badges">${badges(n)}</div><div class="g">${esc(n.genre)} · ${n.chapters.length} ${esc(L.chapters)}</div></div>
    </article>`).join("");
  }
  $$("#shelf .card").forEach(c => {
    c.onclick = () => go(`#/${lang}/libro/${c.dataset.slug}`);
    c.onkeydown = e => { if (e.key === "Enter") c.click(); };
    c.onmousemove = e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left)/r.width, y = (e.clientY - r.top)/r.height; c.style.transform = `rotateY(${(x - .5)*12}deg) rotateX(${(.5 - y)*10}deg) translateZ(10px)`; c.style.setProperty("--mx", x*100 + "%"); c.style.setProperty("--my", y*100 + "%"); };
    c.onmouseleave = () => { c.style.transform = ""; };
  });
}

function renderDiscs(){
  const ds = MUSIC[lang];
  $("#discs").innerHTML = ds.map((d, i) => `<button class="disc${i === discIdx ? " on" : ""}" data-i="${i}"><img src="${d.cover}" alt=""><span><b>${esc(d.name)}</b><small>${d.tracks.length} ${esc(L.tracks)}</small></span></button>`).join("");
  $$(".disc").forEach(b => b.onclick = () => { discIdx = +b.dataset.i; $$(".disc").forEach(x => x.classList.toggle("on", x === b)); renderDisc(); });
}
function renderDisc(){
  const d = MUSIC[lang][discIdx];
  $$(".disc").forEach((x, i) => x.classList.toggle("on", i === discIdx));
  $("#tracklist").innerHTML = d.tracks.map((t, i) => `<li data-i="${i}"><div class="tl-t">${esc(t.t)}</div><span class="tl-d">${esc(t.d)}</span>
    <div class="tl-s"><span class="tag ${t.v === "S" ? "S" : "i"}">${t.v === "S" ? "♪ " + esc(L.song) : "♫ " + esc(L.instr)}</span><span class="tag fx">✦ ${esc(L.fx[t.fx])}</span>${t.s ? `<span>${esc(t.s)}</span>` : ""}</div></li>`).join("");
  $$("#tracklist li").forEach(li => li.onclick = () => play(d.tracks, +li.dataset.i));
  markTrack();
}
function markTrack(){ $$("#tracklist li").forEach(li => { const t = MUSIC[lang][discIdx].tracks[+li.dataset.i]; li.classList.toggle("on", !!cur && t.src === cur.src); }); }

function renderChars(){
  $("#charGrid").innerHTML = CHARS[lang].map((c, i) => `<article class="char reveal" tabindex="0" style="transition-delay:${i*.08}s"><img src="${c.img}" alt="${esc(c.name)}" loading="lazy"><div class="ov"><div class="role">${esc(c.role)}</div><h3>${esc(c.name)}</h3><p>${esc(c.d)}</p></div></article>`).join("");
  $$(".char").forEach(c => c.onclick = () => c.classList.toggle("open"));
}
function renderGallery(){
  $("#masonry").innerHTML = D.gallery[lang].map((g, i) => `<figure class="reveal" style="transition-delay:${(i % 4)*.06}s"><img src="${g}" alt="" loading="lazy"></figure>`).join("");
  $$("#masonry figure").forEach(f => f.onclick = () => { $("#lbImg").src = f.querySelector("img").src; $("#lightbox").hidden = false; });
}
$("#lightbox").onclick = () => { $("#lightbox").hidden = true; };

let ro;
function observeReveal(){
  if (!ro) ro = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add("in"); ro.unobserve(e.target); } }), {threshold: .12, rootMargin: "0px 0px -6% 0px"});
  $$(".reveal:not(.in)").forEach(el => ro.observe(el));
}

/* Cambiar idioma */
document.addEventListener("click", e => {
  const b = e.target.closest("[data-lang]"); if (!b) return;
  const nl = b.dataset.lang; if (nl === lang) return;
  lang = nl; render(); history.replaceState(null, "", `#/${lang}`);
  if (b.closest(".twins")) scrollTo({top: 0, behavior: "smooth"});
});
/* Menú */
$("#burger").onclick = () => document.body.classList.toggle("menu-open");
$$("#menu a, .cta a[href^='#'], [data-home]").forEach(a => a.addEventListener("click", e => {
  e.preventDefault(); document.body.classList.remove("menu-open");
  const id = a.getAttribute("href"); if (id === "#") scrollTo({top: 0, behavior: "smooth"}); else $(id).scrollIntoView({behavior: "smooth"});
}));
addEventListener("scroll", () => document.body.classList.toggle("scrolled", scrollY > 40), {passive: true});

/* ---------- Rutas: ficha y lector ---------- */
const novel = slug => Object.values(D.novels).flat().find(n => n.slug === slug);
function go(h){ if (location.hash === h) route(); else location.hash = h; }
function closeAll(){ $("#bookModal").hidden = true; $("#reader").hidden = true; document.body.classList.remove("locked", "reader-open"); updateMini(); }
function route(){
  const m = location.hash.match(/^#\/(ru|es|it)(?:\/(libro|leer)\/([a-z0-9-]+)(?:\/(\d+))?)?/);
  if (!m){ closeAll(); return; }
  if (m[1] !== lang){ lang = m[1]; render(); }
  if (!m[2]){ closeAll(); return; }
  const n = novel(m[3]); if (!n){ closeAll(); return; }
  if (m[2] === "libro"){ $("#reader").hidden = true; document.body.classList.remove("reader-open"); openBook(n); }
  else { $("#bookModal").hidden = true; openReader(n, Math.max(1, Math.min(n.chapters.length, +(m[4] || 1)))); }
}
addEventListener("hashchange", route);
function back(){ if (history.length > 1 && sessionStorage.getItem("oa-nav")) history.back(); else go(`#/${lang}`); }
addEventListener("hashchange", () => sessionStorage.setItem("oa-nav", "1"));

function openBook(n){
  const p = store.get("oa-prog-" + n.slug, 0), readTo = store.get("oa-read-" + n.slug, []);
  $("#book").innerHTML = `
    <button class="r-btn x" data-close aria-label="${esc(L.close)}">✕</button>
    <div class="bcv"><img src="${n.cover}" alt=""></div>
    <div class="binfo">
      <p class="kicker">${D.novels[lang].length > 1 ? esc(L.part) + " " + n.n + " · " : ""}${esc(n.author)} · ${n.year || ""}</p>
      <h2>${esc(n.title)}</h2>
      <div class="bmeta"><span class="badge">${esc(n.genre)}</span><span class="badge">${esc(n.rating)}</span>${n.wip ? `<span class="badge wip">${esc(L.wip)}</span>` : ""}${n.gamebook ? `<span class="badge game">${esc(L.gamebook)}</span>` : ""}${n.stars ? `<span class="badge">${"★".repeat(Math.round(n.stars))}</span>` : ""}</div>
      <div class="bdesc">${n.desc.split("\n").map(s => `<p>${esc(s)}</p>`).join("")}</div>
      <div class="bact">
        <a class="btn primary" href="#/${lang}/leer/${n.slug}/${p || 1}">${esc(p > 1 ? L.cont + " · " + L.chapter + " " + p : L.readStart)}</a>
        <a class="btn ghost" href="${LIT}#/${n.slug}" target="_blank" rel="noopener">${esc(L.onLit)} ↗</a>
      </div>
      <div class="h4">${esc(L.toc)}</div>
      <ol class="chlist">${n.chapters.map((c, i) => `<li><a href="#/${lang}/leer/${n.slug}/${i + 1}"${readTo.includes(i + 1) ? ' class="read"' : ""}>${esc(c[1])}</a></li>`).join("")}</ol>
    </div>`;
  $("#bookModal").hidden = false; document.body.classList.add("locked"); $("#book").scrollTop = 0;
}
$("#bookModal").addEventListener("click", e => { if (e.target.closest("[data-close]")) go(`#/${lang}`); });

/* Lector */
const audioUrl = p => /^(https?:)/.test(p) ? p : POD + p.replace(/^\.?\//, "");
const imgUrl = p => /^(https?:|data:)/.test(p) ? p : LIT + p.replace(/^\.?\//, "");
function inline(s){
  s = esc(s);
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, a, u) => `<img src="${imgUrl(u)}" alt="${a}" loading="lazy">`);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, a, u) => `<a href="${u}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ""}>${a}</a>`);
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>").replace(/_([^_\n]+)_/g, "<em>$1</em>");
  return s.replace(/\n/g, "<br>");
}
function md(src){
  return src.replace(/\r/g, "").split(/\n\s*\n/).map(b => {
    b = b.trim(); if (!b) return "";
    if (/^(\*\s*){3,}$|^-{3,}$/.test(b)) return "<hr>";
    let m;
    if ((m = b.match(/^!audio\[([^\]]*)\]\(([^)]+)\)$/))) return `<div class="aud"><audio controls preload="none" src="${audioUrl(m[2])}"></audio>${m[1] ? `<p class="acap">${esc(m[1])}</p>` : ""}</div>`;
    if ((m = b.match(/^(#{1,4})\s+(.*)$/))) return `<h${Math.min(6, m[1].length + 1)}>${inline(m[2])}</h${Math.min(6, m[1].length + 1)}>`;
    if (b.split("\n").every(l => /^\s*[-*]\s+/.test(l))) return "<ul>" + b.split("\n").map(l => `<li>${inline(l.replace(/^\s*[-*]\s+/, ""))}</li>`).join("") + "</ul>";
    if (/^>/.test(b)) return `<blockquote>${inline(b.replace(/^>\s?/gm, ""))}</blockquote>`;
    return `<p>${inline(b)}</p>`;
  }).join("\n");
}
let rNovel = null, rN = 0, rTheme = store.get("oa-theme", ""), rFs = store.get("oa-fs", 21);
function applyReaderPrefs(){ const r = $("#reader"); r.classList.remove("sepia", "light"); if (rTheme) r.classList.add(rTheme); $("#rBody").style.setProperty("--fs", rFs + "px"); }
async function openReader(n, k){
  rNovel = n; rN = k;
  const r = $("#reader"); r.hidden = false; document.body.classList.add("locked", "reader-open"); applyReaderPrefs(); updateMini();
  $("#rTocPanel").hidden = true;
  $("#rBook").textContent = n.title; $("#rChap").textContent = `${L.chapter} ${k} · ${n.chapters[k - 1][1]}`;
  $("#rBody").innerHTML = `<div class="r-loading">${esc(L.loading)}</div>`; $("#rNav").innerHTML = ""; $("#rScroll").scrollTop = 0;
  store.set("oa-prog-" + n.slug, k); const rd = store.get("oa-read-" + n.slug, []); if (!rd.includes(k)){ rd.push(k); store.set("oa-read-" + n.slug, rd); }
  // canción del capítulo
  const file = n.chapters[k - 1][0], st = n.st.find(s => s.ch.includes(file));
  if (st){
    const match = (MUSIC[lang] || []).flatMap(d => d.tracks).find(t => t.t.toLowerCase() === st.t.toLowerCase());
    const track = match || {t: st.t, src: st.src, d: st.d, s: n.title, disc: n.title, cover: n.cover, fx: "waves", m: "A", v: "i"};
    if (!match) assignFx([track]);
    $("#rSong").hidden = false;
    $("#rSong").innerHTML = `<button><span class="ctl"><span class="ico-play"></span></span><span><b>♫ ${esc(L.playChapterSong)}</b><br>${esc(track.t)}</span></button>`;
    $("#rSong button").onclick = () => play([track], 0);
  } else $("#rSong").hidden = true;
  try {
    const res = await fetch(`${LIT}novels/${n.slug}/${file}`); if (!res.ok) throw 0;
    const txt = await res.text(); if (rNovel !== n || rN !== k) return;
    $("#rBody").innerHTML = `<h1 class="chap">${esc(n.chapters[k - 1][1])}</h1>` + md(txt);
  } catch(e){ $("#rBody").innerHTML = `<p class="r-loading">${esc(L.loadErr)}</p><p style="text-align:center"><a class="btn ghost" href="${LIT}#/${n.slug}" target="_blank" rel="noopener">${esc(L.onLit)} ↗</a></p>`; }
  $$("#rBody audio").forEach(a => a.addEventListener("play", () => audio.pause()));
  $$("#rBody a[href^='#/']").forEach(a => { const mm = a.getAttribute("href").match(/^#\/([a-z0-9-]+)\/(\d+)$/); if (mm && novel(mm[1])) a.setAttribute("href", `#/${lang}/leer/${mm[1]}/${mm[2]}`); });
  $("#rNav").innerHTML = (k > 1 ? `<a class="btn ghost" href="#/${lang}/leer/${n.slug}/${k - 1}">${esc(L.prev)}</a>` : "<span></span>") +
    (k < n.chapters.length && !n.gamebook ? `<a class="btn primary" href="#/${lang}/leer/${n.slug}/${k + 1}">${esc(L.next)}</a>` : `<a class="btn ghost" href="#/${lang}/libro/${n.slug}">${esc(L.toc)}</a>`);
  $("#rTocPanel").innerHTML = n.chapters.map((c, i) => `<a href="#/${lang}/leer/${n.slug}/${i + 1}"${i + 1 === k ? ' class="on"' : ""}>${i + 1}. ${esc(c[1])}</a>`).join("");
}
$("#rScroll").addEventListener("scroll", e => { const s = e.target, p = s.scrollTop/Math.max(1, s.scrollHeight - s.clientHeight); $("#rProg").style.width = p*100 + "%"; }, {passive: true});
$("#rClose").onclick = () => go(`#/${lang}/libro/${rNovel.slug}`);
$("#rBigger").onclick = () => { rFs = Math.min(30, rFs + 1); store.set("oa-fs", rFs); applyReaderPrefs(); };
$("#rSmaller").onclick = () => { rFs = Math.max(15, rFs - 1); store.set("oa-fs", rFs); applyReaderPrefs(); };
$("#rTheme").onclick = () => { rTheme = rTheme === "" ? "sepia" : rTheme === "sepia" ? "light" : ""; store.set("oa-theme", rTheme); applyReaderPrefs(); };
$("#rToc").onclick = () => { $("#rTocPanel").hidden = !$("#rTocPanel").hidden; };
$("#rTocPanel").addEventListener("click", e => { if (e.target.closest("a")) $("#rTocPanel").hidden = true; });
document.addEventListener("keydown", e => {
  if (e.key === "Escape"){
    if (!$("#lightbox").hidden) return $("#lightbox").hidden = true;
    if ($("#stage").classList.contains("full")) return $("#immersive").click();
    if (!$("#reader").hidden) return $("#rClose").click();
    if (!$("#bookModal").hidden) return go(`#/${lang}`);
  }
  if (!$("#reader").hidden && rNovel && !rNovel.gamebook){
    if (e.key === "ArrowRight" && rN < rNovel.chapters.length) go(`#/${lang}/leer/${rNovel.slug}/${rN + 1}`);
    if (e.key === "ArrowLeft" && rN > 1) go(`#/${lang}/leer/${rNovel.slug}/${rN - 1}`);
  }
  if (e.key === " " && e.target === document.body && $("#reader").hidden){ e.preventDefault(); toggle(); }
});

render();
route();
})();
