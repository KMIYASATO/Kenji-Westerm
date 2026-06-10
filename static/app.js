const data = JSON.parse(document.getElementById("arsenal-data").textContent);
let activeCategory = "Todos";
let compareIds = [];
let activeLocationId = data.mapLocations[0].id;

const $ = (selector) => document.querySelector(selector);
const weaponById = (id) => data.weapons.find((weapon) => weapon.id === id);

function escapeHtml(value) {
  return String(value).replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[char]));
}

function renderFilters() {
  $("#filters").innerHTML = data.categories.map((category) => `
    <button class="pill ${category === activeCategory ? "is-active" : ""}" data-category="${escapeHtml(category)}" type="button">${escapeHtml(category)}</button>
  `).join("");
}

function renderTimeline() {
  const weapons = [...data.weapons].sort((a, b) => a.year - b.year);
  $("#timeline-list").innerHTML = weapons.map((weapon) => `
    <button class="timeline-card glass reveal" data-open="${weapon.id}" type="button">
      <strong>${weapon.year}</strong>
      <h3>${escapeHtml(weapon.name)}</h3>
      <p>${escapeHtml(weapon.context)}</p>
    </button>
  `).join("");
}

function renderGallery() {
  const weapons = activeCategory === "Todos"
    ? data.weapons
    : data.weapons.filter((weapon) => weapon.categories.includes(activeCategory));

  $("#weapon-gallery").innerHTML = weapons.map((weapon) => `
    <article class="weapon-card reveal">
      <button class="weapon-card__image" data-open="${weapon.id}" type="button" style="background-image: url('${weapon.photo}')" aria-label="Abrir ${escapeHtml(weapon.name)}"></button>
      <div class="weapon-card__body">
        <span class="weapon-card__meta">${escapeHtml(weapon.type)} · ${weapon.year}</span>
        <h3>${escapeHtml(weapon.name)}</h3>
        <p>${escapeHtml(weapon.context)}</p>
        <div class="weapon-card__actions">
          <button class="card-button card-button--light" data-compare="${weapon.id}" type="button">${compareIds.includes(weapon.id) ? "Quitar" : "Comparar"}</button>
          <button class="card-button" data-museum="${weapon.id}" type="button">Museo</button>
        </div>
      </div>
    </article>
  `).join("");
  observeReveals();
}

function renderComparePills() {
  $("#compare-pills").innerHTML = data.weapons.map((weapon) => `
    <button class="pill ${compareIds.includes(weapon.id) ? "is-active" : ""}" data-compare="${weapon.id}" type="button">${escapeHtml(weapon.name)}</button>
  `).join("");
}

function normalize(key, value) {
  if (key === "year") return ((value - 1840) / 45) * 100;
  if (key === "weightKg") return (value / 5.2) * 100;
  if (key === "rangeMeters") return (value / 900) * 100;
  return value;
}

function bar(label, value) {
  return `<div class="bar-row"><span>${escapeHtml(label)}</span><div class="bar"><i style="width:${Math.min(Math.max(value, 8), 100)}%"></i></div></div>`;
}

function renderComparator() {
  renderComparePills();
  const selected = compareIds.map(weaponById).filter(Boolean);
  if (selected.length < 2) {
    $("#compare-content").innerHTML = `<div class="compare-chart"><h3>Selecciona dos armas</h3><p>Usa la galería o los botones superiores para activar la comparación.</p></div>`;
    return;
  }

  const [first, second] = selected;
  const rows = [
    ["Año", "year", ""],
    ["Peso", "weightKg", " kg"],
    ["Alcance", "rangeMeters", " m"],
    ["Recarga", "reloadSpeed", "/100"],
    ["Popularidad", "popularity", "/100"]
  ];

  $("#compare-content").innerHTML = `
    <div class="compare-grid">
      ${compareCard(first)}
      <div class="compare-chart">
        ${rows.map(([label, key, suffix]) => `
          <h4>${label}: ${first[key]}${suffix} / ${second[key]}${suffix}</h4>
          ${bar(first.name, normalize(key, Number(first[key])))}
          ${bar(second.name, normalize(key, Number(second[key])))}
        `).join("")}
        <p>Capacidad: ${escapeHtml(first.capacity)} frente a ${escapeHtml(second.capacity)}.</p>
      </div>
      ${compareCard(second)}
    </div>
  `;
}

function compareCard(weapon) {
  return `
    <article class="compare-card">
      <p class="eyebrow">${weapon.year}</p>
      <h3>${escapeHtml(weapon.name)}</h3>
      <p>${escapeHtml(weapon.context)}</p>
    </article>
  `;
}

function toggleCompare(id) {
  if (compareIds.includes(id)) {
    compareIds = compareIds.filter((item) => item !== id);
  } else {
    compareIds = compareIds.length === 2 ? [compareIds[1], id] : [...compareIds, id];
  }
  renderGallery();
  renderComparator();
}

function renderMap() {
  const map = $("#west-map");
  map.innerHTML = `
    <path d="M12 18 C26 5, 45 14, 61 8 C77 3, 90 18, 86 36 C82 56, 72 68, 52 70 C32 73, 13 62, 10 43 C7 31, 5 24, 12 18Z" fill="rgba(17,16,14,0.18)" stroke="rgba(17,16,14,0.48)" stroke-width="0.45"></path>
    <path d="M18 47 C34 43, 51 47, 72 39" fill="none" stroke="rgba(40,23,16,0.55)" stroke-dasharray="2 2" stroke-width="0.8"></path>
    ${data.mapLocations.map((location) => `
      <g class="map-point" data-location="${location.id}">
        <circle cx="${location.x}" cy="${location.y}" r="${location.id === activeLocationId ? 3.5 : 2.4}" fill="${location.id === activeLocationId ? "#11100e" : "#b89253"}"></circle>
        <text x="${location.x + 3}" y="${location.y - 2}" fill="#11100e" font-size="3.2" font-weight="800">${escapeHtml(location.name)}</text>
      </g>
    `).join("")}
  `;
  renderMapDetail();
}

function renderMapDetail() {
  const location = data.mapLocations.find((item) => item.id === activeLocationId);
  $("#map-detail").innerHTML = `
    <p class="eyebrow">${escapeHtml(location.kind)}</p>
    <h3>${escapeHtml(location.name)}</h3>
    <p>${escapeHtml(location.description)}</p>
    <h4>Armas populares</h4>
    ${location.popularWeapons.map((id) => {
      const weapon = weaponById(id);
      return `<button data-open="${weapon.id}" type="button">${escapeHtml(weapon.name)} · ${weapon.year}</button>`;
    }).join("")}
  `;
}

function renderLegends() {
  $("#legends-list").innerHTML = data.legends.map((legend) => `
    <article class="legend-card glass reveal">
      <p class="eyebrow">${escapeHtml(legend.role)}</p>
      <h3>${escapeHtml(legend.name)}</h3>
      <p>${escapeHtml(legend.bio)}</p>
      ${legend.weapons.map((id) => {
        const weapon = weaponById(id);
        return `<button data-open="${weapon.id}" type="button">${escapeHtml(weapon.name)}</button>`;
      }).join("")}
    </article>
  `).join("");
}

function openDrawer(id) {
  const weapon = weaponById(id);
  const drawer = $("#weapon-drawer");
  drawer.classList.add("is-open");
  drawer.setAttribute("aria-hidden", "false");
  drawer.innerHTML = `
    <button class="drawer__overlay" data-close type="button" aria-label="Cerrar"></button>
    <div class="drawer__panel">
      <button class="drawer__close" data-close type="button">Cerrar</button>
      <div class="drawer__image" style="background-image: url('${weapon.photo}')"></div>
      <p class="eyebrow">Ficha curatorial</p>
      <h2>${escapeHtml(weapon.name)}</h2>
      <p>${weapon.year} · ${escapeHtml(weapon.inventor)} · ${escapeHtml(weapon.country)}</p>
      <p>${escapeHtml(weapon.fullHistory)}</p>
      <dl>
        <div><dt>Calibre</dt><dd>${escapeHtml(weapon.caliber)}</dd></div>
        <div><dt>Capacidad</dt><dd>${escapeHtml(weapon.capacity)}</dd></div>
        <div><dt>Alcance</dt><dd>${weapon.rangeMeters} m</dd></div>
      </dl>
      <h3>Datos técnicos</h3>
      <ul>${weapon.technicalData.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
      <h3>Curiosidades</h3>
      <ul>${weapon.curiosities.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
      <h3>Impacto cultural</h3>
      <p>${escapeHtml(weapon.culturalImpact)}</p>
      <button class="button button--gold" data-museum="${weapon.id}" type="button">Abrir modo museo</button>
    </div>
  `;
}

function closeDrawer() {
  const drawer = $("#weapon-drawer");
  drawer.classList.remove("is-open");
  drawer.setAttribute("aria-hidden", "true");
}

function openMuseum(id) {
  const weapon = weaponById(id);
  const museum = $("#museum-mode");
  museum.classList.add("is-open");
  museum.setAttribute("aria-hidden", "false");
  museum.innerHTML = `
    <button class="museum__close" data-museum-close type="button">Cerrar</button>
    <div class="museum__stage">
      <div class="museum__image" style="background-image: url('${weapon.photo}')"></div>
      <div>
        <p class="eyebrow">Modo museo</p>
        <h2>${escapeHtml(weapon.name)}</h2>
        <p>${escapeHtml(weapon.fullHistory)}</p>
        <p><strong>Año:</strong> ${weapon.year}</p>
        <p><strong>Calibre:</strong> ${escapeHtml(weapon.caliber)}</p>
        <p><strong>Personajes asociados:</strong> ${weapon.associatedFigures.map(escapeHtml).join(", ")}</p>
      </div>
    </div>
  `;
}

function closeMuseum() {
  const museum = $("#museum-mode");
  museum.classList.remove("is-open");
  museum.setAttribute("aria-hidden", "true");
}

function renderSearch(query) {
  const target = $("#search-results");
  const value = query.trim().toLowerCase();
  if (!value) {
    target.hidden = true;
    target.innerHTML = "";
    return;
  }
  const weaponResults = data.weapons.filter((weapon) => `${weapon.name} ${weapon.context} ${weapon.type}`.toLowerCase().includes(value));
  const legendResults = data.legends.filter((legend) => `${legend.name} ${legend.role} ${legend.bio}`.toLowerCase().includes(value));
  const eventResults = data.events.filter((event) => `${event.name} ${event.summary}`.toLowerCase().includes(value));
  target.hidden = false;
  target.innerHTML = [
    ...weaponResults.map((weapon) => `<button class="search-result" data-open="${weapon.id}" type="button">Arma · ${escapeHtml(weapon.name)} · ${weapon.year}</button>`),
    ...legendResults.map((legend) => `<div class="search-result">Personaje · ${escapeHtml(legend.name)} · ${escapeHtml(legend.role)}</div>`),
    ...eventResults.map((event) => `<div class="search-result">Evento · ${escapeHtml(event.name)} · ${event.year}</div>`)
  ].join("") || `<div class="search-result">Sin resultados</div>`;
}

function observeReveals() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("is-visible");
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal:not(.is-visible)").forEach((element) => observer.observe(element));
}

function bindEvents() {
  document.addEventListener("click", (event) => {
    const category = event.target.closest("[data-category]");
    const open = event.target.closest("[data-open]");
    const compare = event.target.closest("[data-compare]");
    const museum = event.target.closest("[data-museum]");
    const location = event.target.closest("[data-location]");

    if (category) {
      activeCategory = category.dataset.category;
      renderFilters();
      renderGallery();
    }
    if (open) openDrawer(open.dataset.open);
    if (compare) toggleCompare(compare.dataset.compare);
    if (museum) openMuseum(museum.dataset.museum);
    if (location) {
      activeLocationId = location.dataset.location;
      renderMap();
    }
    if (event.target.closest("[data-close]")) closeDrawer();
    if (event.target.closest("[data-museum-close]")) closeMuseum();
  });

  $("#search-input").addEventListener("input", (event) => renderSearch(event.target.value));

  window.addEventListener("scroll", () => {
    const parallax = document.querySelector("[data-parallax]");
    parallax.style.transform = `translateY(${window.scrollY * 0.12}px) scale(1.08)`;
  }, { passive: true });

  $("#wind-toggle").addEventListener("click", (event) => {
    event.currentTarget.textContent = event.currentTarget.textContent.includes("opcional") ? "Viento activo" : "Viento opcional";
  });
}

function init() {
  renderFilters();
  renderTimeline();
  renderGallery();
  renderComparator();
  renderMap();
  renderLegends();
  bindEvents();
  observeReveals();
}

init();
