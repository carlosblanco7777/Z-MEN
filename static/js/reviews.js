(() => {
  "use strict";
  const slug = window.CARLO_REVIEW_PRODUCT;
  const endpoint = `/api/reviews/${encodeURIComponent(slug)}`;
  const form = document.getElementById("review-form");
  const list = document.getElementById("review-list");
  const $ = (id) => document.getElementById(id);
  let reviews = [];
  const stars = (n) => "★".repeat(n) + "☆".repeat(5 - n);
  function render() {
    const total = reviews.length;
    const average = total ? reviews.reduce((sum, r) => sum + Number(r.rating), 0) / total : 0;
    $("average-stars").textContent = total ? stars(Math.round(average)) : "☆☆☆☆☆";
    $("average-rating").textContent = total ? `${average.toFixed(1)} / 5` : "Aún sin calificaciones";
    $("review-count").textContent = `${total} ${total === 1 ? "reseña" : "reseñas"}`;
    $("summary-number").textContent = total ? average.toFixed(1) : "—";
    $("summary-stars").textContent = total ? stars(Math.round(average)) : "☆☆☆☆☆";
    $("summary-label").textContent = total ? `${total} opiniones` : "Sin reseñas todavía";
    list.replaceChildren();
    if (!total) {
      const p = document.createElement("p"); p.className = "no-reviews";
      p.textContent = "Todavía no hay reseñas. ¡Sé el primero en compartir tu opinión!"; list.append(p); return;
    }
    [...reviews].forEach((r) => {
      const card = document.createElement("article"); card.className = "review-card";
      const top = document.createElement("div"); top.className = "review-card-top";
      const name = document.createElement("strong"); name.textContent = r.name;
      const rating = document.createElement("span"); rating.className = "rating-stars"; rating.textContent = stars(Number(r.rating));
      const date = document.createElement("small"); date.textContent = r.date;
      const comment = document.createElement("p"); comment.textContent = r.comment;
      top.append(name, rating); card.append(top, date, comment); list.append(card);
    });
  }
  async function loadReviews() {
    try {
      const response = await fetch(endpoint);
      if (!response.ok) throw new Error("No se pudieron cargar las reseñas.");
      reviews = await response.json(); render();
    } catch (_) {
      const p = document.createElement("p"); p.className = "no-reviews";
      p.textContent = "No fue posible cargar las reseñas. Comprueba tu conexión e inténtalo de nuevo.";
      list.replaceChildren(p);
    }
  }
  form?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    const payload = {
      name: $("review-name").value.trim(),
      rating: Number($("review-rating").value),
      comment: $("review-comment").value.trim()
    };
    if (!payload.name || !payload.comment) return;
    button.disabled = true; button.textContent = "PUBLICANDO…";
    try {
      const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "No se pudo publicar la reseña.");
      form.reset(); await loadReviews();
    } catch (error) { alert(error.message || "Ocurrió un error al publicar."); }
    finally { button.disabled = false; button.textContent = "PUBLICAR RESEÑA"; }
  });
  loadReviews();
})();
