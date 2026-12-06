// The page's behaviour. Everything works without motion (reduced motion, or GSAP missing); motion only adds to it.
import "./links.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const motion = !reduce && typeof gsap !== "undefined";
const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? Math.min(ms, 60) : ms));
const brl = (v) => "R$ " + v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/* ---------- toast + coupon copy ---------- */
const toastEl = $("[data-toast]");
let toastTimer;
function toast(text) {
  toastEl.textContent = text;
  toastEl.classList.add("is-on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 2800);
}
for (const b of $$("[data-copy]")) {
  b.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.copy);
      toast(`${b.dataset.copy} copiado. No app, o código é de verdade.`);
    } catch {
      toast("Não deu para copiar aqui.");
    }
  });
}

/* ---------- promos: sort, store filter, the flood ---------- */
const shelf = $("[data-shelf]");
const mast = $("[data-mast]");
const flood = $("[data-flood]");
const STORE = {
  all: ["--color-sun", "--color-ink", "--color-ink-2"],
  ml: ["--store-ml", "--store-ml-ink", "--store-ml-ink"],
  amazon: ["--store-amazon", "--store-amazon-ink", "--store-amazon-ink"],
  shopee: ["--store-shopee", "--store-shopee-ink", "--store-shopee-ink"],
  magalu: ["--store-magalu", "--store-magalu-ink", "--store-magalu-ink"],
  natura: ["--store-natura", "--store-natura-ink", "--store-natura-ink"],
};
let sortBy = "recent";
let store = "all";

let flip;
function arrange() {
  const cells = $$(".deal", shelf);
  flip?.progress(1).kill(); // a tap mid-flip starts from the settled layout
  const state = motion && window.Flip ? Flip.getState(cells) : null;
  const before = shelf.offsetHeight;
  cells.sort((a, b) => (sortBy === "recent" ? a.dataset.recent - b.dataset.recent : b.dataset.off - a.dataset.off));
  shelf.append(...cells);
  for (const c of cells) c.classList.toggle("is-out", store !== "all" && c.dataset.store !== store);
  if (!state) return;
  // absolute: true lifts every card out of flow while it flies; hold the shelf open so the page below stays put
  shelf.style.minHeight = `${Math.max(before, shelf.offsetHeight)}px`;
  flip = Flip.from(state, {
    duration: 0.75, ease: "back.out(1.4)", stagger: 0.03, absolute: true, nested: true,
    onComplete: () => { shelf.style.minHeight = ""; ScrollTrigger.refresh(); },
    onEnter: (els) => gsap.fromTo(els, { y: -260, rotation: () => gsap.utils.random(-14, 14), opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: 0.9, ease: "bounce.out", stagger: 0.06 }),
    onLeave: (els) => gsap.to(els, { y: 320, rotation: () => gsap.utils.random(-25, 25), opacity: 0, duration: 0.5, ease: "power2.in" }),
  });
}
function paintMast(key, btn) {
  const [bg, ink, ink2] = STORE[key];
  const apply = () => {
    mast.style.setProperty("--mast-bg", `var(${bg})`);
    mast.style.setProperty("--mast-ink", `var(${ink})`);
    mast.style.setProperty("--mast-ink-2", `var(${ink2})`);
  };
  if (!motion) return apply();
  const r = mast.getBoundingClientRect();
  const b = btn.getBoundingClientRect();
  const at = `${b.left + b.width / 2 - r.left}px ${b.top + b.height / 2 - r.top}px`;
  flood.style.setProperty("--flood", `var(${bg})`);
  gsap.killTweensOf(flood);
  gsap.fromTo(flood, { clipPath: `circle(0px at ${at})` }, {
    clipPath: `circle(${Math.hypot(r.width, r.height)}px at ${at})`, duration: 0.85, ease: "expo.inOut",
    onComplete: () => { apply(); gsap.set(flood, { clipPath: `circle(0px at ${at})` }); },
  });
  gsap.delayedCall(0.32, () => {
    mast.style.setProperty("--mast-ink", `var(${ink})`);
    mast.style.setProperty("--mast-ink-2", `var(${ink2})`);
  });
  gsap.fromTo(".mast__h", { scale: 1 }, { scale: 1.04, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out", transformOrigin: "0 100%" });
}
function press(group, btn) {
  for (const x of $$("button", group)) x.setAttribute("aria-pressed", String(x === btn));
}
for (const btn of $$("[data-sort]")) {
  btn.addEventListener("click", () => {
    if (sortBy === btn.dataset.sort) return;
    sortBy = btn.dataset.sort;
    press(btn.parentElement, btn);
    arrange();
  });
}
for (const btn of $$(".stores [data-store]")) {
  btn.addEventListener("click", () => {
    if (store === btn.dataset.store) return;
    store = btn.dataset.store;
    press(btn.parentElement, btn);
    arrange();
    paintMast(store, btn);
  });
}

/* ---------- the assistant: a chat you can tap ---------- */
const chat = $("[data-chat]");
const asks = $$("[data-ask]");
const CARD = {
  fryer: { img: "img/p/14.webp", title: "Air Fryer Philco 6,5L Visor", store: "Mercado Livre", price: "R$ 283,10" },
  sand: { img: "img/p/15.webp", title: "Sanduicheira Elétrica Cadence Click 127V", store: "Amazon", price: "R$ 80,12" },
  coffee: { img: "img/p/8.webp", title: "Cafeteira Nescafé Dolce Gusto Genio S Plus", store: "Mercado Livre", price: "R$ 494,99" },
  shoe: { img: "img/p/2.webp", title: "Tênis Kappa Pulse Rx", store: "Mercado Livre", price: "R$ 142,99" },
};
// the sentences are the app's own (apps/app/src/mock/nat.ts, apps/api/src/radar/radar.service.ts)
const SCRIPT = {
  fryer: [["me", "Tem promo de air fryer até 300?"], ["typing"], ["her", "Não achei nada disso agora. Quer que eu crie um alerta e te avise quando aparecer?"], ["button", "Criar alerta", "fryerAlert"]],
  fryerAlert: [["me", "Criar alerta"], ["typing"], ["her", "Pronto! Fico de olho em air fryer até R$ 300,00 e te aviso por aqui quando sair promo nova."], ["note", "Dias depois"], ["push", "Saiu promo do seu alerta", "Air Fryer Philco 6,5L Visor por R$ 283,10"], ["her", "Saiu promo do que você pediu para eu avisar: air fryer"], ["card", CARD.fryer]],
  today: [["me", "Quais as melhores promos de hoje?"], ["typing"], ["her", "Olha estas que separei pra você: toque no card para abrir direto na loja."], ["card", CARD.sand], ["card", CARD.coffee], ["card", CARD.shoe]],
  ps5: [["me", "Me avisa quando o PS5 baixar"], ["typing"], ["her", "Pronto! Fico de olho em ps5 e te aviso por aqui quando sair promo nova."], ["note", "Alerta criado: ps5"]],
};
let busy = false;
let autoPress;

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text) n.textContent = text;
  return n;
}
function pop(node, from) {
  chat.append(node);
  // bubbles pushed out of the window leave the page (nothing paints under the head above it)
  while (chat.children.length > 1 && chat.scrollHeight > chat.clientHeight + 2) chat.firstElementChild.remove();
  if (motion) gsap.from(node, { y: 26, scale: 0.55, opacity: 0, duration: 0.55, ease: "back.out(2.2)", transformOrigin: from });
}
function card(c) {
  const n = el("div", "mini");
  const img = el("img");
  img.src = c.img; img.alt = ""; img.width = 64; img.height = 64;
  n.append(img, el("b", "", c.title), el("span", "", c.store), el("strong", "", c.price));
  return n;
}
function push(title, body) {
  const n = el("div", "push");
  n.setAttribute("aria-hidden", "true");
  const img = el("img");
  img.src = "img/coin-96.webp"; img.alt = ""; img.width = 40; img.height = 40;
  n.append(img, el("b", "", title), el("span", "", body));
  document.body.append(n);
  if (!motion) return wait(2400).then(() => n.remove());
  return new Promise((done) => {
    gsap.timeline({ onComplete: () => { n.remove(); done(); } })
      .from(n, { y: -160, scale: 0.8, rotation: -4, duration: 0.7, ease: "back.out(1.8)" })
      .to(n, { x: 6, duration: 0.05, repeat: 5, yoyo: true, ease: "none" }, 0.7)
      .to(n, { y: -160, opacity: 0, duration: 0.45, ease: "power2.in" }, 2.8);
  });
}
async function step([kind, a, b]) {
  if (kind === "me") { pop(el("p", "b b--me", a), "100% 100%"); return wait(550); }
  if (kind === "her") { pop(el("p", "b b--her", a), "0% 100%"); return wait(900); }
  if (kind === "note") { pop(el("p", "b b--note", a), "50% 50%"); return wait(700); }
  if (kind === "card") { pop(card(a), "0% 100%"); return wait(380); }
  if (kind === "push") return push(a, b);
  if (kind === "typing") {
    const d = el("span", "dots");
    d.setAttribute("aria-label", "digitando…");
    d.append(el("i"), el("i"), el("i"));
    pop(d, "0% 100%");
    if (motion) gsap.to($$("i", d), { y: -5, duration: 0.3, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: 0.12 });
    await wait(1150);
    if (motion) gsap.killTweensOf($$("i", d));
    d.remove();
    return;
  }
  if (kind === "button") {
    const btn = el("button", "chatbtn", a);
    btn.type = "button";
    pop(btn, "0% 100%");
    btn.addEventListener("click", () => { clearTimeout(autoPress); btn.remove(); run(b, true); }, { once: true });
    if (motion) gsap.to(btn, { scale: 1.06, duration: 0.45, yoyo: true, repeat: 5, ease: "sine.inOut", delay: 0.6 });
    // a visitor who only scrolls still sees the alert land
    autoPress = setTimeout(() => btn.isConnected && btn.click(), 4200);
  }
}
async function run(key, chained = false) {
  if (busy && !chained) return;
  busy = true;
  for (const x of asks) x.disabled = true;
  for (const s of SCRIPT[key]) await step(s);
  if (SCRIPT[key].at(-1)[0] === "button") return; // waits for the tap
  busy = false;
  for (const x of asks) x.disabled = false;
}
for (const a of asks) a.addEventListener("click", () => run(a.dataset.ask));
// keep the static transcript for no-JS; with JS start from the greeting
chat.replaceChildren(chat.firstElementChild);
let chatStarted = false;
new IntersectionObserver((entries, io) => {
  if (!entries.some((e) => e.isIntersecting) || chatStarted) return;
  chatStarted = true;
  io.disconnect();
  setTimeout(() => run("fryer"), 500);
}, { threshold: 0.5 }).observe(chat);

/* ---------- chrome: nav, dock, progress ---------- */
const nav = $(".nav");
const dock = $("[data-dock]");
const bar = $("[data-progress]");
const hero = $(".hero");
function onScroll() {
  const y = scrollY;
  nav.classList.toggle("is-stuck", y > 40);
  dock.classList.toggle("is-on", y > hero.offsetHeight * 0.6);
  const max = root.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
}
addEventListener("scroll", onScroll, { passive: true });
onScroll();
const dockLinks = $$("[data-dock-to]", dock);
const sectionSpy = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    for (const a of dockLinks) {
      if (a.dataset.dockTo === e.target.dataset.section) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    }
  }
}, { rootMargin: "-45% 0px -50% 0px" });
for (const s of $$("[data-section]")) sectionSpy.observe(s);

/* ---------- motion ---------- */
if (!motion) {
  root.classList.add("ready");
} else {
  gsap.registerPlugin(ScrollTrigger, Flip, SplitText);
  const lenis = typeof Lenis !== "undefined" ? new Lenis({ lerp: 0.11 }) : null;
  if (lenis) {
    window.__lenis = lenis; // scripts/shots.mjs scrolls through it
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    for (const a of $$('a[href^="#"]')) {
      a.addEventListener("click", (e) => {
        const target = a.getAttribute("href") === "#topo" ? 0 : $(a.getAttribute("href"));
        if (target === null) return;
        e.preventDefault();
        lenis.scrollTo(target, { duration: 1.4 });
      });
    }
  }
  const fontsIn = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);
  fontsIn.then(() => { intro(); scenes(); });
}

function charsOf(target, opts = {}) {
  return SplitText.create(target, { type: "words,chars", wordsClass: "w", aria: "auto", ...opts }).chars;
}

function intro() {
  const chars = charsOf(".hero__line");
  const screen = $("[data-storm-screen]");
  const pings = $$(".ping");
  const tl = gsap.timeline({ defaults: { ease: "expo.out" }, onComplete: absorb });
  tl.from(chars, { yPercent: 140, rotation: () => gsap.utils.random(-28, 28), scale: 0.3, opacity: 0, duration: 0.85, ease: "back.out(2.4)", stagger: 0.022 }, 0.1)
    .from(screen, { y: 300, rotationY: -80, rotationX: 35, scale: 0.55, opacity: 0, duration: 1.4 }, 0.25)
    .from(pings, { scale: 0, y: -120, rotation: () => gsap.utils.random(-45, 45), opacity: 0, duration: 0.7, ease: "back.out(2.6)", stagger: 0.17 }, 0.6);
  pings.forEach((p, i) => tl.to(p, { x: "+=5", duration: 0.045, repeat: 7, yoyo: true, ease: "none" }, 0.6 + i * 0.17 + 0.45));
  tl.from(".hero__stamp", { scale: 3.4, rotation: -30, opacity: 0, duration: 0.42, ease: "expo.in" }, ">0.05")
    .to([".hero__copy", ".storm"], { x: 7, y: -3, duration: 0.05, repeat: 5, yoyo: true, ease: "none" }, ">")
    .to(pings, { y: "-=14", rotation: () => gsap.utils.random(-10, 10), duration: 0.35, ease: "power2.out", stagger: 0.02 }, "<")
    .from("[data-rise]", { y: 34, opacity: 0, duration: 0.9, stagger: 0.12 }, "<0.1");
  root.classList.add("ready");

  if (matchMedia("(pointer: fine)").matches) {
    const rx = gsap.quickTo(screen, "rotationX", { duration: 0.8, ease: "power3" });
    const ry = gsap.quickTo(screen, "rotationY", { duration: 0.8, ease: "power3" });
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      ry(-16 + ((e.clientX - r.left) / r.width - 0.5) * 22);
      rx(6 - ((e.clientY - r.top) / r.height - 0.5) * 14);
    });
  }

  // scrolling on: the app swallows the notifications (desktop holds the hero still while it happens)
  function absorb() {
    const storm = $("[data-storm]");
    const cx = () => storm.offsetWidth * 0.5;
    const cy = () => storm.offsetHeight * 0.47;
    const swallow = (st) => gsap.timeline({ scrollTrigger: { scrub: 0.7, invalidateOnRefresh: true, ...st } })
      .to(pings, {
        x: (_i, p) => cx() - (p.offsetLeft + p.offsetWidth / 2),
        y: (_i, p) => cy() - (p.offsetTop + p.offsetHeight / 2),
        scale: 0.1, rotation: (i) => (i % 2 ? 200 : -200), opacity: 0, ease: "power2.in", stagger: 0.04,
      }, 0)
      .to(screen, { rotationY: 0, rotationX: 0, scale: 1.08, ease: "power1.inOut" }, 0)
      .to(screen, { scale: 1.14, duration: 0.08, yoyo: true, repeat: 1, ease: "power2.out" }, ">");
    gsap.matchMedia()
      .add("(min-width: 64.0625rem)", () => { swallow({ trigger: hero, start: "top top", end: "+=70%", pin: true }); })
      .add("(max-width: 64rem)", () => { swallow({ trigger: storm, start: "top 35%", end: "bottom 15%" }); });
    // this pin is made after every trigger below it: put it first and measure again, or they ignore its spacing
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  }
}

function scenes() {
  const mm = gsap.matchMedia();

  // section heads pop letter by letter
  for (const h of $$("main h2[data-split]")) {
    gsap.from(charsOf(h), {
      yPercent: 120, rotation: () => gsap.utils.random(-18, 18), opacity: 0, duration: 0.7, ease: "back.out(2.2)", stagger: 0.018,
      scrollTrigger: { trigger: h, start: "top 85%" },
    });
  }
  for (const l of $$(".lead")) gsap.from(l, { y: 30, opacity: 0, duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: l, start: "top 90%" } });

  // the store ribbon moves with the scroll and leans with its speed
  const track = $("[data-ribbon]");
  const lean = gsap.quickTo(track, "skewX", { duration: 0.5, ease: "power3" });
  ScrollTrigger.create({
    trigger: ".ribbon", start: "top bottom", end: "bottom top",
    onUpdate: (s) => {
      const w = track.firstElementChild.offsetWidth;
      gsap.set(track, { x: -((s.progress * w * 1.1) % w) });
      lean(gsap.utils.clamp(-14, 14, s.getVelocity() / -260));
    },
  });

  // coupons
  const tickets = $$(".ticket:not(.ticket--shot)");
  const fail = $("[data-fail]");
  const failFx = (ticket) => gsap.timeline({ paused: true })
    .to(ticket, { x: "+=10", duration: 0.05, repeat: 7, yoyo: true, ease: "none" })
    .to($(".check i", ticket), { scale: 1.8, duration: 0.18, yoyo: true, repeat: 1 }, 0)
    // o cupom com aviso não some: fica apagado no fim da lista, como no app
    .to(ticket, { y: 40, rotation: 7, opacity: 0.4, duration: 0.7, ease: "back.out(2)" }, ">0.1");
  mm.add("(min-width: 64.0625rem)", () => {
    // the tickets wrap at rest (no motion, no JS); the pinned reel lays them in one row
    const section = $(".coupons");
    section.classList.add("is-reel");
    const pin = $("[data-rack-pin]");
    const reel = $("[data-reel]");
    const dist = () => Math.max(0, reel.scrollWidth - (pin.clientWidth - parseFloat(getComputedStyle(pin).paddingLeft) * 2));
    const move = gsap.to(reel, {
      x: () => -dist(), ease: "none",
      scrollTrigger: { trigger: pin, start: "top top", end: () => "+=" + (dist() + innerHeight * 0.3), pin: true, scrub: 0.8, invalidateOnRefresh: true },
    });
    // tickets already in view when the pin starts land as the section arrives; the rest as the reel brings them
    const all = [...tickets, $(".ticket--shot")];
    const inView = all.filter((t) => t.offsetLeft + reel.offsetLeft < pin.clientWidth * 0.95);
    gsap.from(inView, { y: -260, rotation: 16, opacity: 0, duration: 1, ease: "back.out(1.7)", stagger: 0.14, scrollTrigger: { trigger: pin, start: "top 65%", toggleActions: "play none none reverse" } });
    for (const t of all.filter((t) => !inView.includes(t))) {
      gsap.from(t, { y: -220, rotation: 16, opacity: 0, duration: 0.9, ease: "back.out(1.7)", scrollTrigger: { trigger: t, containerAnimation: move, start: "left 96%", toggleActions: "play none none reverse" } });
    }
    const fx = failFx(fail);
    ScrollTrigger.create({ trigger: fail, containerAnimation: move, start: "center 45%", onEnter: () => fx.play(), onLeaveBack: () => fx.reverse() });
    return () => section.classList.remove("is-reel");
  });
  mm.add("(max-width: 64rem)", () => {
    for (const t of [...tickets, $(".ticket--shot")]) {
      gsap.from(t, { x: 140, y: 60, rotation: 10, opacity: 0, duration: 0.9, ease: "back.out(1.6)", scrollTrigger: { trigger: t, start: "top 88%" } });
    }
    const fx = gsap.timeline({ paused: true })
      .to(fail, { x: "+=8", duration: 0.05, repeat: 7, yoyo: true, ease: "none" })
      .to(fail, { y: 40, rotation: 7, opacity: 0.4, duration: 0.7, ease: "back.out(2)" }, ">0.1");
    ScrollTrigger.create({ trigger: fail, start: "center 55%", onEnter: () => fx.play(), onLeaveBack: () => fx.reverse() });
  });

  // promos: the masthead falls in, the shelf drops, the prices count
  gsap.from(charsOf(".mast__h"), {
    y: () => -gsap.utils.random(260, 520), rotation: () => gsap.utils.random(-35, 35), opacity: 0, duration: 1.1, ease: "bounce.out", stagger: { each: 0.045, from: "random" },
    scrollTrigger: { trigger: ".mast", start: "top 70%" },
  });
  gsap.from([".mast__lede", ".mast__tools"], { y: 30, opacity: 0, duration: 0.8, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: ".mast", start: "top 55%" } });
  const deals = $$(".deal");
  gsap.set(deals, { y: -300, rotation: () => gsap.utils.random(-12, 12), opacity: 0 });
  ScrollTrigger.batch(deals, {
    start: "top 92%", once: true,
    onEnter: (batch) => {
      gsap.to(batch, { y: 0, rotation: 0, opacity: 1, duration: 1, ease: "bounce.out", stagger: 0.08, overwrite: true });
      for (const [i, d] of batch.entries()) {
        const span = $(".price span", d);
        const v = Number($(".price", d).dataset.price);
        const o = { n: 0 };
        gsap.to(o, { n: v, duration: 1.3, delay: 0.25 + i * 0.08, ease: "power3.out", onUpdate: () => { span.textContent = brl(o.n).slice(3); } });
      }
    },
  });

  // the assistant
  gsap.from(".helper__face", { scale: 0, rotation: -120, duration: 0.9, ease: "back.out(2)", scrollTrigger: { trigger: ".helper", start: "top 75%" } });
  gsap.from(".helper__shot img", { rotationY: 70, x: 160, opacity: 0, duration: 1.3, ease: "expo.out", scrollTrigger: { trigger: ".helper__shot", start: "top 80%" } });
  gsap.from(".try__asks .ask", { y: 30, scale: 0.7, opacity: 0, duration: 0.6, ease: "back.out(2.4)", stagger: 0.09, scrollTrigger: { trigger: ".try__asks", start: "top 92%" } });

  // groups: the screens turn in, the list lands and ticks
  const crew = gsap.timeline({ scrollTrigger: { trigger: "[data-crew]", start: "top 72%" } });
  crew.from(".crew__shot--a", { rotationY: -180, x: -140, duration: 1.4, ease: "expo.out" }, 0)
    .from(".crew__shot--b", { rotationY: 180, x: 140, duration: 1.4, ease: "expo.out" }, 0.15)
    .from(".list", { y: 120, scale: 0.6, rotation: -10, opacity: 0, duration: 0.8, ease: "back.out(2)" }, 0.7);
  $$("[data-tick]").forEach((li, i) => {
    crew.add(() => li.classList.add("is-ticked"), 1.3 + i * 0.35)
      .fromTo($("i", li), { scale: 1 }, { scale: 1.45, duration: 0.14, yoyo: true, repeat: 1, ease: "power2.out", immediateRender: false }, 1.3 + i * 0.35);
  });

  // the close: coins rain and pile
  const coins = $("[data-coins]");
  const close = $(".close");
  ScrollTrigger.create({
    trigger: close, start: "top 55%", once: true,
    onEnter: () => {
      const H = close.offsetHeight;
      for (let i = 0; i < 18; i++) {
        const c = el("img");
        c.src = "img/coin-96.webp"; c.alt = "";
        c.style.left = `${gsap.utils.random(2, 94)}%`;
        coins.append(c);
        gsap.fromTo(c, { y: -160, rotation: gsap.utils.random(-180, 180), scaleX: 1 }, {
          y: H - gsap.utils.random(60, 150), rotation: gsap.utils.random(-30, 30), duration: gsap.utils.random(1.1, 1.8), ease: "bounce.out", delay: i * 0.07,
        });
        gsap.to(c, { scaleX: -1, duration: 0.25, repeat: 5, yoyo: true, ease: "sine.inOut", delay: i * 0.07 });
      }
    },
  });

  // magnetic actions
  if (matchMedia("(pointer: fine)").matches) {
    for (const m of $$("[data-magnet]")) {
      const mx = gsap.quickTo(m, "x", { duration: 0.4, ease: "power3" });
      const my = gsap.quickTo(m, "y", { duration: 0.4, ease: "power3" });
      m.addEventListener("pointermove", (e) => {
        const r = m.getBoundingClientRect();
        mx((e.clientX - r.left - r.width / 2) * 0.3);
        my((e.clientY - r.top - r.height / 2) * 0.4);
      });
      m.addEventListener("pointerleave", () => { mx(0); my(0); });
    }
  }
  // scenes() starts after the fonts, often after "load" has fired: measure again once everything has its size
  if (document.readyState === "complete") ScrollTrigger.refresh();
  else addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
}
