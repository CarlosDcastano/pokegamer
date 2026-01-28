import { initUsers, login, logout, getCurrentUser, isAuthenticated, getAllUsers } from "./auth.js";
import { state } from "./state.js";
import { fetchPokemons, fetchPokemonDetail } from "./api.js";

const app = document.getElementById("app");

document.addEventListener("DOMContentLoaded", () => {
  initUsers();
  state.user = getCurrentUser();
  if (!state.user) renderLogin();
  else renderDashboard();
});

function renderLogin() {
  app.innerHTML = `
    <div class="card">
      <h2>Login</h2>
      <input type="email" id="email" placeholder="Email" />
      <button id="loginBtn">Ingresar</button>
      <p id="msg" class="error"></p>
    </div>
  `;

  document.getElementById("loginBtn").addEventListener("click", () => {
    try {
      const email = document.getElementById("email").value;
      state.user = login(email);
      renderDashboard();
    } catch (e) {
      document.getElementById("msg").textContent = e.message;
    }
  });
}

function renderDashboard() {
  if (state.user.role === "admin") renderAdmin();
  else renderTrainer();
}

function navBar() {
  return `
    <div class="nav">
      <button id="catalogBtn">Catálogo</button>
      <button id="myPokemonBtn">Mis Pokémon</button>
      <button id="logoutBtn">Salir</button>
    </div>
  `;
}

function renderTrainer() {
  app.innerHTML = `
    <header>Bienvenido ${state.user.name} (Entrenador)</header>
    ${navBar()}
    <div id="view"></div>
  `;

  document.getElementById("catalogBtn").onclick = loadCatalog;
  document.getElementById("myPokemonBtn").onclick = renderMyCollection;
  document.getElementById("logoutBtn").onclick = () => { logout(); location.reload(); };
}

async function loadCatalog() {
  const view = document.getElementById("view");
  view.innerHTML = `<p class="loading">Cargando...</p>`;

  try {
    state.pokemons = await fetchPokemons();
    state.filteredPokemons = state.pokemons;
    renderCatalog();
  } catch {
    view.innerHTML = `<p class="error">Error cargando catálogo</p>`;
  }
}

function renderCatalog() {
  const view = document.getElementById("view");
  view.innerHTML = `
    <input type="text" id="search" placeholder="Buscar Pokémon" />
    <div class="grid" id="list"></div>
  `;

  document.getElementById("search").addEventListener("input", e => {
    const val = e.target.value.toLowerCase();
    state.filteredPokemons = state.pokemons.filter(p => p.name.includes(val));
    paintList();
  });

  paintList();
}

function paintList() {
  const list = document.getElementById("list");
  list.innerHTML = "";

  state.filteredPokemons.map(p => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `<h4>${p.name}</h4><button>Ver</button>`;
    card.querySelector("button").onclick = () => showDetail(p.name);
    list.appendChild(card);
  });
}

async function showDetail(name) {
  const view = document.getElementById("view");
  view.innerHTML = `<p class="loading">Cargando detalle...</p>`;

  try {
    const p = await fetchPokemonDetail(name);
    view.innerHTML = `
      <div class="card">
        <h2>${p.name}</h2>
        <img src="${p.sprites.front_default}" />
        <p>Tipos: ${p.types.map(t => t.type.name).join(", ")}</p>
        <button id="saveBtn">Guardar</button>
      </div>
    `;

    document.getElementById("saveBtn").onclick = () => savePokemon(p);
  } catch {
    view.innerHTML = `<p class="error">Error cargando detalle</p>`;
  }
}

function savePokemon(p) {
  const collection = JSON.parse(localStorage.getItem("collections")) || [];

  const exists = collection.some(c => c.name === p.name && c.trainerId === state.user.id);
  if (exists) return alert("Ya lo tienes");

  collection.push({
    id: Date.now(),
    name: p.name,
    sprite: p.sprites.front_default,
    trainerId: state.user.id
  });

  localStorage.setItem("collections", JSON.stringify(collection));
  alert("Guardado!");
}

function renderMyCollection() {
  const all = JSON.parse(localStorage.getItem("collections")) || [];
  state.collection = all.filter(c => c.trainerId === state.user.id);

  const view = document.getElementById("view");
  view.innerHTML = `<h3>Mis Pokémon</h3><div class="grid" id="col"></div>`;

  const col = document.getElementById("col");
  state.collection.forEach(p => {
    col.innerHTML += `
      <div class="card">
        <img src="${p.sprite}" />
        <p>${p.name}</p>
      </div>
    `;
  });
}

function renderAdmin() {
  const users = getAllUsers();
  const collections = JSON.parse(localStorage.getItem("collections")) || [];

  app.innerHTML = `
    <header>Panel Admin</header>
    <button onclick="location.reload()">Cerrar sesión</button>
    <h3>Usuarios (${users.length})</h3>
    ${users.map(u => `<p>${u.name} - ${u.role}</p>`).join("")}
    <h3>Total Pokémon registrados: ${collections.length}</h3>
  `;
}
