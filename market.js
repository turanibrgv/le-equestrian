const labels = {
  start: "Главная|Home",
  tools: "Сервисы|Tools",
  theme: "Сменить тему|Toggle theme",
  account: "Личный кабинет|Account",
  headline: "Найдите свою|Find your",
  headline2: "лошадь|horse",
  explore: "Перейти в каталог|Explore horses",
  quiz: "Подобрать лошадь|Find a match",
  featured: "Выбор редакции|Selected horses",
  publish: "Разместить объявление|Post a listing",
  map: "Карта конюшен|Stable map",
  articles: "Уход за лошадью|Horse care",
  calc: "Расходы на месяц|Monthly costs",
  rates:
    "Условные курсы: $1 = 90 ₽, €1 = 100 ₽. Контакты внизу — пример.|Illustrative rates: $1 = 90 ₽, €1 = 100 ₽. Footer contacts are examples.",
  filters: "Фильтры|Filters",
  compare: "Сравнить|Compare",
  reset: "Сбросить фильтры|Reset filters",
  sold: "Продано|Sold",
  fresh: "Новинка|New",
  popular: "Популярное|Popular",
  apply: "Применить|Apply",
  budget: "Бюджет до|Max budget",
  min: "Цена от|Min price",
  from: "Возраст от|Min age",
  until: "Возраст до|Max age",
  available: "Только в продаже|Available only",
  similar: "Похожие объявления|Similar listings",
  pedigree: "Родословная|Pedigree",
  health: "Здоровье и прививки|Health & vaccines",
  awards: "Достижения|Achievements",
  contact: "Связаться с продавцом|Contact seller",
  visit: "Записаться на просмотр|Request a visit",
  seller: "Продавец|Seller",
  demoSeller:
    "Демо · продавец вымышлен. Можно сохранить план в календарь.|Demo seller. You can save a plan to your calendar.",
  history: "Вы смотрели|Recently viewed",
  limit: "Можно сравнить до четырёх лошадей|Compare up to four horses",
  emptyCompare:
    "Выберите «Сравнить» на карточках лошадей.|Select Compare on horse cards.",
  city: "Город|City",
  price: "Цена|Price",
  goal: "Цель|Goal",
  level: "Опыт|Experience",
  results: "Показать варианты|Show matches",
  board: "Постой|Board",
  feed: "Корма|Feed",
  vet: "Ветеринар и коваль|Vet & farrier",
  lessons: "Тренировки|Training",
  total: "Итого|Total",
  login: "Войти|Sign in",
  register: "Регистрация|Register",
  logout: "Выйти|Log out",
  name: "Имя|Name",
  password: "Пароль от 8 символов|Password (8+ characters)",
  profileEdit: "Изменить профиль|Edit profile",
  avatar: "Аватар|Avatar",
  saveForm: "Сохранить|Save",
  inbox: "Сообщения|Messages",
  send: "Отправить|Send",
  message: "Сообщение|Message",
  edit: "Изменить объявление|Edit listing",
  photos: "Фото (1–5, JPG или PNG)|Photos (1–5, JPG or PNG)",
  horse: "Кличка|Horse name",
  nature: "Характер|Temperament",
  lat: "Широта|Latitude",
  lng: "Долгота|Longitude",
  drop: "Цена снизилась|Price drop",
  offline:
    "Для работы с аккаунтом запустите node server.mjs и откройте http://127.0.0.1:4173|Run node server.mjs and open http://127.0.0.1:4173 for accounts.",
  invalid:
    "Проверьте поля и подключение к серверу.|Check the form and server connection.",
  taken: "Этот адрес уже занят|Email already registered",
  credentials: "Неверная почта или пароль|Invalid email or password",
  auth: "Войдите в аккаунт|Sign in first",
  priceHint:
    "Добавьте объявление в избранное для уведомлений о снижении цены.|Save a listing to receive price alerts.",
  pending:
    "Заявка будет отправлена продавцу для согласования.|The seller will receive your proposed time for confirmation.",
  guest: "Открыть полную версию|Open full version",
  noneYet: "Пока нет записей|Nothing here yet",
  book: "Запрос на просмотр|Viewing request",
  loading: "Загрузка…|Loading…",
};
for (const [k, v] of Object.entries(labels)) words[k] = v.split("|");
const tr = (a, b) => (state.lang ? b : a);
state.compare ??= [];
state.history ??= [];
state.currency ??= "₽";
const demoHorses = horses.slice();
let session = { user: null, messages: [], watches: [] };
const byId = (id) => horses.find((h) => h.id === id);
const rate = () => ({ "₽": 1, $: 90, "€": 100 })[state.currency];
const money = (n) =>
  Math.round(n / rate()).toLocaleString("ru-RU") + " " + state.currency;
const observer = new IntersectionObserver((entries) =>
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add("visible");
      observer.unobserve(e.target);
    }
  }),
);
$("#theme").onclick = () => {
  state.dark = !state.dark;
  document.body.classList.toggle("dark", state.dark);
  persist();
};
document.body.classList.toggle("dark", !!state.dark);
$("#currency").value = state.currency;
$("#currency").onchange = (e) => {
  state.currency = e.target.value;
  persist();
  render();
};
function panel(key, title = t(key)) {
  dialog.dataset.view = key;
  $("#heading").textContent = title;
  content.replaceChildren();
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  return content;
}
function field(parent, key, type = "text", value = "", required = true) {
  const label = element("label", parent, t(key) || key);
  const input = element(type === "textarea" ? "textarea" : "input", label);
  if (type !== "textarea") input.type = type;
  input.required = required;
  input.name = key;
  if (value !== "") input.value = value;
  if (type === "number") input.min = 0;
  if (type === "password") input.minLength = 8;
  if (type === "file") input.accept = "image/jpeg,image/png";
  return input;
}
function choose(parent, key, items, value) {
  const sel = element("select", element("label", parent, t(key)));
  for (const [id, title] of items) sel.add(new Option(title, id));
  if (value !== undefined) sel.value = value;
  return sel;
}
function submit(form, key, handler) {
  const btn = element("button", form, t(key), "primary");
  const error = element("p", form, "", "error");
  form.onsubmit = async (e) => {
    e.preventDefault();
    btn.disabled = true;
    error.textContent = "";
    try {
      await handler(Object.fromEntries(new FormData(form)));
    } catch (err) {
      error.textContent = words[err.message] ? t(err.message) : t("invalid");
    } finally {
      btn.disabled = false;
    }
  };
}
function mini(parent, h) {
  const a = element("a", parent, "", "result");
  a.href = "#horse/" + h.id;
  a.onclick = () => dialog.close();
  portrait(a, h);
  element("span", a, h.name + " · " + price(h));
  return a;
}
function collection(key, list) {
  panel(key);
  if (!list.length) element("p", content, t("noneYet"));
  list.forEach((h) => mini(content, h));
}
let filters = {};
function matches(h) {
  const f = filters;
  return (
    (!f.available || !h.sold) &&
    (!f.min || h.price >= f.min) &&
    (!f.budget || h.price <= f.budget) &&
    (!f.from || h.age >= +f.from) &&
    (!f.until || h.age <= +f.until) &&
    ["breed", "coat", "origin"].every((k) => !f[k] || f[k] === h[k][0])
  );
}
function resetFilters() {
  filters = {};
  $("#sex").value = "all";
  $("#sort").value = "default";
  cards();
  dialog.close();
}
words.coat = words.color;
$("#refine").onclick = () => {
  const f = element("form", panel("filters"));
  for (const key of ["breed", "origin", "coat"]) {
    const opts = new Map(horses.map((h) => [h[key][0], local(h[key])]));
    choose(f, key, [["", t("all")], ...opts], filters[key] || "").name = key;
  }
  const box = element("div", f, "", "pair");
  for (const key of ["min", "budget", "from", "until"]) {
    const isPrice = ["min", "budget"].includes(key);
    const i = field(
      box,
      key,
      "number",
      filters[key] ? Math.round(filters[key] / (isPrice ? rate() : 1)) : "",
      false,
    );
    if (isPrice) i.placeholder = state.currency;
  }
  field(f, "available", "checkbox", "", false).checked = !!filters.available;
  submit(f, "apply", (data) => {
    filters = { ...data, min: data.min * rate(), budget: data.budget * rate() };
    cards();
    dialog.close();
  });
  button(content, "reset", resetFilters, "textbtn");
};
function compareLabel() {
  $(".compare").textContent = t("compare") + " (" + state.compare.length + ")";
  $("#refine").textContent =
    t("filters") + (Object.values(filters).some(Boolean) ? " •" : "");
}
function toggleCompare(h) {
  if (state.compare.includes(h.id))
    state.compare = state.compare.filter((id) => id !== h.id);
  else if (state.compare.length < 4) state.compare.push(h.id);
  else return notify("limit");
  document
    .querySelectorAll("[data-pick]")
    .forEach((el) =>
      el.setAttribute("aria-pressed", state.compare.includes(el.dataset.pick)),
    );
  persist();
  compareLabel();
  if (dialog.open) compare();
}
function compare() {
  const list = state.compare.map(byId).filter(Boolean);
  panel("compare");
  if (!list.length) return element("p", content, t("emptyCompare"));
  const table = element("table", content);
  const row = element("tr", table);
  element("th", row);
  list.forEach((h) => {
    const cell = element("td", row);
    mini(cell, h);
    button(cell, "remove", () => toggleCompare(h), "textbtn");
  });
  for (const key of [
    "breed",
    "origin",
    "sex",
    "age",
    "weight",
    "height",
    "coat",
    "training",
  ]) {
    const r = element("tr", table);
    element("th", r, t(key));
    for (const h of list)
      element(
        "td",
        r,
        {
          sex: sex(h),
          age: age(h),
          weight: h.kg + t("kg"),
          height: h.cm + t("cm"),
        }[key] || local(h[key]),
      );
  }
}
$(".compare").onclick = compare;
function filmstrip(view, h) {
  const box = element("div", view, "", "film");
  const large = element("button", box, "", "large");
  large.setAttribute("aria-label", t("expand"));
  const thumbs = element("div", box, "", "thumbs");
  const n = h.images?.length || 4;
  let current = 0;
  function show(i) {
    current = (i + n) % n;
    large.replaceChildren();
    portrait(large, h, current);
    Array.from(thumbs.children).forEach((el, j) =>
      el.classList.toggle("chosen", current === j),
    );
    if (dialog.open && dialog.dataset.view === "portrait") {
      content.replaceChildren();
      const zoom = element("button", content, "", "zoom");
      portrait(zoom, h, current);
      zoom.onclick = () => zoom.classList.toggle("magnify");
      const bar = element("div", content, "", "row");
      button(bar, "prev", () => show(current - 1), "secondary").textContent =
        "←";
      element("span", bar, current + 1 + " / " + n);
      button(bar, "next", () => show(current + 1), "secondary").textContent =
        "→";
    }
  }
  for (let i = 0; i < n; i++) {
    const btn = element("button", thumbs);
    portrait(btn, h, i);
    btn.onclick = () => show(i);
  }
  large.onclick = () => {
    panel("portrait", h.name);
    show(current);
  };
  show(0);
}
document.addEventListener("keydown", (e) => {
  if (
    dialog.open &&
    dialog.dataset.view === "portrait" &&
    ["ArrowLeft", "ArrowRight"].includes(e.key)
  )
    content.querySelectorAll(".secondary")[+(e.key === "ArrowRight")].click();
});
function related(view, h) {
  const section = element("section", view, "", "similar");
  element("h2", section, t("similar"));
  const grid = element("div", section, "", "grid");
  const score = (x) =>
    Math.abs(x.price - h.price) -
    (x.breed[0] === h.breed[0] ? 700000 : 0) -
    (x.mare === h.mare ? 150000 : 0);
  horses
    .filter((x) => x !== h && !x.sold)
    .sort((a, b) => score(a) - score(b))
    .slice(0, 3)
    .forEach((x) => cardFor(grid, x));
}
function sellerPanel(bio, h) {
  const box = element("div", bio, "", "seller");
  if (h.avatar) element("img", box, "", "avatar").src = h.avatar;
  element(
    "b",
    box,
    h.seller +
      (h.rating ? "   ★ " + h.rating : " · " + tr("Без оценок", "Unrated")),
  );
  const bar = element("div", box, "", "row");
  const map = button(bar, "map", () => mapPanel(h), "textbtn");
  map.textContent = "⌖ " + h.city;
  if (!h.owner) element("small", box, t("demoSeller"));
  if (h.sold) return;
  const actions = element("div", box, "", "row");
  if (h.owner === session.user?.id) button(actions, "edit", () => publish(h));
  else {
    button(actions, "contact", () => contact(h, false), "secondary");
    button(actions, "visit", () => contact(h, true), "secondary");
  }
}
function mapPanel(h, pick) {
  panel("map");
  const el = element("div", content, "", "atlas");
  const map = L.map(el, {
    minZoom: 1,
    maxZoom: 10,
    attributionControl: false,
  }).setView(h ? [h.lat, h.lng] : [43, -30], h ? 6 : 2);
  L.geoJSON(land, {
    color: "#97805c",
    weight: 0.6,
    fillColor: "#d1c8b3",
    fillOpacity: 1,
    interactive: false,
  }).addTo(map);
  const caption = element(
    "p",
    content,
    tr(
      "Условные точки конюшен · границы суши Natural Earth",
      "Illustrative stables · Natural Earth land outlines",
    ),
  );
  const result = element("div", content);
  function locate(x) {
    result.replaceChildren();
    mini(result, x);
    const link = element("a", result, x.city + " ↗", "textbtn");
    link.href =
      "https://www.openstreetmap.org/?mlat=" +
      x.lat +
      "&mlon=" +
      x.lng +
      "#map=12/" +
      x.lat +
      "/" +
      x.lng;
    link.target = "_blank";
    link.rel = "noopener";
  }
  for (const x of horses) {
    const marker = L.circleMarker([x.lat, x.lng], {
      radius: 7,
      color: "#fff",
      weight: 2,
      fillColor: x === h ? "#111" : "#b57600",
      fillOpacity: 1,
    }).addTo(map);
    marker.bindTooltip(
      element(
        "span",
        document.createDocumentFragment(),
        x.city + " · " + x.name,
      ),
    );
    marker.on("click", () => locate(x));
  }
  if (h) locate(h);
  else {
    const sel = choose(content, "city", [
      ["", "—"],
      ...horses.map((x) => [x.id, x.city + " · " + x.name]),
    ]);
    sel.onchange = () => {
      const x = byId(sel.value);
      if (x) {
        map.setView([x.lat, x.lng], 6);
        locate(x);
      }
    };
  }
  requestAnimationFrame(() => map.invalidateSize());
  dialog.addEventListener("close", () => map.remove(), { once: true });
}
$("#map").onclick = () => mapPanel();
function quiz() {
  const form = element("form", panel("quiz"));
  const goal = choose(form, "goal", [
    ["trail", tr("Прогулки", "Trails")],
    ["sport", tr("Конкур и выездка", "Jumping & dressage")],
    ["western", tr("Вестерн", "Western")],
  ]);
  const level = choose(form, "level", [
    [0, tr("Начинаю", "Beginner")],
    [1, tr("Средний", "Intermediate")],
    [2, tr("Опытный", "Experienced")],
  ]);
  const max = field(form, "budget", "number", Math.round(1500000 / rate()));
  const out = element("div", content);
  submit(form, "results", () => {
    out.replaceChildren();
    const list = horses.filter(
      (h) =>
        !h.sold &&
        h.price <= max.value * rate() &&
        (/dressage|jump/i.test(h.training[1])
          ? "sport"
          : /western/i.test(h.training[1])
            ? "western"
            : "trail") === goal.value &&
        (+level.value === 2 ||
          (!/experienced/i.test(h.training[1]) &&
            h.age >= (+level.value ? 5 : 9))),
    );
    if (!list.length) element("p", out, t("none"));
    else {
      element(
        "p",
        out,
        tr(
          "Подбор по цене, направлению и возрасту. Уточните совместимость с тренером.",
          "Matches by price, discipline and age. Check suitability with a trainer.",
        ),
      );
      list.slice(0, 4).forEach((h) => mini(out, h));
    }
  });
}
$(".quiz").onclick = quiz;
function calculator() {
  panel("calc");
  element(
    "p",
    content,
    tr(
      "Пример бюджета. Укажите свои суммы в ",
      "Sample budget. Enter your costs in ",
    ) + state.currency,
  );
  const fields = ["board", "feed", "vet", "lessons"].map((k, i) =>
    field(
      content,
      k,
      "number",
      Math.round((state.costs || [25000, 6000, 4000, 8000])[i] / rate()),
    ),
  );
  const output = element("h2", content);
  function total() {
    output.textContent =
      t("total") +
      " · " +
      money(fields.reduce((s, f) => s + Math.max(0, +f.value) * rate(), 0));
  }
  fields.forEach(
    (f) =>
      (f.oninput = () => {
        state.costs = fields.map((x) => Math.max(0, +x.value) * rate());
        persist();
        total();
      }),
  );
  total();
}
$("#calc").onclick = calculator;
function articles() {
  panel("articles");
  const articles = [
    [
      "Первая неделя в конюшне|The first week",
      "Спросите у прежнего владельца расписание кормлений, прогулок и занятий. Запишите, как лошадь привыкла знакомиться с людьми, какие команды знает и чего пугается. Ведите дневник адаптации и обсуждайте изменения с конюхом.|Ask the previous owner about feeding, turnout and training times. Note familiar cues and sources of stress. Keep a settling-in diary and review it with the yard team.",
    ],
    [
      "Что положить в ящик для ухода|A grooming kit",
      "Выделите отдельные щётки для корпуса и морды, гребень и чистые полотенца. Подпишите инвентарь. После занятий удалите шерсть со щёток, вымойте загрязнённые предметы и дайте им просохнуть.|Keep separate brushes for the body and face, a comb and clean towels. Label the kit. Remove hair after grooming, wash soiled equipment and let it dry.",
    ],
    [
      "Дневник владельца|Owner’s log",
      "На одной странице соберите контакты конюшни, тренера, ветеринара и коваля. В календарь перенесите согласованные с ними даты визитов. После каждой тренировки отмечайте маршрут, продолжительность и поведение лошади.|Keep yard, trainer, vet and farrier contacts together. Put agreed visits in your calendar. After rides note the route, duration and the horse’s responses.",
    ],
  ];
  for (const [title, body] of articles) {
    const block = element("details", content);
    element("summary", block, local(title.split("|")));
    element("p", block, local(body.split("|")));
  }
}
$("#articles").onclick = articles;
const recent = () =>
  collection("history", state.history.map(byId).filter(Boolean));
$("#services").onclick = () => {
  panel("tools");
  for (const [key, fn] of Object.entries({
    quiz,
    map: () => mapPanel(),
    compare,
    calc: calculator,
    articles,
    history: recent,
    publish: () => publish(),
  }))
    button(content, key, fn, "menuitem");
};

const online = location.protocol === "http:" && ["localhost", "127.0.0.1"].includes(location.hostname);
async function request(op, data = {}) {
  if (!online) throw Error("offline");
  const r = await fetch("/api", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ op, ...data }),
  });
  const result = await r.json();
  if (result.error) throw Error(result.error);
  session = result;
}
function refresh() {
  const ads = session.ads.map((a) => {
    const h = { ...a };
    for (const k of [
      "origin",
      "breed",
      "coat",
      "nature",
      "care",
      "home",
      "training",
      "health",
      "pedigree",
      "awards",
    ])
      h[k] = [a[k], a[k]];
    return h;
  });
  horses.splice(0, horses.length, ...ads, ...demoHorses);
  if (session.user)
    state.likes = [
      ...state.likes.filter((id) => !byId(id)?.owner),
      ...session.watches.map((w) => w.ad),
    ];
  render();
}
function drops() {
  return session.watches.filter((w) => byId(w.ad)?.price < w.price);
}
function badge() {
  $("#account").classList.toggle(
    "alert",
    !!drops().length ||
      session.messages.some(
        (m) =>
          m.recipient === session.user?.id &&
          m.id > (state["read" + session.user.id] || 0),
      ),
  );
}
function report(err) {
  notify(words[err.message] ? err.message : "invalid");
}
function authorize(next) {
  if (session.user) return true;
  if (!online) {
    panel("account");
    if (location.protocol !== "file:") {
      element("p", content, tr(
        "Это демоверсия. Каталог, видео, сравнение и избранное доступны без регистрации. Кабинет, переписка и публикация объявлений работают только на локальном сервере.",
        "This demo includes listings, video, comparison and favorites. Accounts, messaging and posting require the local server."
      ));
      const browse = element("a", content, t("explore"), "primary");
      browse.href = "#catalog";
      browse.onclick = () => dialog.close();
      return false;
    }
    element("p", content, t("offline"));
    element("a", content, t("guest"), "primary").href =
      "http://127.0.0.1:4173/" + location.hash;
  } else login(false, next);
  return false;
}
function login(register, next) {
  const key = register ? "register" : "login";
  const f = element("form", panel(key));
  if (register) field(f, "name");
  words.email = ["Электронная почта", "Email"];
  field(f, "email", "email");
  field(f, "password", "password");
  submit(f, key, async (data) => {
    await request(key, data);
    refresh();
    next();
  });
  button(
    content,
    register ? "login" : "register",
    () => login(!register, next),
    "textbtn",
  );
}
async function account() {
  if (online) {
    try {
      await request("load");
      refresh();
    } catch (e) {
      return report(e);
    }
  }
  if (!authorize(account)) return;
  const u = session.user;
  panel("account");
  if (u.avatar) element("img", content, "", "avatar").src = u.avatar;
  element("h3", content, u.name);
  element("p", content, u.email);
  for (const w of drops()) {
    element(
      "b",
      content,
      t("drop") + " ↓ " + money(w.price - byId(w.ad).price),
    );
    mini(content, byId(w.ad));
  }
  button(content, "publish", () => publish());
  for (const [key, fn] of Object.entries({
    profileEdit,
    inbox,
    history: recent,
    favorites: () => openPanel("favorites"),
  }))
    button(content, key, fn, "menuitem");
  for (const h of horses.filter((h) => h.owner === u.id)) {
    mini(content, h);
    button(content, "edit", () => publish(h), "textbtn");
  }
  button(
    content,
    "logout",
    async () => {
      await request("logout");
      state.likes = state.likes.filter((id) => !byId(id)?.owner);
      state.history = [];
      persist();
      dialog.close();
      refresh();
    },
    "secondary",
  );
}
$("#account").onclick = account;
async function encode(file, max) {
  if (
    !file ||
    file.size > 15000000 ||
    !["image/png", "image/jpeg"].includes(file.type)
  )
    throw Error("invalid");
  const img = await createImageBitmap(file);
  const canvas = document.createElement("canvas"),
    s = Math.min(1, max / Math.max(img.width, img.height));
  canvas.width = Math.round(img.width * s);
  canvas.height = Math.round(img.height * s);
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  return canvas.toDataURL("image/jpeg", 0.81);
}
function profileEdit() {
  const f = element("form", panel("profileEdit"));
  field(f, "name", "text", session.user.name);
  const avatar = field(f, "avatar", "file", "", false);
  submit(f, "saveForm", async ({ name }) => {
    await request("profile", {
      name,
      avatar: avatar.files.length
        ? await encode(avatar.files[0], 220)
        : session.user.avatar,
    });
    refresh();
    account();
  });
}
function publish(h) {
  if (!authorize(() => publish(h))) return;
  const f = element("form", panel(h ? "edit" : "publish"));
  const images = field(f, "photos", "file", "", !h);
  images.multiple = true;
  const box = element("div", f, "", "pair");
  for (const key of [
    "horse",
    "price",
    "breed",
    "coat",
    "origin",
    "city",
    "age",
    "kg",
    "cm",
    "lat",
    "lng",
  ]) {
    const k = key === "horse" ? "name" : key;
    const input = field(
      box,
      key,
      ["name", "breed", "coat", "origin", "city"].includes(k)
        ? "text"
        : "number",
      h ? (Array.isArray(h[k]) ? local(h[k]) : h[k]) : "",
    );
    input.name = k;
    input.maxLength = 60;
    if (["lat", "lng"].includes(k)) {
      input.min = k === "lat" ? -85 : -180;
      input.max = -input.min;
      input.step = "any";
    } else if (input.type === "number") input.min = 1;
    if (k === "price") input.parentNode.firstChild.textContent += " ₽";
  }
  const sexInput = choose(
    f,
    "sex",
    [
      ["male", t("male")],
      ["female", t("female")],
    ],
    h?.mare ? "female" : "male",
  );
  for (const key of [
    "nature",
    "home",
    "care",
    "training",
    "pedigree",
    "health",
    "awards",
  ]) {
    const input = field(f, key, "textarea", h ? local(h[key]) : "", false);
    input.maxLength = 800;
  }
  const sold = field(f, "sold", "checkbox", "", false);
  sold.checked = !!h?.sold;
  submit(f, "saveForm", async (d) => {
    if (images.files.length > 5) throw Error("invalid");
    for (const k of ["price", "age", "cm", "kg", "lat", "lng"])
      d[k] = Number(d[k]);
    for (const k of [
      "nature",
      "home",
      "care",
      "training",
      "pedigree",
      "health",
      "awards",
    ])
      if (!d[k].trim()) d[k] = "—";
    d.mare = sexInput.value === "female";
    d.sold = sold.checked;
    d.images = images.files.length
      ? await Promise.all([...images.files].map((file) => encode(file, 960)))
      : h.images;
    await request(h ? "update" : "publish", { id: h?.id, data: d });
    refresh();
    dialog.close();
    location.hash =
      "horse/" +
      (h?.id || session.ads.find((a) => a.owner === session.user.id).id);
  });
}
function contact(h, visit, to) {
  if (!h.owner) {
    panel("seller", h.seller);
    element("p", content, t("demoSeller"));
    button(content, "ride", () => openPanel("ride"));
    return;
  }
  if (!authorize(() => contact(h, visit, to))) return;
  const uid = session.user.id;
  const other = to || h.owner;
  panel("inbox", h.name);
  const thread = element("div", content, "", "thread");
  for (const m of session.messages.filter(
    (m) => m.ad === h.id && (m.sender === other || m.recipient === other),
  )) {
    element("b", thread, m.name + " · " + new Date(m.created).toLocaleString());
    element("p", thread, m.body);
  }
  thread.scrollTop = thread.scrollHeight;
  const f = element("form", content);
  if (visit) {
    element("p", f, t("pending"));
    const date = field(f, "date", "datetime-local");
    date.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
  }
  field(f, "message", "textarea", "", !visit).maxLength = 1100;
  submit(f, "send", async (d) => {
    const text =
      (visit
        ? t("book") + " · " + new Date(d.date).toISOString() + " — "
        : "") + d.message;
    await request("message", { id: h.id, to: other, text });
    contact(h, false, other);
  });
  button(content, "inbox", inbox, "textbtn");
}
function inbox() {
  panel("inbox");
  const seen = new Set();
  state["read" + session.user.id] = session.messages.at(-1)?.id || 0;
  persist();
  badge();
  for (const m of [...session.messages].reverse()) {
    const h = byId(m.ad),
      other = m.sender === session.user.id ? m.recipient : m.sender;
    if (seen.has(m.ad + other)) continue;
    seen.add(m.ad + other);
    const name =
      session.messages.find((x) => x.ad === m.ad && x.sender === other)?.name ||
      h.seller;
    const btn = button(
      content,
      "inbox",
      () => contact(h, false, other),
      "menuitem",
    );
    btn.textContent = h.name + " · " + name + " — " + m.body.slice(0, 60);
  }
  if (!seen.size) element("p", content, t("noneYet"));
}
Object.assign(words, {
  film: ["День на конюшне", "A day at the stables"],
  short: ["Анимация   /   00:20", "Animation   /   00:20"],
  hint: [
    "Вращайте галерею мышью или пальцем. Нажмите на центральный портрет, чтобы открыть объявление.",
    "Drag to rotate. Select the center portrait to view the listing.",
  ],
  illustration: [
    "Художественная анимация о работе конюхов. Без звука.",
    "An illustrated story about stable life. Silent film with Russian titles.",
  ],
});
$(".watch").onclick = () => {
  panel("film");
  const player = element("video", content);
  player.controls = true;
  player.playsInline = true;
  player.poster = "assets/stable-cover.jpg";
  player.src = "assets/stable.mp4";
  player.setAttribute("aria-label", t("film"));
  element("p", content, t("illustration"));
  dialog.addEventListener(
    "close",
    () => {
      player.pause();
      player.remove();
    },
    { once: true },
  );
  player.play().catch(() => {
    const a = element("a", content, t("film") + " ↗", "textbtn");
    a.href = player.src;
    a.target = "_blank";
  });
};

const stage = $("#picked");
let focusIndex = 0,
  drag = null,
  stopClick = false;
const controls = document.querySelectorAll(".switches button");
function rotateShow(step = 0, offset = 0) {
  const n = stage.children.length;
  if (!n) return;
  focusIndex = (focusIndex + step + n) % n;
  const width = stage.firstElementChild.offsetWidth;
  Array.from(stage.children).forEach((el, i) => {
    const distance =
      ((i - focusIndex + n + Math.floor(n / 2)) % n) - Math.floor(n / 2);
    const d = distance + offset;
    const angle = Math.max(-2.6, Math.min(2.6, d)) * 0.61;
    const radius = width * 1.72;
    const z = radius * (Math.cos(angle) - 1);
    el.style.transform =
      "translate3d(" +
      radius * Math.sin(angle) +
      "px,0," +
      z +
      "px) rotateY(" +
      angle +
      "rad)";
    el.style.opacity = Math.abs(d) > 2.35 ? 0 : 1;
    el.style.pointerEvents = Math.abs(distance) > 2 ? "none" : "auto";
    el.style.filter =
      "brightness(" + Math.max(0.5, 1 - Math.abs(d) * 0.15) + ")";
    el.tabIndex = distance === 0 ? 0 : -1;
    el.setAttribute("aria-hidden", distance !== 0);
    el.dataset.distance = distance;
  });
  $(".switches span").textContent =
    String(focusIndex + 1).padStart(2, "0") +
    " / " +
    String(n).padStart(2, "0");
}
function buildShow() {
  stage.replaceChildren();
  const list = horses.filter((h) => !h.sold).slice(0, 14);
  list.forEach((h) => {
    const a = element("a", stage, "", "panel3d");
    a.href = "#horse/" + h.id;
    a.draggable = false;
    portrait(a, h);
    const label = element("div", a);
    element("b", label, h.name);
    element("small", label, local(h.origin) + "  ·  " + price(h));
    a.onclick = (e) => {
      if (stopClick || +a.dataset.distance !== 0) e.preventDefault();
      if (!stopClick) rotateShow(+a.dataset.distance);
    };
  });
  rotateShow();
}
controls.forEach((b, i) => (b.onclick = () => rotateShow(i ? 1 : -1)));
stage.onkeydown = (e) => {
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    e.preventDefault();
    e.stopPropagation();
    rotateShow(e.key === "ArrowRight" ? 1 : -1);
    stage.focus({ preventScroll: true });
  }
};
stage.onpointerdown = (e) => {
  if (e.button !== 0 || !e.isPrimary) return;
  drag = { x: e.clientX, id: e.pointerId };
  stopClick = false;
};
stage.onpointermove = (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  const dx = e.clientX - drag.x;
  if (!stopClick && Math.abs(dx) < 6) return;
  stopClick = true;
  stage.setPointerCapture(e.pointerId);
  stage.classList.add("dragging");
  rotateShow(
    0,
    Math.max(-1, Math.min(1, dx / stage.firstElementChild.offsetWidth)),
  );
};
stage.onpointerup = stage.onpointercancel = (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  const dx = e.clientX - drag.x;
  stage.classList.remove("dragging");
  rotateShow(e.type === "pointerup" && Math.abs(dx) > 32 ? -Math.sign(dx) : 0);
  drag = null;
  setTimeout(() => (stopClick = false), 180);
};
new ResizeObserver(() => rotateShow()).observe(stage);
const cover = $(".cover");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
for (let i = 0; i < 38; i++) {
  const dot = element("i", $(".fireflies"));
  dot.style.cssText =
    "left:" +
    Math.random() * 100 +
    "%;top:" +
    Math.random() * 100 +
    "%;animation-delay:-" +
    Math.random() * 12 +
    "s;animation-duration:" +
    (7 + Math.random() * 8) +
    "s";
}
function tilt(x, y) {
  cover.style.setProperty("--tiltX", x + "deg");
  cover.style.setProperty("--tiltY", y + "deg");
}
cover.onpointermove = (e) => {
  if (reduce.matches || e.pointerType !== "mouse") return;
  const r = cover.getBoundingClientRect();
  tilt(
    ((e.clientX - r.left) / r.width) * 2 - 1,
    1 - ((e.clientY - r.top) / r.height) * 2,
  );
};
cover.onpointerleave = () => tilt(0, 0);

render();
if (online) request("load").then(refresh).catch(report);
window.addEventListener("hashchange", () => {
  if (online && location.hash.startsWith("#horse/") && !currentHorse)
    request("load").then(refresh).catch(report);
});
