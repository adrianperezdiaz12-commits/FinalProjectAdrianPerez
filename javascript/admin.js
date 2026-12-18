import { auth, database } from "./firebase-config.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";
import {
  ref,
  onValue,
  push,
  set,
  update,
  remove
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-database.js";

const appElement = document.querySelector("#admin-app");
const adminEmail = document.querySelector("#admin-email");
const carsTable = document.querySelector("#cars-table");
const brandsTable = document.querySelector("#brands-table");
const carsStatus = document.querySelector("#cars-status");
const brandsStatus = document.querySelector("#brands-status");
const carDialog = document.querySelector("#car-dialog");
const brandDialog = document.querySelector("#brand-dialog");
const carForm = document.querySelector("#car-form");
const brandForm = document.querySelector("#brand-form");

let brands = {};
let cars = {};

function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = value ?? "";
  return element.innerHTML;
}

function formatPrice(price) {
  if (price === "" || price === null || price === undefined) return "-";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(Number(price));
}

function renderBrands() {
  const entries = Object.entries(brands).sort(([, a], [, b]) => (a.name || "").localeCompare(b.name || ""));
  brandsStatus.textContent = entries.length ? "" : "No brands have been added.";
  brandsTable.innerHTML = entries.map(([key, brand]) => {
    const logo = brand.logo
      ? `<img class="table-logo" src="${escapeHtml(brand.logo)}" alt="">`
      : `<span class="table-placeholder">No logo</span>`;
    const url = brand.url || brand.URL || "";
    return `<tr>
      <td>${logo}</td>
      <td>${escapeHtml(brand.name)}</td>
      <td>${url ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener">Open</a>` : "-"}</td>
      <td class="actions">
        <button class="table-button" type="button" data-edit-brand="${escapeHtml(key)}">Edit</button>
        <button class="table-button danger" type="button" data-delete-brand="${escapeHtml(key)}">Delete</button>
      </td>
    </tr>`;
  }).join("");
}

function renderCars() {
  const entries = Object.entries(cars).sort(([, a], [, b]) => (a.model || "").localeCompare(b.model || ""));
  carsStatus.textContent = entries.length ? "" : "No cars have been added.";
  carsTable.innerHTML = entries.map(([key, car]) => {
    const brand = brands[car["brand-id"]] || {};
    const image = car.image
      ? `<img class="table-image" src="${escapeHtml(car.image)}" alt="">`
      : `<span class="table-placeholder">No image</span>`;
    return `<tr>
      <td>${image}</td>
      <td>${escapeHtml(car.model)}</td>
      <td>${escapeHtml(brand.name || "Unknown")}</td>
      <td>${escapeHtml(car.release_year || "")}</td>
      <td>${formatPrice(car.price)}</td>
      <td class="actions">
        <button class="table-button" type="button" data-edit-car="${escapeHtml(key)}">Edit</button>
        <button class="table-button danger" type="button" data-delete-car="${escapeHtml(key)}">Delete</button>
      </td>
    </tr>`;
  }).join("");
}

function refreshBrandOptions(selectedKey = "") {
  const options = Object.entries(brands)
    .sort(([, a], [, b]) => (a.name || "").localeCompare(b.name || ""))
    .map(([key, brand]) => `<option value="${escapeHtml(key)}">${escapeHtml(brand.name)}</option>`)
    .join("");
  document.querySelector("#car-brand").innerHTML =
    '<option value="">Select a brand</option>' + options;
  document.querySelector("#car-brand").value = selectedKey;
}

onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.replace("./login.html");
    return;
  }
  adminEmail.textContent = user.email || "";
  appElement.hidden = false;
});

onValue(ref(database, "brands"), (snapshot) => {
  brands = snapshot.val() || {};
  renderBrands();
  refreshBrandOptions(document.querySelector("#car-brand").value);
});

onValue(ref(database, "cars"), (snapshot) => {
  cars = snapshot.val() || {};
  renderCars();
});

document.querySelector("#logout-button").addEventListener("click", async () => {
  await signOut(auth);
});

document.querySelectorAll(".tab-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tab-button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    const isCars = button.dataset.tab === "cars";
    document.querySelector("#cars-panel").hidden = !isCars;
    document.querySelector("#brands-panel").hidden = isCars;
  });
});

document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => document.querySelector(`#${button.dataset.close}`).close());
});

document.querySelector("#add-brand-button").addEventListener("click", () => {
  brandForm.reset();
  document.querySelector("#brand-key").value = "";
  document.querySelector("#brand-dialog-title").textContent = "Add brand";
  document.querySelector("#brand-form-status").textContent = "";
  brandDialog.showModal();
});

document.querySelector("#add-car-button").addEventListener("click", () => {
  carForm.reset();
  document.querySelector("#car-key").value = "";
  document.querySelector("#car-dialog-title").textContent = "Add car";
  document.querySelector("#car-form-status").textContent = "";
  refreshBrandOptions();
  carDialog.showModal();
});

brandTableListener();
carTableListener();

function brandTableListener() {
  brandsTable.addEventListener("click", async (event) => {
    const editButton = event.target.closest("[data-edit-brand]");
    const deleteButton = event.target.closest("[data-delete-brand]");
    if (editButton) {
      const key = editButton.dataset.editBrand;
      const brand = brands[key];
      document.querySelector("#brand-key").value = key;
      document.querySelector("#brand-name").value = brand.name || "";
      document.querySelector("#brand-logo").value = brand.logo || "";
      document.querySelector("#brand-url").value = brand.url || brand.URL || "";
      document.querySelector("#brand-dialog-title").textContent = "Edit brand";
      document.querySelector("#brand-form-status").textContent = "";
      brandDialog.showModal();
    }
    if (deleteButton && window.confirm("Delete this brand? Cars using it will remain unchanged.")) {
      await remove(ref(database, `brands/${deleteButton.dataset.deleteBrand}`));
    }
  });
}

function carTableListener() {
  carsTable.addEventListener("click", async (event) => {
    const editButton = event.target.closest("[data-edit-car]");
    const deleteButton = event.target.closest("[data-delete-car]");
    if (editButton) {
      const key = editButton.dataset.editCar;
      const car = cars[key];
      document.querySelector("#car-key").value = key;
      document.querySelector("#car-model").value = car.model || "";
      document.querySelector("#car-year").value = car.release_year || "";
      document.querySelector("#car-price").value = car.price || "";
      document.querySelector("#car-image").value = car.image || "";
      document.querySelector("#car-url").value = car.url || car.URL || "";
      refreshBrandOptions(car["brand-id"] || "");
      document.querySelector("#car-dialog-title").textContent = "Edit car";
      document.querySelector("#car-form-status").textContent = "";
      carDialog.showModal();
    }
    if (deleteButton && window.confirm("Delete this car?")) {
      await remove(ref(database, `cars/${deleteButton.dataset.deleteCar}`));
    }
  });
}

brandForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const status = document.querySelector("#brand-form-status");
  status.textContent = "Saving...";
  const key = document.querySelector("#brand-key").value;
  const brand = {
    id: key,
    name: document.querySelector("#brand-name").value.trim(),
    logo: document.querySelector("#brand-logo").value.trim(),
    url: document.querySelector("#brand-url").value.trim()
  };
  try {
    if (key) {
      await update(ref(database, `brands/${key}`), brand);
    } else {
      const newRef = push(ref(database, "brands"));
      brand.id = newRef.key;
      await set(newRef, brand);
    }
    brandDialog.close();
  } catch (error) {
    status.textContent = error.message;
  }
});

carForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const status = document.querySelector("#car-form-status");
  status.textContent = "Saving...";
  const key = document.querySelector("#car-key").value;
  const car = {
    id: key,
    model: document.querySelector("#car-model").value.trim(),
    "brand-id": document.querySelector("#car-brand").value,
    release_year: Number(document.querySelector("#car-year").value),
    price: Number(document.querySelector("#car-price").value),
    image: document.querySelector("#car-image").value.trim(),
    url: document.querySelector("#car-url").value.trim()
  };
  try {
    if (key) {
      await update(ref(database, `cars/${key}`), car);
    } else {
      const newRef = push(ref(database, "cars"));
      car.id = newRef.key;
      await set(newRef, car);
    }
    carDialog.close();
  } catch (error) {
    status.textContent = error.message;
  }
});
