"use strict";
const query = selector => document.querySelector(selector);
const cards = [...document.querySelectorAll("article")];
const filters = [...document.querySelectorAll(".tabs button")];
const menu = query("#menu");
const space = query("#space");
const saved = new Set();
let filter = "All";

function changeMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  query("nav").classList.toggle("visible", open);
}
menu.onclick = () => changeMenu(!query("nav").classList.contains("visible"));
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) changeMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && query("nav").classList.contains("visible")) {
    changeMenu(false);
    menu.focus();
  }
});
function updateNav() {
  for (const link of document.querySelectorAll("nav a")) {
    if (link.hash === (location.hash || "#home")) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("hashchange", updateNav);
updateNav();

// Store a few non-sensitive display preferences only. No account tokens or booking data.
const preferences = {
  read(key) {
    try { return localStorage.getItem("jay.v1." + key) || ""; }
    catch { return ""; }
  },
  save(key, value) {
    try {
      if (!value) localStorage.removeItem("jay.v1." + key);
      else localStorage.setItem("jay.v1." + key, value);
    } catch {
      query("#storage").textContent = "Storage is off. Preferences last for this visit only.";
    }
  }
};
function welcome(name) {
  query("#welcome").textContent = name ? "Welcome back, " + name : "Producer & Recording Engineer";
  query("#open span").textContent = name || "My space";
  query("#nickname").value = name;
}
function render() {
  for (const card of cards) {
    const active = saved.has(card.id);
    card.querySelector("button").setAttribute("aria-pressed", String(active));
    const roles = card.dataset.roles?.split(" ");
    card.hidden = filter === "Saved" ? !active :
      !!roles && filter !== "All" && !roles.includes(filter.toLowerCase());
    card.classList.toggle("pinned", active);
  }
  const onlySaved = filter === "Saved";
  for (const group of document.querySelectorAll(".cards, .discography")) {
    group.hidden = !group.querySelector("article:not([hidden])");
  }
  query("#games").hidden = onlySaved && query(".games").hidden;
  query(".score").hidden = onlySaved && !saved.has("pump-17");
  query(".credits-note").hidden = filter !== "All";
  query("#work-title").textContent = onlySaved ? "Saved work" : "Selected work";
  if (query(".score").hidden) query("#music").pause();
  query("#empty").hidden = filter !== "Saved" || saved.size > 0;
  query("#favorites").textContent = "My favorites (" + saved.size + ")";
  for (const button of filters) {
    button.setAttribute("aria-pressed", String((button.getAttribute("aria-label") || button.textContent) === filter));
  }
}
for (const button of filters) {
  button.onclick = () => {
    filter = button.getAttribute("aria-label") || button.textContent;
    render();
  };
}
const initial = preferences.read("favorites").split(",");
for (const card of cards) {
  if (initial.includes(card.id)) saved.add(card.id);
  const button = query("#love").content.firstElementChild.cloneNode(true);
  card.append(button);
  button.setAttribute("aria-label", "Favorite " + card.querySelector("h3").textContent.trim());
  button.onclick = () => {
    if (saved.has(card.id)) saved.delete(card.id);
    else saved.add(card.id);
    preferences.save("favorites", [...saved].join(","));
    render();
    if (card.hidden) filters[3].focus();
  };
}
// Saved games must never move into the artist credits, even on return visits.
for (const link of document.querySelectorAll('a[href="#games"], a[href="#work"]')) {
  link.addEventListener("click", () => {
    if (filter === "Saved") filters[0].click();
  });
}
welcome(preferences.read("nickname").slice(0,24));
render();
query("#open").onclick = () => space.showModal();
query("#close").onclick = () => space.close();
query("#profile").onsubmit = event => {
  event.preventDefault();
  const name = query("#nickname").value.trim();
  preferences.save("nickname", name);
  welcome(name);
  space.close();
};
query("#favorites").onclick = () => {
  space.close();
  filters[3].click();
  location.hash = "work";
  query("#work").scrollIntoView();
};
query("#forget").onclick = () => {
  saved.clear();
  for (const key of ["nickname","favorites","track"]) preferences.save(key,"");
  welcome("");
  filters[0].click();
  document.dispatchEvent(new Event("forget-track"));
  space.close();
};
