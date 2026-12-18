import { database } from "./firebase-config.js";
import { ref, onValue } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-database.js";

const grid = document.querySelector("#car-grid");
const statusElement = document.querySelector("#public-status");
const searchInput = document.querySelector("#car-search");
const brandFilter = document.querySelector("#brand-filter");

let cars = [];
let brands = {};

function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = value ?? "";
  return element.innerHTML;
}

function formatPrice(price) {
  if (price === "" || price === null || price === undefined) return "Price on request";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(Number(price));
}

function renderCars() {
  const query = searchInput.value.trim().toLowerCase();
  const brandId = brandFilter.value;
  const filtered = cars.filter(({ car }) => {
    const brand = brands[car["brand-id"]] || {};
    const matchesBrand = !brandId || car["brand-id"] === brandId;
    const matchesSearch = !query ||
      car.model?.toLowerCase().includes(query) ||
      brand.name?.toLowerCase().includes(query);
    return matchesBrand && matchesSearch;
  });

  if (!filtered.length) {
    statusElement.textContent = "No cars found.";
    grid.innerHTML = "";
    return;
  }

  statusElement.textContent = "";
  grid.innerHTML = filtered.map(({ car }) => {
    const brand = brands[car["brand-id"]] || {};
    const image = car.image
      ? `<img src="${escapeHtml(car.image)}" alt="${escapeHtml(car.model)}">`
      : `<div class="image-placeholder">No image</div>`;
    const detailsUrl = car.url || car.URL || "";
    const cardLink = detailsUrl
      ? `<a class="card-link" href="${escapeHtml(detailsUrl)}" target="_blank" rel="noopener">View details &rarr;</a>`
      : "";

    return `<article class="car-card">
      ${image}
      <div class="car-card-body">
        <p class="card-brand">${escapeHtml(brand.name || "Unknown brand")}</p>
        <h2>${escapeHtml(car.model || "Untitled model")}</h2>
        <div class="card-meta">
          <span>${escapeHtml(car.release_year || "")}</span>
          <strong>${formatPrice(car.price)}</strong>
        </div>
        ${cardLink}
      </div>
    </article>`;
  }).join("");
}

onValue(ref(database, "brands"), (snapshot) => {
  brands = snapshot.val() || {};
  brandFilter.innerHTML = '<option value="">All brands</option>' +
    Object.entries(brands)
      .sort(([, a], [, b]) => (a.name || "").localeCompare(b.name || ""))
      .map(([key, brand]) => `<option value="${escapeHtml(key)}">${escapeHtml(brand.name)}</option>`)
      .join("");
  renderCars();
});

onValue(ref(database, "cars"), (snapshot) => {
  const data = snapshot.val() || {};
  cars = Object.entries(data).map(([key, car]) => ({ key, car }));
  renderCars();
}, (error) => {
  statusElement.textContent = `Unable to load cars: ${error.message}`;
});

searchInput.addEventListener("input", renderCars);
brandFilter.addEventListener("change", renderCars);
