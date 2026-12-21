document.querySelectorAll(".product-carousel").forEach(function (carousel) {
  const images = Array.from(carousel.querySelectorAll("img"));

  if (!images.length) {
    return;
  }

  let current = Math.max(
    images.findIndex((image) => image.classList.contains("is-active")),
    0,
  );

  function showImage(index) {
    current = (index + images.length) % images.length;

    if (carousel.closest("dialog")) queueMicrotask(updateCounter);
    images.forEach((image, imageIndex) =>
      image.classList.toggle("is-active", imageIndex === current),
    );

    carousel
      .querySelectorAll(".carousel-dot")
      .forEach((dot, dotIndex) =>
        dot.classList.toggle("is-active", dotIndex === current),
      );
  }

  if (images.length === 1) {
    return;
  }

  const previous = document.createElement("button");
  previous.className = "carousel-arrow prev";
  previous.type = "button";
  previous.setAttribute("aria-label", "Imagem anterior");
  previous.innerHTML = "&#8249;";
  previous.addEventListener("click", () => showImage(current - 1));

  const next = document.createElement("button");
  next.className = "carousel-arrow next";
  next.type = "button";
  next.setAttribute("aria-label", "Próxima imagem");
  next.innerHTML = "&#8250;";
  next.addEventListener("click", () => showImage(current + 1));

  const dots = document.createElement("div");
  dots.className = "carousel-dots";

  images.forEach(function (_, imageIndex) {
    const dot = document.createElement("button");
    dot.className = "carousel-dot";
    dot.type = "button";
    dot.setAttribute("aria-label", "Ir para imagem " + (imageIndex + 1));
    dot.addEventListener("click", () => showImage(imageIndex));
    dots.appendChild(dot);
  });

  carousel.append(previous, next, dots);
  showImage(current);
});

const menu = document.querySelector("#menu");
const links = document.querySelector("nav");
function toggleMenu(open) {
  links.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
}
menu.onclick = () => toggleMenu(!links.classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") toggleMenu(false);
});

const cards = [...document.querySelectorAll(".product-card")];
const input = document.querySelector("input");
const clear = document.querySelector("#produtos [data-all]");
const aliases = [
  "cestas presentes",
  "canecas sublimação",
  "copos sublimação",
  "festas lembrancinhas cinema",
  "festas lembrancinhas papelaria",
  "festas papelaria decoração",
];
const normalize = (str) =>
  str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
cards.forEach((card, i) => {
  const name = card.querySelector("h3").textContent.trim();
  card.dataset.search = normalize(name + " " + aliases[i]);
  card.querySelector(".order").href =
    "https://wa.me/556198139041?text=" +
    encodeURIComponent("Olá! Gostaria de um orçamento para " + name + ".");
});
function filter(category) {
  if (category !== undefined) input.value = "";
  const query = normalize(input.value.trim());
  let count = 0;
  cards.forEach((card) => {
    card.hidden = category
      ? card.dataset.cat !== category
      : !query.split(/\s+/).every((word) => card.dataset.search.includes(word));
    if (!card.hidden) count++;
  });
  clear.hidden = !category && !query;
  document.querySelector("#status").textContent = clear.hidden
    ? ""
    : count
      ? count + (count === 1 ? " produto encontrado" : " produtos encontrados")
      : "Nenhum produto encontrado. Tente caneca, cesta ou festa.";
}
document.querySelectorAll("[data-all],.category").forEach((link) => {
  link.onclick = () => filter(link.dataset.cat || "");
});
input.form.onsubmit = (e) => {
  e.preventDefault();
  filter();
  document.querySelector("#produtos").scrollIntoView();
};

const header = document.querySelector("header");
const sections = Array.from(links.querySelectorAll("a"), (link) => ({
  link,
  section: document.querySelector(link.hash),
}));
function updateNavigation() {
  const progress = Math.min(1, Math.max(0, window.scrollY / 180));
  header.style.setProperty("--progress", progress.toFixed(3));
  header.classList.toggle("compact", progress > 0.5);
  const marker = Math.max(110, Math.min(240, innerHeight * 0.3));
  const active = sections.findLast(
    (item) => item.section.getBoundingClientRect().top <= marker,
  );
  for (const item of sections) {
    if (item === active) {
      if (!item.link.hasAttribute("aria-current"))
        item.link.setAttribute("aria-current", "location");
    } else item.link.removeAttribute("aria-current");
  }
}
let pending = false;
window.addEventListener(
  "scroll",
  () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      updateNavigation();
      pending = false;
    });
  },
  { passive: true },
);
new ResizeObserver(updateNavigation).observe(document.body);
updateNavigation();

const brief = document.querySelector("#brief");
const product = brief.querySelector("select");
const gallery = document.querySelector("#gallery");
const stage = gallery.querySelector(".photo-stage");
let origin;
function updateCounter() {
  const photos = [...stage.querySelectorAll("img")];
  gallery.querySelector('[role="status"]').textContent =
    photos.findIndex((photo) => photo.classList.contains("is-active")) +
    1 +
    " / " +
    photos.length;
}
cards.forEach((card) => {
  const title = card.querySelector("h3").textContent.trim();
  product.add(new Option(title, title));
  const carousel = card.querySelector(".product-carousel");
  const zoom = document.createElement("button");
  zoom.className = "zoom";
  zoom.setAttribute("aria-label", "Ampliar fotos de " + title);
  zoom.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg>';
  carousel.insertBefore(zoom, carousel.querySelector(".prev"));
  zoom.onclick = () => {
    origin = carousel.parentElement;
    stage.append(carousel);
    gallery.querySelector("h3").textContent = title;
    gallery.querySelector("a").href = card.querySelector(".order").href;
    updateCounter();
    gallery.showModal();
  };
  let start;
  carousel.addEventListener(
    "touchstart",
    (e) => {
      start = e.touches[0];
    },
    { passive: true },
  );
  carousel.addEventListener(
    "touchend",
    (e) => {
      if (!start) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      if (
        Math.abs(dx) > 46 &&
        Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - start.clientY)
      ) {
        carousel.querySelector(dx < 0 ? ".next" : ".prev")?.click();
      }
      start = null;
    },
    { passive: true },
  );
});
gallery.querySelector("button").onclick = () => gallery.close();
gallery.onclick = (e) => {
  if (e.target === gallery) gallery.close();
};
gallery.onkeydown = (e) => {
  if (e.key === "ArrowRight" || e.key === "ArrowLeft")
    stage.querySelector(e.key === "ArrowRight" ? ".next" : ".prev")?.click();
};
gallery.onclose = () => {
  origin.append(stage.firstElementChild);
  origin.querySelector(".zoom").focus({ preventScroll: true });
};
brief.onsubmit = () => {
  const idea = brief.querySelector("textarea").value.trim();
  brief.elements.namedItem("text").value = [
    "Olá! Gostaria de um orçamento da Mimo & Arte.",
    "Produto: " + product.value,
    "Quantidade: " + brief.querySelector("#quantity").value,
    idea && "Personalização: " + idea,
    "Qual é o valor e o prazo?",
  ]
    .filter(Boolean)
    .join("\n");
};

const motion = matchMedia("(prefers-reduced-motion: reduce)");
const entrances = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entrances.unobserve(entry.target);
      if (entry.target.matches(".testi-card")) {
        entry.target.classList.add("arrived");
        continue;
      }
      if (!motion.matches)
        entry.target.animate(
          [
            { opacity: 0, translate: "0 14px" },
            { opacity: 1, translate: "0 0" },
          ],
          { duration: 560, easing: "cubic-bezier(.24,.1,.25,1)" },
        );
    }
  },
  { threshold: 0.04 },
);
document
  .querySelectorAll(
    ".heading,.categories,.product-card,#sobre,.instructions,#brief,.testi-card,.footer-grid",
  )
  .forEach((el) => entrances.observe(el));
