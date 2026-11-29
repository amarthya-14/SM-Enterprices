// SM Enterprises showcase: the opening, WhatsApp links, scroll reveals, and the speaker-layout planner.
import { playIntroSound, playSpatialDemo, LOGO_AT } from "./sound.js";

const WHATSAPP = "919848430077"; // the business WhatsApp number (98484 30077)

// ---------- WhatsApp: every [data-wa] link opens a chat with its message filled in ----------
document.querySelectorAll("[data-wa]").forEach((a) => {
  a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(a.dataset.wa)}`;
  a.target = "_blank";
  a.rel = "noopener";
});

document.getElementById("year").textContent = new Date().getFullYear();

// ---------- Opening: tap to enter, projector on, logo on the screen ----------
// Plays once per visit. Skipped for people who prefer reduced motion, and when a link opens a
// section directly (#packages ...). Add ?intro to the address to see it again.
(function opening() {
  const intro = document.getElementById("intro");
  const SEEN = "sm_intro_seen";
  let seen = false;
  try { seen = sessionStorage.getItem(SEEN) === "1"; } catch { /* storage blocked: just play */ }
  const forced = new URLSearchParams(location.search).has("intro");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!intro || reduce || (!forced && (seen || location.hash))) return;

  const root = document.documentElement;
  intro.hidden = false;
  root.classList.add("intro-open");
  intro.style.setProperty("--logo-at", `${LOGO_AT}s`);
  const play = document.getElementById("intro-play");
  const skip = document.getElementById("intro-skip");
  play.focus({ preventScroll: true });

  let stopSound = null;
  let timer = null;
  let finished = false;

  function finish() {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    try { sessionStorage.setItem(SEEN, "1"); } catch { /* fine */ }
    intro.classList.add("is-done");
    root.classList.remove("intro-open");
    window.scrollTo(0, 0);
    setTimeout(() => intro.remove(), 1200);
    document.removeEventListener("keydown", onKey);
  }

  function onKey(e) {
    if (e.key === "Escape") { stopSound?.(); finish(); }
  }

  play.addEventListener("click", () => {
    if (intro.classList.contains("is-playing")) return;
    intro.classList.add("is-playing");
    try { stopSound = playIntroSound(); } catch { stopSound = null; }
    timer = setTimeout(finish, (LOGO_AT + 3.9) * 1000);
  });
  skip.addEventListener("click", () => { stopSound?.(); finish(); });
  document.addEventListener("keydown", onKey);
})();

// ---------- Nav background once the page scrolls ----------
const nav = document.querySelector(".nav");
const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 24);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

// ---------- Reveal on scroll ----------
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("is-in"));
}

// ---------- Our work: one card per theatre, tap it to step through all of its photos ----------
// To add a theatre: run scripts/work-photos.sh with its number and photos, then add an entry here.
// The first photo is the cover. Each id is a file pair in public/work/: <id>-800.jpg and <id>-1600.jpg.
const PROJECTS = [
  {
    photos: [
      ["p1-1", "A large fixed-frame screen above a wooden media console, with fabric acoustic wall panels and recliners"],
      ["p1-2", "Four leather recliners on a carpeted riser, with fabric acoustic wall panels and a lit ceiling cove"],
      ["p1-3", "The same seating with the lights dimmed and the projector on the back wall"],
      ["p1-4", "The back wall: fabric acoustic panels, a panelled door and a lit ceiling cove"],
    ],
  },
  {
    photos: [
      ["p2-1", "Two cream daybeds in front of four recliners, in a room of charcoal fabric walls traced with lines of light"],
      ["p2-2", "The screen wall: a fixed-frame screen between floorstanding speakers, with the receiver in a low console"],
      ["p2-3", "Four cream recliners along the back wall, with surround speakers set into the charcoal fabric walls"],
      ["p2-4", "The full room from the front, daybeds and recliners under a ceiling-mounted projector"],
      ["p2-5", "The daybeds up close, with the surround speakers and lit lines behind them"],
    ],
  },
  {
    photos: [
      ["p3-1", "Plum fabric walls and ceiling traced with lines of light, leading to the screen wall"],
      ["p3-2", "The screen wall: a fixed-frame screen above a wooden console, with a concealed door beside it"],
      ["p3-3", "Two tiered seating risers with warm step lighting, looking towards the back of the room"],
      ["p3-4", "The room from the risers, with the screen, console and subwoofer at the front"],
    ],
  },
  {
    photos: [
      ["p4-1", "Black fabric walls framed by receding lines of light, leading to a fixed-frame screen and wooden console"],
      ["p4-2", "Two rows of recliners on a carpeted riser, seen from the screen, with the projector above"],
      ["p4-3", "The screen wall: a large fixed-frame screen above a wooden console holding the receiver"],
    ],
  },
  {
    photos: [
      ["p5-1", "Crimson fabric walls and ceiling traced with lines of light, from the riser to the screen"],
      ["p5-2", "The screen wall: a fixed-frame screen above a stone-finish console, framed by lines of light"],
      ["p5-3", "The view from the top of the riser down to the screen"],
      ["p5-4", "The back of the room: a carpeted two-step riser in front of a dark panelled wall"],
    ],
  },
];

(function gallery() {
  const list = document.getElementById("projects");
  const box = document.getElementById("lightbox");
  if (!list || !box) return;
  const img = box.querySelector("img");
  const count = document.getElementById("lightbox-count");
  const src = (id, w) => `/work/${id}-${w}.jpg`;
  let project = null;
  let at = 0;

  function showPhoto(i) {
    const n = project.photos.length;
    at = (i + n) % n;
    const [id, alt] = project.photos[at];
    img.src = src(id, 1600);
    img.alt = alt;
    count.textContent = `${at + 1} / ${n}`;
    new Image().src = src(project.photos[(at + 1) % n][0], 1600); // have the next one ready
  }

  function open(p) {
    project = p;
    box.classList.toggle("is-single", p.photos.length < 2);
    showPhoto(0);
    if (typeof box.showModal === "function") box.showModal();
    else window.open(src(p.photos[0][0], 1600), "_blank"); // very old browsers
  }

  function makeCard(p, copy, i) {
    const [coverId, coverAlt] = p.photos[0];
    const card = document.createElement("button");
    card.type = "button";
    card.className = "project";
    card.setAttribute("aria-label", `Theatre ${i + 1}: view all ${p.photos.length} photos`);
    if (copy) { // the repeats that make the strip endless: hidden from screen readers and the Tab key
      card.setAttribute("aria-hidden", "true");
      card.tabIndex = -1;
    }
    card.innerHTML = `
      <span class="project-cover">
        <img src="${src(coverId, 800)}" width="800" height="600" loading="${copy ? "lazy" : "eager"}" decoding="async" alt="${copy ? "" : coverAlt}" />
        <span class="project-count">${p.photos.length} photos <span aria-hidden="true">→</span></span>
      </span>`;
    card.addEventListener("click", () => open(p));
    return card;
  }

  // ---- the endless strip ----
  // The theatres are laid out several times in a row. The strip scrolls itself slowly to the left, and when it
  // has moved one full set it jumps back by exactly one set, which looks identical, so it never ends.
  // People can also swipe or scroll it themselves; hovering, touching or focusing it pauses the drift.
  const strip = document.getElementById("projects-marquee");
  const SPEED = 28; // px per second
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let setWidth = 0;
  let pos = 0;
  let expected = 0;
  let hold = 0; // paused until this time (ms)
  let hovering = false;
  let visible = false;

  function build() {
    list.replaceChildren();
    PROJECTS.forEach((p, i) => list.append(makeCard(p, false, i)));
    const oneSet = list.scrollWidth + parseFloat(getComputedStyle(list).columnGap || 0);
    const copies = 2 + Math.ceil(strip.clientWidth / Math.max(oneSet, 1));
    for (let c = 0; c < copies; c++) PROJECTS.forEach((p, i) => list.append(makeCard(p, true, i)));
    measure();
    // start one set in (so it can be swiped either way), with the first theatre lined up under the heading
    // instead of hidden in the faded left edge
    const head = document.querySelector("#work .section-head");
    const inset = head ? head.getBoundingClientRect().left - strip.getBoundingClientRect().left : 0;
    const startCard = list.children[PROJECTS.length].getBoundingClientRect().left - strip.getBoundingClientRect().left + strip.scrollLeft;
    pos = startCard - Math.max(inset, 0);
    place();
  }
  // the width of one full set, read from the layout (it changes once fonts load and when the screen resizes)
  function measure() { setWidth = list.children[PROJECTS.length].offsetLeft - list.children[0].offsetLeft; }
  function place() {
    measure();
    if (pos >= setWidth * 2) pos -= setWidth;
    if (pos < setWidth) pos += setWidth;
    strip.scrollLeft = pos;
    expected = strip.scrollLeft;
  }

  let last = 0;
  function tick(now) {
    const dt = last ? Math.min(now - last, 100) / 1000 : 0;
    last = now;
    if (visible && !hovering && now > hold && !box.open) {
      pos += SPEED * dt;
      place();
    }
    requestAnimationFrame(tick);
  }

  strip.addEventListener("scroll", () => { // moved by a finger, trackpad or keyboard, not by us
    if (Math.abs(strip.scrollLeft - expected) < 2) return;
    pos = strip.scrollLeft;
    hold = performance.now() + 2500;
    if (pos >= setWidth * 2 || pos < setWidth) place();
    else expected = strip.scrollLeft;
  }, { passive: true });
  const pause = () => { hold = performance.now() + 2500; };
  strip.addEventListener("pointerdown", pause);
  strip.addEventListener("touchstart", pause, { passive: true });
  strip.addEventListener("wheel", pause, { passive: true });
  strip.addEventListener("mouseenter", () => { hovering = true; });
  strip.addEventListener("mouseleave", () => { hovering = false; });
  strip.addEventListener("focusin", () => { hovering = true; });
  strip.addEventListener("focusout", () => { hovering = false; pos = strip.scrollLeft; });

  build();
  let resizeTimer;
  let builtFor = window.innerWidth;
  window.addEventListener("resize", () => { // phones fire this when the address bar slides; only a new width matters
    if (window.innerWidth === builtFor) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { builtFor = window.innerWidth; build(); }, 200);
  });
  // only drift while the strip is properly on screen, and wait 1.5 s after it arrives so the first theatre is seen
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !visible) hold = Math.max(hold, performance.now() + 1500);
      visible = e.isIntersecting;
    }, { threshold: 0.6 }).observe(strip);
  } else visible = true;
  if (!reduce) requestAnimationFrame(tick);

  box.querySelector(".lightbox-prev").addEventListener("click", () => showPhoto(at - 1));
  box.querySelector(".lightbox-next").addEventListener("click", () => showPhoto(at + 1));
  box.querySelector(".lightbox-close").addEventListener("click", () => box.close());
  box.addEventListener("click", (e) => { if (e.target === box) box.close(); }); // tap outside the photo
  box.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") showPhoto(at - 1);
    if (e.key === "ArrowRight") showPhoto(at + 1);
  });
  let x0 = null; // swipe on phones
  box.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) showPhoto(at + (dx < 0 ? 1 : -1));
    x0 = null;
  });
})();

// ---------- Layout planner ----------
// Top view of the room, 600 x 460: screen along the top, projector at the back. Positions follow
// Dolby's layouts. Tap anything to see the exact model in that package; "Hear it move" plays a
// short demo where the sound travels from speaker to speaker (panned left/right, best on headphones).

// What each package puts in the room. Keep this in step with the package cards above.
const LAYOUTS = {
  classic: {
    code: "7.1.2", ear: 7, sub: 1, height: 2,
    seats: "3 seats in one row", room: "About 12 × 16 ft", screenScale: 0.875,
    gear: {
      front: "Klipsch R-800-F", centre: "Klipsch R-52C", side: "Klipsch R-51M", rear: "Klipsch R-40-M",
      height: "Polk Audio RC85i", sub: "Klipsch R-121SW", projector: "BenQ TK700", screen: "120″ fixed frame",
    },
  },
  reference: {
    code: "7.1.2", ear: 7, sub: 1, height: 2,
    seats: "4 seats in one row", room: "About 14 × 20 ft", screenScale: 0.97,
    gear: {
      front: "M&K LCR750", centre: "M&K LCR750", side: "M&K M50", rear: "M&K M50",
      height: "M&K IC65", sub: "SpeakerCraft SDS i12", projector: "Optoma UHD35+", screen: "133″ acoustically transparent",
    },
  },
  elite: {
    code: "7.2.4", ear: 7, sub: 2, height: 4,
    seats: "8 seats in two rows", room: "About 16 × 22 ft", screenScale: 1.125,
    gear: {
      front: "M&K S150", centre: "M&K S150", side: "M&K IW85", rear: "M&K IW85",
      height: "M&K IC65", sub: "SpeakerCraft HRS i12", projector: "Sony VPL-XW5100ES", screen: "150–180″ acoustically transparent",
    },
  },
};

const SEATS = {
  classic: [[255, 300], [300, 300], [345, 300]],
  reference: [[232, 290], [277, 290], [323, 290], [368, 290]],
  elite: [[232, 250], [277, 250], [323, 250], [368, 250], [232, 345], [277, 345], [323, 345], [368, 345]],
};

const ROLE = {
  front: "Behind the screen: music and effects that move across the picture.",
  centre: "Behind the screen: carries the dialogue, locked to the picture.",
  side: "Brings sound in from beside you.",
  rear: "Brings sound in from behind you.",
  height: "Dolby Atmos: rain, aircraft and anything above you.",
  sub: "The deep bass you feel as much as hear.",
  projector: "Mounted on the ceiling at the back, out of sight.",
  screen: "Sized to the room so every seat sees the whole picture.",
};

// `order` is the path the sound takes in the demo: around the room clockwise from the centre.
const SPEAKERS = [
  // the three front speakers stand behind the screen (between it and the front wall)
  { name: "Front left", kind: "ear", role: "front", order: 7, pos: { classic: [180, 42], reference: [180, 42], elite: [170, 42] } },
  { name: "Centre", kind: "ear", role: "centre", order: 1, pos: { classic: [300, 42], reference: [300, 42], elite: [300, 42] } },
  { name: "Front right", kind: "ear", role: "front", order: 2, pos: { classic: [420, 42], reference: [420, 42], elite: [430, 42] } },
  { name: "Surround left", kind: "ear", role: "side", order: 6, pos: { classic: [58, 300], reference: [58, 290], elite: [58, 250] } },
  { name: "Surround right", kind: "ear", role: "side", order: 3, pos: { classic: [542, 300], reference: [542, 290], elite: [542, 250] } },
  { name: "Rear left", kind: "ear", role: "rear", order: 5, pos: { classic: [215, 420], reference: [215, 425], elite: [200, 425] } },
  { name: "Rear right", kind: "ear", role: "rear", order: 4, pos: { classic: [385, 420], reference: [385, 425], elite: [400, 425] } },
  { name: "Ceiling left", kind: "height", role: "height", pos: { classic: [215, 240], reference: [215, 230] } },
  { name: "Ceiling right", kind: "height", role: "height", pos: { classic: [385, 240], reference: [385, 230] } },
  { name: "Ceiling front left", kind: "height", role: "height", pos: { elite: [215, 175] } },
  { name: "Ceiling front right", kind: "height", role: "height", pos: { elite: [385, 175] } },
  { name: "Ceiling rear left", kind: "height", role: "height", pos: { elite: [215, 380] } },
  { name: "Ceiling rear right", kind: "height", role: "height", pos: { elite: [385, 380] } },
  { name: "Subwoofer", kind: "sub", role: "sub", pos: { classic: [520, 84], reference: [520, 84], elite: [520, 84] } },
  { name: "Second subwoofer", kind: "sub", role: "sub", pos: { elite: [80, 84] } },
];

const SCREEN = { x1: 140, x2: 460, y: 68 }; // drawn at scale 1; each package scales it
const PROJECTOR = [300, 398];

const NS = "http://www.w3.org/2000/svg";
const el = (tag, attrs = {}) => {
  const n = document.createElementNS(NS, tag);
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
  return n;
};
const place = (node, [x, y]) => { node.style.transform = `translate(${x}px, ${y}px)`; };
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");

const plan = document.getElementById("plan");
const seatLayer = document.getElementById("plan-seats");
const speakerLayer = document.getElementById("plan-speakers");
const caption = document.getElementById("plan-caption");
const screenNode = document.getElementById("plan-screen");
const screenLabel = document.getElementById("screen-label");
const beam = document.getElementById("plan-beam");
const projectorNode = document.getElementById("plan-projector");
const orb = document.getElementById("plan-orb");
const demoBtn = document.getElementById("demo-btn");
const demoLabel = demoBtn.querySelector("span");
const defaultCaption = caption.innerHTML;

const seatNodes = Array.from({ length: 8 }, () => {
  const g = el("g", { class: "seat" });
  g.append(el("rect", { x: -19, y: -17, width: 38, height: 34, rx: 9 }), el("rect", { x: -19, y: 11, width: 38, height: 6, rx: 3, opacity: 0.6 }));
  place(g, [300, 300]);
  seatLayer.append(g);
  return g;
});

let current = "classic";
let picked = null; // { node, item }

function describe(item) {
  const gear = LAYOUTS[current].gear[item.role];
  caption.innerHTML = `<span class="cap-name"><strong>${esc(item.name)}</strong><span class="cap-model">${esc(gear)}</span></span><span class="cap-role">${ROLE[item.role]}</span>`;
}

function makePickable(node, item) {
  node.setAttribute("tabindex", "0");
  node.setAttribute("role", "button");
  node.setAttribute("aria-label", item.name);
  const pick = () => {
    if (node.classList.contains("is-off")) return;
    stopDemo();
    if (picked) picked.node.classList.remove("is-picked");
    picked = picked && picked.node === node ? null : { node, item };
    if (picked) { node.classList.add("is-picked"); describe(item); }
    else caption.innerHTML = defaultCaption;
  };
  node.addEventListener("click", pick);
  node.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
}

const speakerNodes = SPEAKERS.map((s) => {
  const g = el("g", { class: `spk spk-${s.kind}` });
  g.append(el("circle", { class: "wave", r: 10 }), el("circle", { class: "halo", r: 16 }));
  g.append(s.kind === "sub" ? el("rect", { class: "dot", x: -8, y: -8, width: 16, height: 16, rx: 3 }) : el("circle", { class: "dot", r: 7 }));
  makePickable(g, s);
  speakerLayer.append(g);
  return g;
});
makePickable(screenNode, { name: "Screen", role: "screen" });
makePickable(projectorNode, { name: "Projector", role: "projector" });
place(projectorNode, PROJECTOR);

function show(tier) {
  stopDemo();
  current = tier;
  const L = LAYOUTS[tier];
  SPEAKERS.forEach((s, i) => {
    const node = speakerNodes[i];
    const pos = s.pos[tier];
    node.classList.toggle("is-off", !pos);
    node.setAttribute("aria-hidden", pos ? "false" : "true");
    node.setAttribute("tabindex", pos ? "0" : "-1");
    if (pos) place(node, pos);
  });
  seatNodes.forEach((node, i) => {
    const pos = SEATS[tier][i];
    node.style.opacity = pos ? "1" : "0";
    if (pos) place(node, pos);
  });

  // screen width follows the package, and the projector's light follows the screen
  screenNode.style.setProperty("--screen-scale", L.screenScale);
  const half = ((SCREEN.x2 - SCREEN.x1) / 2) * L.screenScale;
  const [px, py] = PROJECTOR;
  beam.setAttribute("points", `${px - 6},${py - 8} ${px + 6},${py - 8} ${300 + half},${SCREEN.y + 3} ${300 - half},${SCREEN.y + 3}`);
  screenLabel.textContent = L.gear.screen.split(" ")[0] + " screen";
  const [, w, d] = L.room.match(/(\d+) × (\d+)/);
  document.getElementById("room-w").textContent = `${w} ft`;
  document.getElementById("room-d").textContent = `${d} ft`;

  if (picked) {
    if (picked.node.classList.contains("is-off")) {
      picked.node.classList.remove("is-picked");
      picked = null;
      caption.innerHTML = defaultCaption;
    } else describe(picked.item); // same speaker, this package's model
  }

  document.getElementById("layout-code").textContent = L.code;
  document.getElementById("n-ear").textContent = L.ear;
  document.getElementById("n-sub").textContent = L.sub;
  document.getElementById("sub-word").textContent = L.sub === 1 ? "subwoofer" : "subwoofers";
  document.getElementById("n-height").textContent = L.height;
  document.getElementById("seat-line").textContent = `${L.seats} · ${L.room.toLowerCase()}`;
  document.querySelectorAll("[data-layout]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.layout === tier)));
}

// ---------- "Hear it move": the sound travels around the seats, then overhead, then the bass ----------
let demo = null; // { timers, stopSound }

function stopDemo() {
  if (!demo) return;
  demo.timers.forEach(clearTimeout);
  demo.stopSound();
  demo = null;
  plan.classList.remove("is-demo", "is-bass");
  speakerNodes.forEach((n) => n.classList.remove("is-live"));
  orb.classList.remove("is-on");
  demoBtn.setAttribute("aria-pressed", "false");
  demoLabel.textContent = "Hear it move";
  caption.innerHTML = defaultCaption;
}

function startDemo() {
  if (picked) { picked.node.classList.remove("is-picked"); picked = null; }
  const live = SPEAKERS.map((s, i) => ({ s, node: speakerNodes[i], pos: s.pos[current] })).filter((x) => x.pos);
  const ear = live.filter((x) => x.s.kind === "ear").sort((a, b) => a.s.order - b.s.order);
  // overhead: front pair first, then the rear pair, like something flying over the seats
  const rows = [...new Set(live.filter((x) => x.s.kind === "height").map((x) => x.pos[1]))].sort((a, b) => a - b)
    .map((y) => live.filter((x) => x.s.kind === "height" && x.pos[1] === y));
  const subs = live.filter((x) => x.s.kind === "sub");

  const STEP = 0.42;
  const steps = []; // { at, group, kind, caption }
  ear.forEach((x, i) => steps.push({ at: 0.15 + i * STEP, group: [x], kind: "ear", text: i === 0 ? "Around you: the sound moves from speaker to speaker." : null }));
  ear.length && steps.push({ at: 0.15 + ear.length * STEP, group: [ear[0]], kind: "ear" }); // back to the centre
  let t = 0.15 + (ear.length + 1) * STEP + 0.35;
  rows.forEach((row, i) => { steps.push({ at: t, group: row, kind: "height", text: i === 0 ? "Overhead: Dolby Atmos puts sound above the seats." : null }); t += 0.55; });
  t += 0.3;
  steps.push({ at: t, group: subs, kind: "sub", text: subs.length > 1 ? "Underneath it all: two subwoofers, bass you feel." : "Underneath it all: bass you feel." });
  const end = t + 2.2;

  const pan = ([x]) => Math.max(-1, Math.min(1, (x - 300) / 260));
  const stopSound = playSpatialDemo(steps.map((st) => ({ at: st.at, kind: st.kind, pan: st.group.reduce((p, g) => p + pan(g.pos), 0) / st.group.length, spread: st.group.length > 1 })));

  const timers = [];
  const at = (sec, fn) => timers.push(setTimeout(fn, sec * 1000));
  plan.classList.add("is-demo");
  demoBtn.setAttribute("aria-pressed", "true");
  demoLabel.textContent = "Stop";
  steps.forEach((st) => at(st.at, () => {
    speakerNodes.forEach((n) => n.classList.remove("is-live"));
    st.group.forEach((g) => g.node.classList.add("is-live"));
    if (st.text) caption.innerHTML = `<span class="cap-role cap-demo">${st.text}</span>`;
    if (st.kind === "sub") { orb.classList.remove("is-on"); plan.classList.add("is-bass"); return; }
    const p = st.group.length > 1 ? [300, st.group[0].pos[1]] : st.group[0].pos;
    place(orb, p);
    orb.classList.add("is-on");
  }));
  at(end, stopDemo);
  demo = { timers, stopSound };
}

demoBtn.addEventListener("click", () => (demo ? stopDemo() : startDemo()));
document.querySelectorAll("[data-layout]").forEach((b) => b.addEventListener("click", () => show(b.dataset.layout)));

// "See where every speaker goes" on a package card opens that package's layout
document.querySelectorAll("[data-show]").forEach((a) => a.addEventListener("click", () => show(a.dataset.show)));

place(orb, [300, 66]);
show(current);
