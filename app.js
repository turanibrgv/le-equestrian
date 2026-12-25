const $ = (selector) => document.querySelector(selector);
const dialog = $("dialog");
const content = $("#content");
const words = {
  catalog: ["Каталог", "Catalog"],
  title: ["Лошади на продажу", "Horses for sale"],
  demo: [
    "Демонстрационный каталог · Цены и истории вымышлены. Цветные портреты созданы с помощью ИИ.",
    "Demo catalog · Prices and stories are fictional. Color portraits are AI-generated.",
  ],
  details: ["Открыть объявление", "View listing"],
  back: ["К каталогу", "Back to catalog"],
  sex: ["Пол", "Sex"],
  sort: ["Сортировка", "Sort"],
  all: ["Все лошади", "All horses"],
  males: ["Жеребцы", "Stallions"],
  females: ["Кобылы", "Mares"],
  male: ["Жеребец", "Stallion"],
  female: ["Кобыла", "Mare"],
  default: ["По умолчанию", "Default order"],
  low: ["Сначала дешевле", "Lowest price"],
  high: ["Сначала дороже", "Highest price"],
  young: ["Сначала моложе", "Youngest first"],
  age: ["Возраст", "Age"],
  weight: ["Вес", "Weight"],
  height: ["В холке", "Height"],
  kg: [" кг", " kg"],
  cm: [" см", " cm"],
  home: ["Где жила лошадь", "Background"],
  care: ["Как ухаживали", "Care routine"],
  training: ["Подготовка", "Training"],
  nextHorse: ["Следующая лошадь", "Next horse"],
  portrait: ["Портрет", "Portrait"],
  play: ["Слайд-шоу", "Slideshow"],
  pause: ["Пауза", "Pause"],
  profile: ["Профиль", "Profile"],
  gallery: ["Галерея", "Gallery"],
  plans: ["Мои прогулки", "My rides"],
  language: ["Switch to English", "Перейти на русский"],
  search: ["Поиск", "Search"],
  favorites: ["Избранное", "Favorites"],
  type: ["Верховая езда", "Horse riding"],
  ride: ["Запланировать прогулку", "Plan a ride"],
  intro: [
    "Вороной конь из Швеции. На свету его шерсть отливает серебром, а в движении особенно заметна сила и лёгкость каждого шага.",
    "Midnight Shadow is a black horse from Sweden. His coat catches the light like silver, and every stride shows his strength and grace.",
  ],
  save: ["Добавить в избранное", "Add to favorites"],
  unsave: ["Убрать из избранного", "Remove from favorites"],
  added: ["Добавлено в избранное", "Added to favorites"],
  removed: ["Удалено из избранного", "Removed from favorites"],
  expand: ["Открыть фотографию", "View photograph"],
  prev: ["Предыдущее фото", "Previous photo"],
  next: ["Следующее фото", "Next photo"],
  origin: ["Происхождение", "Origin"],
  sweden: ["Швеция", "Sweden"],
  color: ["Масть", "Coat"],
  black: ["Вороная", "Black"],
  breed: ["Порода", "Breed"],
  turkish: ["Турецкая", "Turkish"],
  series: ["Фотогалерея", "Photo gallery"],
  count: ["2 фотографии", "2 photographs"],
  close: ["Закрыть", "Close"],
  empty: [
    "В избранном пока пусто. Нажмите на сердце в объявлении, чтобы сохранить его.",
    "Tap a heart to save a listing.",
  ],
  prompt: ["Имя, порода, страна или масть", "Name, breed, origin or coat"],
  none: ["Совпадений нет", "No matches"],
  date: ["Дата и время", "Date and time"],
  note: [
    "Личный план на этом устройстве. Время указано по вашему часовому поясу. Это не бронь в клубе.",
    "A personal plan on this device, in your local time zone. This does not book a ride with the club.",
  ],
  create: ["Сохранить план", "Save plan"],
  calendar: ["В календарь", "Add to calendar"],
  remove: ["Удалить", "Delete"],
  noPlans: [
    "Прогулок пока нет. Выберите удобную дату и сохраните её в календаре.",
    "No plans yet. Choose a time and add it to your calendar.",
  ],
  future: ["Выберите время в будущем", "Choose a future time"],
  duplicate: ["Это время уже в плане", "This time is already saved"],
  temporary: [
    "Хранилище недоступно. Изменения действуют до перезагрузки.",
    "Storage unavailable. Changes last until the page reloads.",
  ],
};
let persistent = true;
let state = { lang: 0, saved: false, rides: [] };
try {
  Object.assign(state, JSON.parse(localStorage.getItem("le-profile")));
} catch {
  persistent = false;
}
state.likes ??= state.saved ? ["midnight"] : [];
state.rideNames ??= {};
let currentHorse;
const t = (key) => words[key][state.lang];
function persist() {
  try {
    localStorage.setItem("le-profile", JSON.stringify(state));
  } catch {
    persistent = false;
  }
}
let toastTimer;
function notify(key) {
  const toast = $(".toast");
  toast.textContent = t(persistent ? key : "temporary");
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2300);
}
function translate() {
  document.documentElement.lang = state.lang ? "en" : "ru";
  $(".language").textContent = state.lang ? "RU" : "EN";
  document
    .querySelectorAll("[data-t]")
    .forEach((el) => (el.textContent = t(el.dataset.t)));
  document
    .querySelectorAll("[data-label]")
    .forEach((el) => el.setAttribute("aria-label", t(el.dataset.label)));
}
$(".language").onclick = () => {
  state.lang = 1 - state.lang;
  persist();
  render();
};

let photo = 0;
function selectPhoto(index) {
  photo = index;
  $(".visual").classList.toggle("second", photo === 1);
  document
    .querySelectorAll(".hero img")
    .forEach((img, i) => img.classList.toggle("shown", photo === i));
  $(".counter").textContent = "0" + (photo + 1);
}
$(".next").onclick = $(".prev").onclick = () => selectPhoto(1 - photo);
function element(tag, parent, text = "", className = "") {
  const el = document.createElement(tag);
  el.textContent = text;
  el.className = className;
  parent.append(el);
  return el;
}
function button(parent, key, handler, style = "primary") {
  const el = element("button", parent, t(key), style);
  el.onclick = handler;
  return el;
}
let slideshow;
dialog.addEventListener("close", () => clearInterval(slideshow));
function gallery(index) {
  const images = document.querySelectorAll(".hero img");
  const controls = $(".visual .controls").cloneNode(true);
  content.append(controls);
  function display() {
    const img = images[index].cloneNode();
    img.className = "slide";
    content.querySelector(".slide")?.remove();
    content.prepend(img);
    controls.classList.toggle("second", index === 1);
    controls.querySelector(".counter").textContent = "0" + (index + 1);
  }
  controls.querySelectorAll("button").forEach(
    (el) =>
      (el.onclick = () => {
        index = 1 - index;
        display();
      }),
  );
  const play = button(
    controls,
    "play",
    () => {
      if (play.dataset.playing) {
        clearInterval(slideshow);
        delete play.dataset.playing;
        play.textContent = t("play");
      } else {
        play.dataset.playing = "true";
        play.textContent = t("pause");
        slideshow = setInterval(() => {
          index = 1 - index;
          display();
        }, 3500);
      }
    },
    "secondary",
  );
  display();
}
document.addEventListener("keydown", (event) => {
  if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  if (!dialog.open && !$("#profile").hidden) selectPhoto(1 - photo);
  else if (dialog.dataset.view === "gallery")
    content.querySelector(".next").click();
});
function profileResult(search) {
  const input = search ? element("input", content) : null;
  if (input) {
    input.type = "search";
    input.placeholder = t("prompt");
    input.setAttribute("aria-label", input.placeholder);
  }
  const results = element("div", content);
  function refresh() {
    results.replaceChildren();
    const query = input?.value.trim().toLowerCase().split(/\s+/);
    for (const h of horses) {
      const terms = [
        h.name,
        ...h.origin,
        ...h.breed,
        ...h.coat,
        ...words[h.mare ? "female" : "male"],
        h.id === "midnight" ? "rune w081" : "",
      ]
        .join(" ")
        .toLowerCase();
      if (
        search
          ? !query.every((q) => terms.includes(q))
          : !state.likes.includes(h.id)
      )
        continue;
      const line = element("div", results, "", "match");
      const row = element("a", line, "", "result");
      row.href = "#horse/" + h.id;
      row.onclick = () => dialog.close();
      portrait(row, h);
      const label = element("span", row, h.name);
      element("small", label, price(h) + " · " + local(h.origin));
      favorite(line, h);
    }
    if (!results.children.length)
      element("p", results, t(search ? "none" : "empty"));
  }
  refresh();
  if (input) {
    input.oninput = refresh;
    input.onkeydown = (e) => {
      if (e.key === "Enter") results.querySelector("a")?.click();
    };
  }
}
function rideName(time) {
  return state.rideNames[time] || "Midnight Shadow";
}
function calendar(time) {
  const stamp = (ms) =>
    new Date(ms).toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Aurevia//Ride//EN",
    "BEGIN:VEVENT",
    "UID:" + time + "@midnight-shadow.local",
    "DTSTAMP:" + stamp(Date.now()),
    "DTSTART:" + stamp(time),
    "SUMMARY:" + rideName(time) + " · " + t("type"),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ];
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([lines.join("\r\n")], { type: "text/calendar" }),
  );
  link.download = "midnight-shadow.ics";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}
function planner() {
  element("p", content, t("note"));
  const form = element("form", content);
  const choice = element("select", form);
  choice.setAttribute("aria-label", t("catalog"));
  for (const h of horses.filter((h) => !h.sold))
    choice.add(new Option(h.name, h.name));
  choice.value = currentHorse?.name || "Midnight Shadow";
  const field = element("input", element("label", form, t("date")));
  field.type = "datetime-local";
  field.required = true;
  const now = new Date();
  field.min = new Date(now - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
  field.oninput = () => field.setCustomValidity("");
  element("button", form, t("create"), "primary");
  form.onsubmit = (e) => {
    e.preventDefault();
    const time = new Date(field.value).getTime();
    if (time <= Date.now() || state.rides.includes(time)) {
      field.setCustomValidity(t(time <= Date.now() ? "future" : "duplicate"));
      field.reportValidity();
      return;
    }
    state.rideNames[time] = choice.value;
    state.rides.push(time);
    state.rides.sort((a, b) => a - b);
    persist();
    openPanel("plans");
  };
}
function plans() {
  element("p", content, t(state.rides.length ? "note" : "noPlans"));
  if (!persistent) element("p", content, t("temporary"));
  for (const time of state.rides) {
    const block = element("div", content, "", "plan");
    element("strong", block, rideName(time));
    element(
      "div",
      block,
      new Date(time).toLocaleString(state.lang ? "en-GB" : "ru-RU", {
        dateStyle: "long",
        timeStyle: "short",
      }),
    );
    const actions = element("div", block, "", "row");
    button(actions, "calendar", () => calendar(time), "secondary");
    button(
      actions,
      "remove",
      () => {
        delete state.rideNames[time];
        state.rides = state.rides.filter((value) => value !== time);
        persist();
        openPanel("plans");
      },
      "secondary",
    );
  }
  button(content, "ride", () => openPanel("ride"));
}
function openPanel(panel, index = photo) {
  dialog.dataset.view = panel;
  $("#heading").textContent =
    panel === "gallery" ? "Midnight Shadow" : t(panel);
  content.replaceChildren();
  switch (panel) {
    case "gallery":
      gallery(index);
      break;
    case "favorites":
      profileResult(false);
      break;
    case "search":
      profileResult(true);
      break;
    case "plans":
      plans();
      break;
    case "ride":
      planner();
      break;
  }
  if (!dialog.open) dialog.showModal();
  (content.querySelector("input,button") || $(".close")).focus({
    preventScroll: true,
  });
  dialog.scrollTop = 0;
}
document.querySelectorAll("[data-panel]").forEach((el) => {
  el.onclick = () =>
    openPanel(el.dataset.panel, el.matches(".preview") ? 1 : photo);
});
$(".close").onclick = () => dialog.close();
dialog.onclick = (e) => {
  const r = dialog.getBoundingClientRect();
  if (
    e.target === dialog &&
    (e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom)
  )
    dialog.close();
};

const local = (pair) => pair[state.lang];
const price = (h) => money(h.price);
const sex = (h) => t(h.mare ? "female" : "male");
const age = (h) =>
  h.age +
  (state.lang
    ? " years"
    : h.age % 10 === 1 && h.age !== 11
      ? " год"
      : h.age % 10 >= 2 && h.age % 10 <= 4 && ![12, 13, 14].includes(h.age)
        ? " года"
        : " лет");
const sorters = {
  low: (a, b) => a.price - b.price,
  high: (a, b) => b.price - a.price,
  young: (a, b) => a.age - b.age,
};
function portrait(parent, h, index = 0) {
  const img = element("span", parent, "", "portrait");
  if (h.images) {
    img.style.backgroundImage = "url(" + h.images[index] + ")";
    img.style.backgroundSize = "cover";
    img.style.backgroundPosition = "center";
  } else if (h.slot < 6 && index === 0) {
    img.style.backgroundPosition =
      (h.slot % 3) * 50 + "% " + (h.slot < 3 ? 0 : 100) + "%";
  } else {
    img.style.backgroundImage =
      "url(assets/set" + Math.floor(h.slot / 4) + ".jpg)";
    img.style.backgroundSize = "404% 404%";
    img.style.backgroundPosition =
      (index * 100) / 3 + "% " + ((h.slot % 4) * 100) / 3 + "%";
  }
  img.setAttribute("role", "img");
  img.setAttribute("aria-label", h.name);
  return img;
}
function syncLike(btn) {
  const liked = state.likes.includes(btn.dataset.save);
  btn.setAttribute("aria-pressed", liked);
  btn.setAttribute(
    "aria-label",
    t(liked ? "unsave" : "save") +
      " · " +
      horses.find((h) => h.id === btn.dataset.save).name,
  );
}
function syncLikes() {
  document.body.classList.toggle("saved", !!state.likes.length);
  document.querySelectorAll("[data-save]").forEach(syncLike);
}
function favorite(parent, h) {
  const btn = $("#profile .save").cloneNode(true);
  btn.dataset.save = h.id;
  btn.removeAttribute("data-label");
  syncLike(btn);
  parent.append(btn);
}
document.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-save]");
  if (!btn) return;
  const id = btn.dataset.save;
  const remove = state.likes.includes(id);
  if (remove) state.likes = state.likes.filter((key) => key !== id);
  else state.likes.push(id);
  persist();
  syncLikes();
  if (horses.find((h) => h.id === id).owner && session.user)
    request("watch", { id, enabled: !remove }).then(badge).catch(report);
  if (dialog.open && dialog.dataset.view === "favorites")
    openPanel("favorites");
  if (!dialog.open) notify(remove ? "removed" : "added");
});
function options(select, keys) {
  const previous = select.value;
  select.replaceChildren(...keys.map((k) => new Option(t(k), k)));
  if (previous) select.value = previous;
}
function cards() {
  const grid = $("#cards");
  observer.disconnect();
  grid.replaceChildren();
  const filter = $("#sex").value;
  const list = horses.filter(
    (h) =>
      (filter === "all" || h.mare === (filter === "females")) && matches(h),
  );
  const sort = sorters[$("#sort").value];
  if (sort) list.sort(sort);
  if (!list.length) button(grid, "reset", resetFilters, "secondary");
  list.forEach((h) => cardFor(grid, h));
  compareLabel();
}
function cardFor(grid, h) {
  const card = element("article", grid, "", "card");
  const link = element("a", card);
  link.href = "#horse/" + h.id;
  portrait(link, h);
  const info = element("div", link, "", "info");
  element("h2", info, h.name);
  element("strong", info, price(h));
  element("div", info, local(h.origin) + " · " + local(h.breed), "country");
  element("small", info, sex(h) + " · " + age(h));
  favorite(card, h);
  element(
    "span",
    card,
    t(h.sold ? "sold" : h.slot % 3 === 0 ? "popular" : "fresh"),
    "tag",
  );
  const compare = button(card, "compare", () => toggleCompare(h), "pick");
  compare.dataset.pick = h.id;
  compare.setAttribute("aria-pressed", state.compare.includes(h.id));
  observer.observe(card);
}
$("#sort").onchange = $("#sex").onchange = cards;
function listing(h) {
  const view = $("#listing");
  view.replaceChildren();
  const back = element("a", view, "←  " + t("back"), "back");
  back.href = "#catalog";
  filmstrip(view, h);
  track(h);
  state.history = [h.id, ...state.history.filter((id) => id !== h.id)].slice(
    0,
    20,
  );
  persist();
  const bio = element("div", view, "", "bio");
  element("div", bio, local(h.origin) + "   /   " + local(h.breed), "eyebrow");
  element("h1", bio, h.name);
  element("strong", bio, price(h));
  element("p", bio, local(h.nature));
  const stats = element("dl", bio);
  for (const [key, value] of Object.entries({
    sex: sex(h),
    age: age(h),
    weight: h.kg + t("kg"),
    height: h.cm + t("cm"),
    color: local(h.coat),
    breed: local(h.breed),
  })) {
    const group = element("div", stats);
    element("dt", group, t(key));
    element("dd", group, value);
  }
  const actions = element("div", bio, "", "actions");
  if (!h.sold) button(actions, "ride", () => openPanel("ride"));
  else element("b", actions, t("sold"));
  favorite(actions, h);
  sellerPanel(bio, h);
  extraTools(h, bio);
  const story = element("section", view, "", "story");
  for (const key of [
    "home",
    "care",
    "training",
    "pedigree",
    "health",
    "awards",
  ]) {
    const block = element("div", story);
    element("h2", block, t(key));
    element("p", block, local(h[key]));
  }
  const next = horses[(horses.indexOf(h) + 1) % horses.length];
  const more = element(
    "a",
    story,
    t("nextHorse") + " · " + next.name + " →",
    "back",
  );
  more.href = "#horse/" + next.id;
  related(view, h);
}
function render() {
  translate();
  currentHorse = horses.find((h) => location.hash === "#horse/" + h.id);
  const profile = location.hash === "#profile";
  $("#profile").hidden = !profile;
  const home = !profile && !currentHorse && location.hash !== "#catalog";
  $("#home").hidden = !home;
  $("#market").hidden = home || profile || !!currentHorse;
  document.querySelector('nav [href="#home"]').classList.toggle("active", home);
  if (home) buildShow();
  syncScene(home);
  badge();
  $("#listing").hidden = !currentHorse;
  document
    .querySelector('nav [href="#profile"]')
    .classList.toggle("active", profile);
  document
    .querySelector('nav [href="#catalog"]')
    .classList.toggle("active", !profile && !home);
  document.title =
    (profile
      ? "Midnight Shadow"
      : currentHorse?.name || t(home ? "start" : "catalog")) + " · Aurevia";
  options($("#sex"), ["all", "females", "males"]);
  options($("#sort"), ["default", "low", "high", "young"]);
  cards();
  if (currentHorse) listing(currentHorse);
  else $("#listing").replaceChildren();
  syncLikes();
}
let catalogScroll = 0;
history.scrollRestoration = "manual";
window.addEventListener("hashchange", () => {
  if (!$("#market").hidden) catalogScroll = window.scrollY;
  if (dialog.open) dialog.close();
  render();
  window.scrollTo({
    top: $("#market").hidden ? 0 : catalogScroll,
    behavior: "instant",
  });
});
