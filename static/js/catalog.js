(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];

  // La portada utiliza una imagen fija; no se carga ningún video.
  const search = $("#search");
  const count = $("#count");
  const empty = $("#empty");
  const sections = $$(".creator-section");
  const checks = $$(".filter-check");
  const selected = (type) => checks.filter((box) => box.dataset.filter === type && box.checked).map((box) => box.value);
  const matchesAny = (value, options) => options.length === 0 || options.includes(value);

  // En cada grupo se permite elegir varias opciones (OR); entre grupos los filtros se combinan (AND).
  function filterCatalog() {
    const query = (search?.value || "").trim().toLocaleLowerCase("es");
    const genders = selected("gender");
    const creators = selected("creator");
    const occasions = selected("occasion");
    let total = 0;
    sections.forEach((section) => {
      let sectionTotal = 0;
      section.querySelectorAll(".product").forEach((card) => {
        const searchable = [card.dataset.name, card.dataset.brand, card.dataset.creator].join(" ").toLocaleLowerCase("es");
        const visible = (!query || searchable.includes(query)) &&
          matchesAny(card.dataset.gender, genders) &&
          matchesAny(card.dataset.creator, creators) &&
          matchesAny(card.dataset.occasion, occasions);
        card.hidden = !visible;
        if (visible) { sectionTotal++; total++; }
      });
      section.hidden = sectionTotal === 0;
    });
    if (count) count.textContent = `${total} FRAGANCIAS`;
    if (empty) empty.hidden = total !== 0;
  }
  search?.addEventListener("input", filterCatalog);
  checks.forEach((box) => box.addEventListener("change", filterCatalog));

  // Bolsa persistente en el navegador del cliente.
  const STORAGE_KEY = "carloParfumBagV1";
  let bag = [];
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (Array.isArray(saved)) bag = saved.filter((item) => item && item.slug && item.name && Number(item.qty) > 0);
  } catch (_) { bag = []; }
  const drawer = $("#bag-drawer");
  const overlay = $("#bag-overlay");
  const bagItems = $("#bag-items");
  const bagCount = $("#bag-count");
  const saveBag = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(bag)); } catch (_) {} };
  function openBag() {
    drawer?.classList.add("open");
    if (overlay) overlay.hidden = false;
    drawer?.setAttribute("aria-hidden", "false");
    document.body.classList.add("bag-open");
  }
  function closeBag() {
    drawer?.classList.remove("open");
    if (overlay) overlay.hidden = true;
    drawer?.setAttribute("aria-hidden", "true");
    document.body.classList.remove("bag-open");
  }
  function renderBag() {
    const total = bag.reduce((sum, item) => sum + Number(item.qty || 0), 0);
    if (bagCount) bagCount.textContent = total;
    const totalNode = $("#bag-total");
    if (totalNode) totalNode.textContent = total;
    if (!bagItems) return;
    bagItems.replaceChildren();
    if (!bag.length) {
      const note = document.createElement("p");
      note.className = "bag-empty";
      note.append("Tu bolsa está vacía.");
      const sub = document.createElement("span");
      sub.textContent = "Explora la colección y añade tus fragancias favoritas.";
      note.append(document.createElement("br"), sub);
      bagItems.append(note);
    }
    bag.forEach((item) => {
      const row = document.createElement("div"); row.className = "bag-item";
      const info = document.createElement("div"); info.className = "bag-item-info";
      const maker = document.createElement("small"); maker.textContent = item.creator || "CARLO PARFUM";
      const name = document.createElement("b"); name.textContent = item.name;
      const qty = document.createElement("span"); qty.textContent = `Cantidad: ${item.qty}`;
      info.append(maker, name, qty);
      const actions = document.createElement("div"); actions.className = "bag-item-actions";
      const makeButton = (label, title, handler) => { const button = document.createElement("button"); button.type = "button"; button.textContent = label; button.title = title; button.addEventListener("click", handler); return button; };
      actions.append(
        makeButton("−", "Quitar una unidad", () => changeQuantity(item.slug, -1)),
        makeButton("+", "Añadir una unidad", () => changeQuantity(item.slug, 1)),
        makeButton("×", "Eliminar perfume", () => { bag = bag.filter((entry) => entry.slug !== item.slug); saveBag(); renderBag(); })
      );
      row.append(info, actions); bagItems.append(row);
    });
    const message = bag.map((item) => `${item.qty} x ${item.name} (${item.creator || ""})`).join("\n");
    const checkout = $("#checkout-bag");
    if (checkout) {
      checkout.href = "https://wa.me/573010452852?text=" + encodeURIComponent("Hola, quiero consultar por estos perfumes de CARLO PARFUM:\n" + message);
      checkout.setAttribute("aria-disabled", bag.length ? "false" : "true");
    }
  }
  function changeQuantity(slug, delta) {
    const item = bag.find((entry) => entry.slug === slug);
    if (!item) return;
    item.qty = Number(item.qty) + delta;
    if (item.qty <= 0) bag = bag.filter((entry) => entry.slug !== slug);
    saveBag(); renderBag();
  }
  function addToBag(slug, name, creator) {
    const existing = bag.find((item) => item.slug === slug);
    if (existing) existing.qty = Number(existing.qty) + 1;
    else bag.push({ slug, name, creator, qty: 1 });
    saveBag(); renderBag(); openBag();
  }
  $$(".add-bag").forEach((button) => button.addEventListener("click", (event) => {
    event.preventDefault(); event.stopPropagation();
    addToBag(button.dataset.slug, button.dataset.name, button.dataset.creator);
  }));
  $("#open-bag")?.addEventListener("click", openBag);
  $("#close-bag")?.addEventListener("click", closeBag);
  overlay?.addEventListener("click", closeBag);
  $("#clear-bag")?.addEventListener("click", () => { bag = []; saveBag(); renderBag(); });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeBag(); });
  renderBag();
  filterCatalog();

  // Test de personalidad: recomienda únicamente perfumes presentes en el catálogo.
  const quizButton = $("#quiz-submit");
  const quizResults = $("#quiz-results");
  const vibeTones = {
    fresco: ["azul", "verde"],
    dulce: ["rosa", "ambar", "dorado"],
    intenso: ["rojo", "oscuro", "ambar"],
    elegante: ["ambar", "dorado", "oscuro"]
  };
  quizButton?.addEventListener("click", () => {
    const vibe = $("#quiz-vibe")?.value || "fresco";
    const gender = $("#quiz-gender")?.value || "Unisex";
    const occasion = $("#quiz-occasion")?.value || "Cualquiera";
    const tones = vibeTones[vibe] || vibeTones.fresco;
    const all = $$("#catalog-groups .product");
    let matches = all.filter(card =>
      (card.dataset.gender === gender || card.dataset.gender === "Unisex") &&
      tones.includes(card.dataset.tone) &&
      (occasion === "Cualquiera" || (card.dataset.occasion || "").toLowerCase().includes(occasion.toLowerCase()))
    );
    if (matches.length < 3) {
      const fallback = all.filter(card =>
        (card.dataset.gender === gender || card.dataset.gender === "Unisex") && tones.includes(card.dataset.tone)
      );
      matches = [...new Set([...matches, ...fallback])];
    }
    matches = matches.slice(0, 3);
    if (!quizResults) return;
    quizResults.replaceChildren();
    const heading = document.createElement("h3");
    heading.textContent = matches.length ? "Tus fragancias recomendadas" : "Estamos preparando tu recomendación";
    quizResults.append(heading);
    if (!matches.length) {
      const note = document.createElement("p");
      note.textContent = "No encontramos una coincidencia exacta. Escríbenos y te ayudamos a elegir.";
      quizResults.append(note);
      return;
    }
    const list = document.createElement("div"); list.className = "quiz-recommendations";
    matches.forEach(card => {
      const titleLink = card.querySelector(".product-info h4 a");
      const photo = card.querySelector(".product-photo-link img");
      const item = document.createElement("a"); item.className = "quiz-recommendation";
      item.href = titleLink?.getAttribute("href") || "#catalogo";
      if (photo?.getAttribute("src")) { const image = document.createElement("img"); image.src = photo.getAttribute("src"); image.alt = ""; image.loading = "lazy"; item.append(image); }
      const copy = document.createElement("span");
      const name = document.createElement("b"); name.textContent = titleLink?.textContent?.trim() || "Fragancia Z-MEN";
      const notes = document.createElement("small"); notes.textContent = card.querySelector(".notes")?.textContent?.trim() || "Descubre sus notas";
      copy.append(name, notes); item.append(copy); list.append(item);
    });
    quizResults.append(list);
    const help = document.createElement("a"); help.className = "quiz-help";
    help.href = "https://wa.me/573010452852?text=" + encodeURIComponent("Hola Z-MEN, hice el test de personalidad y quiero ayuda para elegir mi perfume.");
    help.target = "_blank"; help.rel = "noopener"; help.textContent = "¿Quieres ayuda para decidir? Escríbenos por WhatsApp ↗";
    quizResults.append(help);
  });

})();

// Microinteracciones premium: revelado al desplazarse, brillo dinámico y navegación fluida.
(() => {
  "use strict";
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  // Barra de progreso de lectura y botón volver arriba.
  const progress = document.createElement("div");
  progress.className = "zmen-progress";
  progress.setAttribute("aria-hidden", "true");
  progress.innerHTML = "<span></span>";
  document.body.append(progress);
  const progressFill = progress.firstElementChild;
  const backTop = document.createElement("button");
  backTop.className = "zmen-top";
  backTop.type = "button";
  backTop.setAttribute("aria-label", "Volver al inicio");
  backTop.title = "Volver al inicio";
  backTop.textContent = "↑";
  document.body.append(backTop);
  const updateScrollUI = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, window.scrollY / max * 100)) : 0;
    progressFill.style.width = `${pct}%`;
    backTop.classList.toggle("visible", window.scrollY > 480);
  };
  window.addEventListener("scroll", updateScrollUI, { passive: true });
  window.addEventListener("resize", updateScrollUI, { passive: true });
  backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));
  updateScrollUI();

  // Los bloques y productos aparecen con suavidad al entrar en pantalla.
  const revealTargets = document.querySelectorAll(
    ".top-picks-heading,.top-pick-card,.quiz-copy,.quiz-panel,.visual-heading,.visual-gallery figure,.winner-cta>div,.winner-cta>.gold,.section-title,.creator-section>h3,.product,.brand-portrait,.reviews"
  );
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealTargets.forEach(el => el.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("zmen-reveal", "is-visible");
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealTargets.forEach((el, index) => {
      el.classList.add("zmen-reveal");
      el.style.transitionDelay = `${Math.min(index % 4, 3) * 65}ms`;
      observer.observe(el);
    });
  }

  // Reflejo dorado que sigue el puntero sin bloquear botones ni enlaces.
  const glowTargets = document.querySelectorAll(".top-pick-card,.product,.visual-gallery figure");
  glowTargets.forEach(card => {
    card.addEventListener("pointermove", event => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--pointer-x", `${event.clientX - rect.left}px`);
      card.style.setProperty("--pointer-y", `${event.clientY - rect.top}px`);
      if (event.pointerType === "mouse" && card.classList.contains("top-pick-card")) {
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 3).toFixed(2)}deg) rotateY(${(x * 3).toFixed(2)}deg) translateY(-5px)`;
      }
    }, { passive: true });
    card.addEventListener("pointerleave", () => {
      card.style.removeProperty("--pointer-x");
      card.style.removeProperty("--pointer-y");
      if (card.classList.contains("top-pick-card")) card.style.transform = "";
    }, { passive: true });
  });

  // Navegación interna suave y accesible.
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const target = document.querySelector(link.getAttribute("href"));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      if (history.replaceState) history.replaceState(null, "", link.getAttribute("href"));
    });
  });
})();
