import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const mobile = matchMedia("(max-width:800px)");
const reduced = matchMedia("(prefers-reduced-motion:reduce)");
const state = {
  material: "marmore",
  piece: false,
  zoom: false,
  scroll: 0,
  paused: reduced.matches,
};
const menu = $("#menu"),
  nav = $("nav");
function toggleMenu(open = false) {
  menu.hidden = !mobile.matches;
  nav.hidden = mobile.matches && !open;
  menu.setAttribute("aria-expanded", String(open));
}
toggleMenu();
mobile.onchange = () => toggleMenu();
menu.onclick = () => toggleMenu(nav.hidden);
nav.onclick = () => toggleMenu();
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && mobile.matches && !nav.hidden) {
    toggleMenu();
    menu.focus();
  }
});
function locate() {
  $("header").classList.toggle("down", scrollY > 20);
  const active =
    innerHeight + scrollY >= document.documentElement.scrollHeight - 3
      ? $("#contato")
      : all("main section,footer")
          .filter((s) => s.getBoundingClientRect().top < innerHeight * 0.48)
          .pop();
  for (const link of all("nav a")) {
    if (link.hash === "#" + active?.id)
      link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("scroll", locate, { passive: true });
locate();
let heroUpdate, modelUpdate;
const loader = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      loader.unobserve(entry.target);
      if (
        navigator.connection?.saveData ||
        !document.createElement("canvas").getContext("webgl2")
      )
        continue;
      import("./scene.js")
        .then(async ({ start }) => {
          const update = await start(entry.target, state);
          if (entry.target.id === "stone") heroUpdate = update;
          else modelUpdate = update;
          await update();
        })
        .catch(() => entry.target.classList.remove("ready"));
    }
  },
  { rootMargin: "250px" },
);
all(".stage").forEach((el) => loader.observe(el));
let motion;
function animate() {
  motion?.revert();
  state.scroll = 0;
  $("#motion").hidden = reduced.matches;
  $("#motion").textContent = state.paused
    ? "Ativar movimento"
    : "Pausar movimento";
  document.body.classList.toggle("paused", state.paused);
  heroUpdate?.();
  modelUpdate?.();
  if (state.paused) return;
  motion = gsap.context(() => {
    ScrollTrigger.create({
      trigger: "#inicio",
      start: "top top",
      end: "bottom top",
      onUpdate: (t) => (state.scroll = t.progress),
    });
    gsap.fromTo(
      ".story-image img",
      { scale: 1.43, filter: "brightness(.65)" },
      {
        scale: 1,
        filter: "brightness(1)",
        scrollTrigger: {
          trigger: "#pedra",
          start: "top 80%",
          end: "bottom 80%",
          scrub: true,
        },
      },
    );
    all("article,.gallery,video").forEach((el) =>
      gsap.from(el, {
        clipPath: "inset(0 0 40% 0)",
        y: 18,
        duration: 0.75,
        scrollTrigger: { trigger: el, start: "top 94%", once: true },
      }),
    );
  });
}
$("#motion").onclick = () => {
  state.paused = !state.paused;
  animate();
};
reduced.onchange = () => {
  state.paused = reduced.matches;
  animate();
};
animate();
const quote = $("#quote");
function configure() {
  const name = state.material === "granito" ? "granito" : "mármore";
  const view = state.piece ? "peca" : "ilha";
  const img = $("#model img");
  img.src = "/" + view + "-" + state.material + ".webp";
  img.alt = "Simulação de " + (state.piece ? "peça" : "ilha") + " em " + name;
  $("#model").classList.toggle("near", state.zoom);
  $("#detail").textContent =
    name === "granito"
      ? "Granito · Fundo escuro com grãos claros."
      : "Mármore · Fundo claro com veios em cinza.";
  for (const el of all("[data-material]"))
    el.setAttribute(
      "aria-pressed",
      String(el.dataset.material === state.material),
    );
  $("#piece").textContent = state.piece ? "Ver cozinha" : "Ver peça";
  $("#zoom").textContent = state.zoom ? "Afastar −" : "Aproximar ＋";
  for (const key of ["piece", "zoom"])
    $("#" + key).setAttribute("aria-pressed", String(state[key]));
  quote.textContent = "Consultar " + name + " ↗";
  quote.href =
    $(".budget").href +
    "?text=" +
    encodeURIComponent(
      "Olá! Gostaria de consultar disponibilidade e orçamento para " +
        (state.piece ? "uma peça" : "uma bancada") +
        " em " +
        name +
        ".",
    );
  modelUpdate?.().catch(() => $("#model").classList.remove("ready"));
}
for (const el of all("[data-material]"))
  el.onclick = () => {
    state.material = el.dataset.material;
    configure();
    if (!state.paused)
      gsap.fromTo("#model", { opacity: 0.62 }, { opacity: 1, duration: 0.45 });
  };
for (const key of ["piece", "zoom"])
  $("#" + key).onclick = () => {
    state[key] = !state[key];
    configure();
  };
configure();
const gallery = $(".gallery"),
  photos = all(".gallery a"),
  dialog = $("dialog");
let current = 0;
function show(index) {
  current = (index + photos.length) % photos.length;
  photos.forEach((a, i) => (a.hidden = i !== current));
  const active = photos[current];
  const caption =
    current +
    1 +
    " / " +
    photos.length +
    " · " +
    active.querySelector("span").textContent;
  all("output").forEach((o) => (o.textContent = caption));
  if (dialog.open) $("dialog img").src = active.href;
  $("dialog img").alt = active.querySelector("img").alt;
  if (!state.paused)
    gsap.fromTo(
      dialog.open ? $("dialog img") : active,
      { opacity: 0.5, x: 12 },
      { opacity: 1, x: 0, duration: 0.36 },
    );
}
gallery.classList.add("enhanced");
gallery.nextElementSibling.hidden = false;
show(0);
photos.forEach(
  (a) =>
    (a.onclick = (e) => {
      if (!dialog.showModal || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      $("dialog img").src = a.href;
      dialog.showModal();
    }),
);
$("#close").onclick = () => dialog.close();
dialog.onclose = () => photos[current].focus({ preventScroll: true });
all("[data-dir]").forEach(
  (b) => (b.onclick = () => show(current + Number(b.dataset.dir))),
);
$("#projetos").onkeydown = (e) => {
  if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
  e.preventDefault();
  const focused = photos.includes(document.activeElement);
  show(current + (e.key === "ArrowRight" ? 1 : -1));
  if (focused) photos[current].focus({ preventScroll: true });
};
for (const area of [gallery, dialog]) {
  let start;
  area.ontouchstart = (e) => (start = e.touches[0]);
  area.ontouchend = (e) => {
    if (!start) return;
    const end = e.changedTouches[0],
      dx = end.clientX - start.clientX;
    if (
      Math.abs(dx) > 50 &&
      Math.abs(dx) > Math.abs(end.clientY - start.clientY)
    )
      show(current + (dx < 0 ? 1 : -1));
    start = null;
  };
}
document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="https://wa.me/"]');
  if (link)
    window.dispatchEvent(
      new CustomEvent("whatsapp_click", {
        detail: { section: link.closest("section,footer")?.id || "header" },
      }),
    );
});

document.querySelector(".choices").hidden = false;
document.querySelector("#materiais .controls").hidden = false;
