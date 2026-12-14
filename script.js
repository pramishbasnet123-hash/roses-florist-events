// Motion, rail gallery, service preview, menu and form check. No libraries.

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Hero title slide-in */
const startPage = () => {
  document.body.classList.add("ready");
  document.querySelectorAll(".reveal").forEach((item, i) => {
    item.style.transitionDelay = `${(i % 4) * 70}ms`;
  });
};
if (document.readyState === "complete") {
  requestAnimationFrame(startPage);
} else {
  window.addEventListener("load", () => requestAnimationFrame(startPage), { once: true });
}

/* Manifesto: split the statement into words that light up on scroll */
const manifestoText = document.getElementById("manifestoText");
let manifestoWords = [];

if (manifestoText) {
  manifestoWords = manifestoText.textContent.trim().split(/\s+/).map((word) => {
    const span = document.createElement("span");
    span.className = "word";
    span.textContent = word;
    return span;
  });
  manifestoText.textContent = "";
  manifestoWords.forEach((word, i) => {
    manifestoText.appendChild(word);
    if (i < manifestoWords.length - 1) manifestoText.appendChild(document.createTextNode(" "));
  });
}

const lightManifesto = () => {
  if (!manifestoWords.length) return;
  if (reduced) {
    manifestoWords.forEach((word) => word.classList.add("lit"));
    return;
  }
  const rect = manifestoText.getBoundingClientRect();
  const vh = window.innerHeight;
  const p = Math.min(Math.max((vh * 0.82 - rect.top) / (rect.height + vh * 0.3), 0), 1);
  const upTo = Math.round(p * manifestoWords.length * 1.3);
  manifestoWords.forEach((word, i) => word.classList.toggle("lit", i < upTo));
};

/* Count the stat numbers up when they come into view */
const countUp = (el) => {
  const final = el.dataset.final || el.textContent.trim();
  const digits = final.replace(/\D/g, "");
  const target = parseInt(digits, 10);
  if (!Number.isFinite(target)) return;
  const suffix = final.replace(/[0-9]/g, "");
  const started = performance.now();

  const tick = () => {
    const p = Math.min((performance.now() - started) / 1400, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = String(Math.round(target * eased)).padStart(digits.length, "0") + suffix;
    if (p < 1) setTimeout(tick, 40);
  };
  tick();
};

/* Header state and scroll progress */
const header = document.getElementById("header");
const progress = document.getElementById("progress");
const heroImg = document.getElementById("heroImg");
const heroInner = document.querySelector(".hero-inner");
const showcase = document.querySelector(".showcase");
const showcaseImg = document.getElementById("showcaseImg");

const onScroll = () => {
  const y = window.scrollY;
  const vh = window.innerHeight;
  header.classList.toggle("scrolled", y > 30);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${max > 0 ? (y / max) * 100 : 0}%`;

  if (!reduced) {
    heroImg.style.transform = `translateY(${Math.min(y * 0.18, 160)}px) scale(1.08)`;

    if (heroInner) {
      const fade = Math.min(y / (vh * 0.85), 1);
      heroInner.style.transform = `translateY(${y * 0.2}px)`;
      heroInner.style.opacity = String(1 - fade * 0.95);
    }

    if (showcase && showcaseImg && window.innerWidth > 780) {
      const rect = showcase.getBoundingClientRect();
      const p = Math.min(Math.max((vh - rect.top) / (vh + rect.height), 0), 1);
      showcaseImg.style.transform = `translateY(${(p - 0.5) * -70}px) scale(${1.24 - p * 0.14})`;
    }
  }

  lightManifesto();
};
window.addEventListener("scroll", onScroll, { passive: true });

/* Reveal on scroll */
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
  );
  document.querySelectorAll(".reveal").forEach((item) => io.observe(item));
} else {
  document.querySelectorAll(".reveal").forEach((item) => item.classList.add("visible"));
}

/* Stat counters */
const statNums = document.querySelectorAll(".stat-num");
statNums.forEach((el) => { el.dataset.final = el.textContent.trim(); });

if (!reduced && "IntersectionObserver" in window) {
  const statIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        countUp(entry.target);
        statIO.unobserve(entry.target);
      });
    },
    { threshold: 0.5 }
  );
  statNums.forEach((el) => statIO.observe(el));
}

/* Mobile menu */
const menuBtn = document.getElementById("menuBtn");
const siteNav = document.getElementById("siteNav");

const closeMenu = () => {
  siteNav.classList.remove("open");
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.textContent = "Menu";
  document.body.style.overflow = "";
};

menuBtn.addEventListener("click", () => {
  const open = !siteNav.classList.contains("open");
  siteNav.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.textContent = open ? "Close" : "Menu";
  document.body.style.overflow = open ? "hidden" : "";
});

siteNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

/* Rail gallery: arrows, drag and keyboard */
const rail = document.getElementById("rail");
const railPrev = document.getElementById("railPrev");
const railNext = document.getElementById("railNext");

const railStep = () => rail.querySelector(".rail-item").getBoundingClientRect().width + 16;

railPrev.addEventListener("click", () => rail.scrollBy({ left: -railStep(), behavior: "smooth" }));
railNext.addEventListener("click", () => rail.scrollBy({ left: railStep(), behavior: "smooth" }));

rail.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight") rail.scrollBy({ left: railStep(), behavior: "smooth" });
  if (event.key === "ArrowLeft") rail.scrollBy({ left: -railStep(), behavior: "smooth" });
});

let dragging = false;
let dragStartX = 0;
let dragStartScroll = 0;

rail.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "mouse" && event.button !== 0) return;
  dragging = true;
  dragStartX = event.clientX;
  dragStartScroll = rail.scrollLeft;
  rail.classList.add("dragging");
});

rail.addEventListener("pointermove", (event) => {
  if (!dragging) return;
  rail.scrollLeft = dragStartScroll - (event.clientX - dragStartX);
});

const stopDrag = () => {
  dragging = false;
  rail.classList.remove("dragging");
};
rail.addEventListener("pointerup", stopDrag);
rail.addEventListener("pointercancel", stopDrag);
rail.addEventListener("pointerleave", stopDrag);

/* Service rows: image preview follows the pointer */
const preview = document.getElementById("servicePreview");
const previewImg = preview.querySelector("img");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

if (finePointer && !reduced) {
  let px = 0, py = 0, tx = 0, ty = 0;

  const loop = () => {
    px += (tx - px) * 0.16;
    py += (ty - py) * 0.16;
    preview.style.left = `${px}px`;
    preview.style.top = `${py}px`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  document.querySelectorAll(".service").forEach((row) => {
    row.addEventListener("pointerenter", () => {
      previewImg.src = row.dataset.img;
      preview.classList.add("on");
    });
    row.addEventListener("pointerleave", () => preview.classList.remove("on"));
  });

  document.addEventListener("pointermove", (event) => {
    tx = event.clientX;
    ty = event.clientY;
  });
}

/* Custom cursor ring */
const cursor = document.getElementById("cursor");
if (finePointer && !reduced) {
  let cx = 0, cy = 0, mx = 0, my = 0;

  document.addEventListener("pointermove", (event) => {
    mx = event.clientX;
    my = event.clientY;
    cursor.classList.add("on");
  });

  const drawCursor = () => {
    cx += (mx - cx) * 0.2;
    cy += (my - cy) * 0.2;
    cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
    requestAnimationFrame(drawCursor);
  };
  requestAnimationFrame(drawCursor);

  document.querySelectorAll("a, button, summary, .rail").forEach((el) => {
    el.addEventListener("pointerenter", () => cursor.classList.add("grow"));
    el.addEventListener("pointerleave", () => cursor.classList.remove("grow"));
  });
}

/* Quote form check. Nothing is sent. */
const form = document.getElementById("quoteForm");
const note = document.getElementById("formNote");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  let ok = true;

  form.querySelectorAll("[required]").forEach((field) => {
    const row = field.closest(".form-row");
    const empty = !field.value.trim();
    row.classList.toggle("invalid", empty);
    field.setAttribute("aria-invalid", String(empty));
    if (empty && ok) {
      field.focus();
      ok = false;
    }
  });

  if (!ok) {
    note.textContent = "Add your name, phone and event type first.";
    note.classList.remove("ok");
    return;
  }

  note.textContent = "Noted. This demo page does not send yet — call or use WhatsApp to reach us today.";
  note.classList.add("ok");
  form.reset();
});

/* Footer year */
document.getElementById("year").textContent = new Date().getFullYear();

onScroll();
