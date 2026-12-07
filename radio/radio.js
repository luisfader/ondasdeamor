/* Радио «Волны любви» · Radio Onde d'amore · Radio Ondas de amor
   Una sola emisora con las canciones de los tres idiomas; solo cambia el idioma de los textos.
   La música sale de js/data.js (las pistas viven en luisfader.github.io: luisfadermusica, volny, ondedamore, podcasts)
   y las ilustraciones de fondo, de luisfader/litmir. Aquí no se guarda ningún archivo de audio ni de imagen. */
(() => {
"use strict";
const $ = s => document.querySelector(s);
const D = window.OA || {music: {}};
const LIT = "https://luisfader.github.io/litmir/novels/";
const STATIONS = ["ru", "it", "es"];
const FREQ = {ru: 16.6, it: 50, es: 83.4};
const LANGN = {ru: "Русский", it: "Italiano", es: "Español"};

const T = {
  ru: {name: "Волны любви", site: "Волны любви", live: "В эфире", eyebrow: "Радио · 88.1", tag: "Песни Луиса Фадера к роману Роберта Фадера — на русском, итальянском и испанском. Без пауз, днём и ночью.", nowLang: "Сейчас звучит",
    play: "Слушать", pause: "Стоп", upNext: "Далее в эфире", played: "Только что звучало", none: "Эфир только начался…", fromCh: "Из главы", lyrics: "Текст песни",
    credits: "Музыка — Луис Фадер · Роман и иллюстрации — Роберт Фадер", back: "На сайт романа", noLy: "Текст не найден.", err: "Эта песня сейчас недоступна, включаем следующую…", liveHint: "Это прямой эфир: все слушают одно и то же в одно и то же время."},
  it: {name: "Onde d'amore", site: "Onde d'amore", live: "In onda", eyebrow: "Radio · 88.1", tag: "Le canzoni di Luis Fader per il romanzo di Roberto Fader, in russo, italiano e spagnolo. Senza pause, giorno e notte.", nowLang: "Ora in onda",
    play: "Ascolta", pause: "Stop", upNext: "Prossimamente in onda", played: "Appena andato in onda", none: "La diretta è appena iniziata…", fromCh: "Dal capitolo", lyrics: "Testo",
    credits: "Musica di Luis Fader · Romanzo e illustrazioni di Roberto Fader", back: "Al sito del romanzo", noLy: "Testo non trovato.", err: "Brano non disponibile, passiamo al prossimo…", liveHint: "È una diretta: tutti ascoltano la stessa cosa nello stesso momento."},
  es: {name: "Ondas de amor", site: "Ondas de amor", live: "En directo", eyebrow: "Radio · 88.1", tag: "Las canciones de Luis Fader para la novela de Roberto Fader, en ruso, italiano y español. Sin pausa, de día y de noche.", nowLang: "Ahora suena",
    play: "Escuchar", pause: "Detener", upNext: "A continuación", played: "Acaba de sonar", none: "La emisión acaba de empezar…", fromCh: "Del capítulo", lyrics: "Letra",
    credits: "Música de Luis Fader · Novela e ilustraciones de Roberto Fader", back: "Ir a la web de la novela", noLy: "No se encontró la letra.", err: "Esta canción no está disponible, pasamos a la siguiente…", liveHint: "Es una emisión en directo: todos escuchan lo mismo al mismo tiempo."}
};

/* Ilustraciones de litmir para cada emisora */
const rng = (a, b) => Array.from({length: b - a + 1}, (_, i) => String(a + i).padStart(2, "0"));
const IMG = {
  ru: [
    ...rng(1, 14).map(n => `volny-lyubvi/img/${n}.jpg`),
    ...["01-01", "03-01", "06-02", "07-03", "10-01", "12-03", "14-01", "17-02", "19-01", "20-01"].map(n => `volny-lyubvi-krepost/img/${n}.jpg`),
    ...["01-a", "05-a", "09-b", "15-b", "21-a", "27-a", "30-a", "36-a", "41-a"].map(n => `volny-lyubvi-gorod-bez-ulybok/img/${n}.jpg`),
    ...["01", "06", "11", "15", "20", "25", "29", "34", "40"].map(n => `volny-lyubvi-narisovannyj-mir/img/${n}-01.jpg`),
    ...["01-2", "04", "06", "09-2", "12-2", "15", "17-2"].map(n => `volny-lyubvi-v-chetyre-ruki/img/${n}.jpg`)
  ],
  it: [
    ...rng(1, 28).filter((_, i) => i % 2 === 0).map(n => `onde-d-amore/img/${n}-v2.jpg`),
    ...rng(1, 24).filter((_, i) => i % 2 === 0).map(n => `onde-d-amore-3/img/${n}-a.jpg`)
  ],
  es: ["ondas-de-amor/cover.jpg", ...rng(1, 28).filter((_, i) => i % 2 === 1).map(n => `onde-d-amore/img/${n}-v2.jpg`)]
};

/* Pistas de cada emisora */
const secs = d => { const p = String(d || "").split(":").map(Number); return p.length === 2 && p.every(isFinite) ? p[0] * 60 + p[1] : 180; };
const fmt = s => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const TR = [];
for (const lg of STATIONS) for (const disc of (D.music[lg] || [])) for (const t of disc.tracks)
  if (t.src && !TR.some(x => x.src === t.src)) TR.push({...t, lg, disc: disc.name, cover: "../" + disc.cover, len: secs(t.d)});

/* Emisión «en directo»: todos los oyentes oyen lo mismo a la misma hora.
   Cada vuelta completa del repertorio se baraja de nuevo con una semilla fija. */
function seeded(seed){ return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const orders = {};
function order(loop){
  if (orders[loop]) return orders[loop];
  const r = seeded(loop * 7919 + 88);
  // Se baraja cada idioma y se reparten sus canciones a lo largo de la vuelta,
  // para que los tres idiomas se vayan alternando en vez de amontonarse.
  const slots = [];
  for (const lg of STATIONS){
    const ids = TR.map((t, i) => t.lg === lg ? i : -1).filter(i => i >= 0);
    for (let i = ids.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    const off = r();
    ids.forEach((id, i) => slots.push([(i + off) / ids.length, id]));
  }
  return orders[loop] = slots.sort((x, y) => x[0] - y[0]).map(x => x[1]);
}
const at = k => { const n = TR.length; return TR[order(Math.floor(k / n))[k % n]]; };
function liveNow(){
  const list = TR, n = list.length; if (!n) return {k: 0, off: 0};
  const now = Date.now() / 1000;
  const total = list.reduce((s, t) => s + t.len, 0);
  const loop = Math.floor(now / total);
  let pos = now - loop * total, i = 0;
  const o = order(loop);
  while (i < n - 1 && pos >= list[o[i]].len){ pos -= list[o[i]].len; i++; }
  return {k: loop * n + i, off: pos};
}

/* Estado */
const audio = $("#audio");
let st = "ru", K = 0, started = false, errors = 0, history = [];
audio.volume = +($("#vol").value = localStorage.getItem("radioVol") || .85);

function pickStation(){
  const h = (location.hash.match(/^#\/(ru|it|es)/) || [])[1];
  if (h) return h;
  const saved = localStorage.getItem("radioLang"); if (STATIONS.includes(saved)) return saved;
  const nl = (navigator.language || "").slice(0, 2);
  return nl === "es" ? "es" : nl === "it" ? "it" : "ru";
}

function texts(){
  const L = T[st];
  document.documentElement.lang = st;
  document.querySelectorAll("[data-t]").forEach(el => { const v = L[el.dataset.t]; if (v != null) el.textContent = v; });
  const ti = $("#title"); ti.classList.add("swap");
  setTimeout(() => { ti.textContent = L.name; ti.classList.remove("swap"); }, 250);
  document.title = `${st === "ru" ? "Радио" : "Radio"} «${L.name}» · Волны любви · Onde d'amore · Ondas de amor`;
  $("#home").href = $("#backSite").href = "../#/" + st;
  document.querySelectorAll(".langs button").forEach(b => b.classList.toggle("on", b.dataset.lang === st));
  if (TR.length) show(at(K), true);
  $("#playTxt").textContent = audio.paused ? L.play : L.pause;
}

function show(t, quiet){
  const L = T[st];
  document.body.dataset.st = t.lg;
  $("#needle").style.left = FREQ[t.lg] + "%";
  document.querySelectorAll(".stations span").forEach(b => b.classList.toggle("on", b.dataset.st === t.lg));
  $("#nowLang").textContent = `${L.nowLang}: ${LANGN[t.lg]}`;
  if (!quiet) slides(true, t.lg);
  $("#discName").textContent = t.disc;
  $("#track").textContent = t.t;
  $("#chapter").textContent = t.s ? `${L.fromCh} «${t.s}»` : "";
  $("#cover").style.backgroundImage = `url("${t.cover}")`;
  $("#tAll").textContent = t.d || fmt(t.len);
  $("#lyBtn").hidden = !t.ly;
  renderLists();
  if ("mediaSession" in navigator){
    try { navigator.mediaSession.metadata = new MediaMetadata({title: t.t, artist: "Luis Fader", album: `${st === "ru" ? "Радио" : "Radio"} «${L.name}» · ${t.disc}`, artwork: [{src: new URL(t.cover, location.href).href, sizes: "640x640", type: "image/jpeg"}]}); } catch(e){}
  }
}

function renderLists(){
  const L = T[st], row = (t, right) => `<li><img src="${esc(t.cover)}" alt="" loading="lazy"><div><b>${esc(t.t)}</b><small><i class="lg lg-${t.lg}">${t.lg.toUpperCase()}</i>${esc(t.disc)}</small></div><em>${esc(right)}</em></li>`;
  let q = "", when = Math.max(0, (at(K).len) - (audio.currentTime || 0));
  for (let i = 1; i <= 4; i++){
    const t = at(K + i);
    const d = new Date(Date.now() + when * 1000);
    q += row(t, d.toLocaleTimeString(st, {hour: "2-digit", minute: "2-digit"}));
    when += t.len;
  }
  $("#queue").innerHTML = q;
  const h = history;
  $("#history").innerHTML = h.length ? h.map(x => row(x, x.d || "")).join("") : `<li class="empty">${esc(L.none)}</li>`;
}

/* Momento (en segundos de reloj) en que empezó la canción actual en la emisión.
   Sirve para que nadie pueda adelantar ni retroceder: el oyente siempre está en el punto en directo. */
let trackStart = 0, selfSeek = false;
// Los saltos de posición que hace la propia radio (al entrar en directo) se marcan para no corregirlos otra vez
function seekTo(t){ selfSeek = true; audio.currentTime = t; }
const livePos = () => Date.now() / 1000 - trackStart;

function load(off, play){
  const t = at(K);
  show(t);
  trackStart = Date.now() / 1000 - off;
  audio.src = t.src;
  audio.dataset.off = off > 1 && off < t.len - 5 ? off : 0;
  if (play) start();
}
// Volver a la emisión tal como suena ahora para todos
function rejoin(){
  const l = liveNow();
  if (l.k === K && audio.src){ trackStart = Date.now() / 1000 - l.off; if (audio.readyState > 0){ if (Math.abs(audio.currentTime - l.off) > 2 && l.off < (audio.duration || 1e9) - 2) seekTo(l.off); } else audio.dataset.off = l.off; start(); }
  else { K = l.k; load(l.off, true); }
}

function start(){
  started = true;
  document.body.classList.add("loading");
  const p = audio.play();
  if (p && p.catch) p.catch(() => document.body.classList.remove("loading"));
}

function advance(){
  const prev = at(K);
  history = [prev, ...history.filter(x => x !== prev)].slice(0, 4);
  // Se sigue el horario de la emisión; si este archivo terminó antes de lo previsto, entra la siguiente
  const l = liveNow();
  if (l.k > K){ K = l.k; load(l.off, true); }
  else { K++; load(0, true); }
}

function setLang(next){
  st = next;
  localStorage.setItem("radioLang", st);
  if (location.hash !== "#/" + st) history_replace("#/" + st);
  texts();
  renderLists();
}
function history_replace(h){ try { window.history.replaceState(null, "", h); } catch(e){ location.hash = h; } }

/* Audio */
audio.addEventListener("loadedmetadata", () => {
  const off = +audio.dataset.off || 0;
  if (off && off < audio.duration - 8) seekTo(off);
  audio.dataset.off = 0;
});
audio.addEventListener("playing", () => { errors = 0; document.body.classList.remove("loading"); document.body.classList.add("playing"); $("#playTxt").textContent = T[st].pause; });
audio.addEventListener("pause", () => { document.body.classList.remove("playing"); $("#playTxt").textContent = T[st].play; });
audio.addEventListener("ended", advance);
audio.addEventListener("error", () => {
  if (!audio.src || !started) return;
  if (++errors > 5){ document.body.classList.remove("loading", "playing"); return; }
  $("#chapter").textContent = T[st].err;
  setTimeout(advance, 1500);
});
audio.addEventListener("timeupdate", () => {
  const d = audio.duration || at(K).len;
  $("#tNow").textContent = fmt(audio.currentTime);
  if (audio.duration) $("#tAll").textContent = fmt(audio.duration);
  $("#prog").style.width = Math.min(100, audio.currentTime / d * 100) + "%";
});

function toggle(){
  if (!audio.paused){ audio.pause(); return; }
  // Al volver a encender, la emisión no ha esperado: se entra en el punto que suena ahora
  rejoin();
}
// Nada de adelantar o retroceder (barra del sistema, auriculares, pantalla de bloqueo…)
// Solo se corrige un salto hecho por el oyente (desde el sistema o los auriculares), una vez y con margen amplio,
// para no encadenar saltos que se oirían como cortes.
audio.addEventListener("seeked", () => {
  if (selfSeek){ selfSeek = false; return; }
  if (audio.paused) return;
  const want = livePos();
  if (Math.abs(audio.currentTime - want) > 15 && want < (audio.duration || 1e9) - 2) seekTo(want);
});
audio.addEventListener("ratechange", () => { if (audio.playbackRate !== 1) audio.playbackRate = 1; });

$("#play").onclick = toggle;
$("#big").onclick = toggle;
$("#vol").oninput = e => { audio.volume = +e.target.value; localStorage.setItem("radioVol", e.target.value); };
document.querySelectorAll(".langs button").forEach(b => b.onclick = () => { if (b.dataset.lang !== st) setLang(b.dataset.lang); });
window.addEventListener("hashchange", () => { const h = (location.hash.match(/^#\/(ru|it|es)/) || [])[1]; if (h && h !== st) setLang(h); });
document.addEventListener("keydown", e => {
  if (e.target.matches("input,textarea")) return;
  if (e.code === "Space"){ e.preventDefault(); toggle(); }
  else if (e.key === "Escape") $("#lyrics").hidden = true;
});
if ("mediaSession" in navigator){
  try {
    navigator.mediaSession.setActionHandler("play", toggle);
    navigator.mediaSession.setActionHandler("pause", toggle);
    for (const a of ["nexttrack", "previoustrack", "seekto", "seekforward", "seekbackward"]) try { navigator.mediaSession.setActionHandler(a, null); } catch(e){}
  } catch(e){}
}
setInterval(() => { if (!audio.paused) renderLists(); }, 30000);

/* Letras */
$("#lyBtn").onclick = async () => {
  const t = at(K);
  $("#lyTitle").textContent = t.t; $("#lyText").textContent = "…"; $("#lyrics").hidden = false;
  try { const r = await fetch(t.ly); if (!r.ok) throw 0; $("#lyText").textContent = (await r.text()).trim(); }
  catch(e){ $("#lyText").textContent = T[st].noLy; }
};
$("#lyClose").onclick = () => $("#lyrics").hidden = true;
$("#lyrics").onclick = e => { if (e.target.id === "lyrics") $("#lyrics").hidden = true; };

/* Fondo: diapositivas de litmir */
let slideOn = 0, slideTimer = 0, slideIdx = 0;
let slideLg = "ru";
function slides(reset, lg){
  if (lg){ if (lg === slideLg && slideTimer) return; slideLg = lg; }
  const list = IMG[slideLg];
  if (reset){ slideIdx = Math.floor(Math.random() * list.length); clearInterval(slideTimer); slideTimer = setInterval(() => slides(false), 14000); }
  else slideIdx = (slideIdx + 1) % list.length;
  const url = LIT + list[slideIdx];
  const img = new Image();
  img.onload = () => {
    const a = $(slideOn ? "#slideB" : "#slideA"), b = $(slideOn ? "#slideA" : "#slideB");
    b.style.backgroundImage = `url("${url}")`;
    b.classList.remove("on"); void b.offsetWidth; b.classList.add("on"); a.classList.remove("on");
    slideOn ^= 1;
  };
  img.onerror = () => { if (!reset) return; slides(false); };
  img.src = url;
}

st = pickStation();
const live = liveNow(); K = live.k;
texts();
load(live.off, false);
})();
