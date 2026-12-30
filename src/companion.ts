import { assemblies, ids, isAssembly, type AssemblyId } from "./assemblies";
import { evidence, checked, sources, type SourceId, type Kind } from "./sources";
import { createViewer } from "./viewer.js";
import { story } from "./story";

const el = (id: string) => document.getElementById(id)!;
const button = (id: string) => el(id) as HTMLButtonElement;
const search = el("search") as HTMLInputElement;
const embedded: Record<string, string> = JSON.parse(
  document.getElementById("local-views")?.textContent || "{}",
);
function view(name: string) {
  if (embedded[name]) return embedded[name];
  if (name === "poster") return "./poster.webp";
  return "./views/" + name + ".webp";
}
const storageKey = "qt50.assembly.v1";
const address = (id: AssemblyId) => "#maintenance/" + id;
const context = (id: AssemblyId) => "#explore/" + id;
const savedKey = "qt50.bookmarks.v1";
const saved = new Set<AssemblyId>();
// Task order is also part of the public deep-link contract. Bump the key when tasks change meaning.
const checksKey = "qt50.inspections.v1";
const checks = new Set<string>();
let localChecks = true;
try {
  const entries: unknown = JSON.parse(localStorage.getItem(checksKey) || "[]");
  if (Array.isArray(entries))
    for (const id of ids)
      assemblies[id].topics.forEach((_, i) => {
        const key = id + "/" + (i + 1);
        if (entries.includes(key)) checks.add(key);
      });
} catch {
  localChecks = false;
}
function progressMessage() {
  return localChecks
    ? "Check marks stay in this browser. Uncheck an item to clear it."
    : "Check marks last until you reload or close this page.";
}
try {
  const raw = JSON.parse(localStorage.getItem(savedKey) || "[]");
  if (Array.isArray(raw)) for (const key of raw) if (isAssembly(key)) saved.add(key);
} catch {
  /* No stored bookmarks */
}
const allSources = Object.keys(sources) as SourceId[];
const categories = ["Topics", "Parts", "Manuals", "Videos", "Reading", "Saved"] as const;
type Category = (typeof categories)[number];
let category: Category = "Topics";
let selected: AssemblyId | null = null;
let selectPart: ((id: AssemblyId | null) => void) | undefined;
let initialized = false;
try {
  const saved = localStorage.getItem(storageKey);
  if (saved && isAssembly(saved)) selected = saved;
} catch {
  /* File URLs and restricted storage still work in memory. */
}

// Templates only interpolate local typed records. Search text never becomes HTML.
const pages = ["explore", "maintenance", "history"];
function link(key: SourceId, label = sources[key].title) {
  const s = sources[key];
  return (
    '<a data-source="' +
    key +
    '" href="' +
    s.url +
    '" target="_blank" rel="noopener noreferrer">' +
    label +
    '<span class="sr"> (opens in a new tab)</span></a>'
  );
}
function record(key: SourceId, showParts = false) {
  const s = sources[key];
  const matching = ids.filter((id) => references(id).includes(key));
  return (
    '<article class="source"><div class="meta">' +
    evidence(key) +
    " · " +
    s.scope +
    "</div><h3>" +
    link(key) +
    "</h3><p>" +
    s.note +
    '</p><div class="credit">' +
    s.by +
    (s.kind === "Videos" ? " · YouTube · Description reviewed" : "") +
    "</div>" +
    (showParts && matching.length > 0 && matching.length < ids.length
      ? '<div class="cross">' +
        matching
          .map((id) => '<a href="' + address(id) + '">' + assemblies[id].title + "</a>")
          .join("") +
        "</div>"
      : "") +
    "</article>"
  );
}
function references(id: AssemblyId): SourceId[] {
  return [
    ...assemblies[id].sources,
    "catalog",
    "dealer",
    "factory",
    "owners",
    "contents",
    "safety",
  ];
}
function related(id: AssemblyId, to = address) {
  return (
    '<div class="cross">' +
    assemblies[id].related
      .map((k) => '<a href="' + to(k) + '">' + assemblies[k].title + "</a>")
      .join("") +
    "</div>"
  );
}
function outline(id: AssemblyId) {
  const part = assemblies[id];
  return "<p>" + part.purpose + "</p><p>" + part.relation + "</p>";
}
function choose(id: AssemblyId | null) {
  if (initialized && selected === id) return;
  initialized = true;
  selected = id;
  try {
    if (id) localStorage.setItem(storageKey, id);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (!el("explore").hidden) {
    history.replaceState(null, "", id ? context(id) : "#explore");
    document.title = (id ? assemblies[id].title + " · " : "") + "Explore · Yamahopper";
  }
  const part = id && assemblies[id];
  el("list").hidden = !!id;
  el("guide").innerHTML =
    part && id
      ? '<h2 tabindex="-1">' + part.title + "</h2><p>" + part.purpose + "</p>"
      : "<h2>Identify a part</h2><p>Select a part on the bike or choose an assembly below to see how it works and open its guide.</p>";
  el("article").innerHTML =
    part && id
      ? '<a class="primary" href="' +
        address(id) +
        '">Open maintenance guide</a>' +
        '<div class="callout"><strong>How it connects</strong><p>' +
        part.relation +
        "</p>" +
        related(id, context) +
        "</div>" +
        "<details><summary>Model details</summary><p>" +
        part.model +
        "</p></details>" +
        '<label class="switcher">Assembly<select id="jump" aria-label="Change assembly"><option value="">All assemblies</option>' +
        ids
          .map(
            (k) =>
              '<option value="' +
              k +
              '" ' +
              (k === id ? "selected" : "") +
              ">" +
              assemblies[k].title +
              "</option>",
          )
          .join("") +
        "</select></label>"
      : "";
  if (id)
    el("jump").onchange = (e) => {
      const value = (e.target as HTMLSelectElement).value;
      selectPart?.(isAssembly(value) ? value : null);
      showGuide();
    };
  for (const b of el("list").querySelectorAll("button"))
    b.setAttribute("aria-pressed", String(b.dataset.id === id));
}
function showGuide() {
  const heading = el("guide").querySelector("h2")!;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  if (innerWidth <= 1000 && !selected) el("list").scrollIntoView({ block: "start" });
  else if (scrollY > 80) window.scrollTo(0, 0);
}
for (const id of ids) {
  const b = document.createElement("button");
  b.dataset.id = id;
  b.textContent = assemblies[id].title;
  b.onclick = () => {
    selectPart?.(id);
    showGuide();
  };
  el("list").append(b);
}
function showExplore(id: AssemblyId | null) {
  if (!selectPart) {
    choose(id);
    selectPart = createViewer(choose, () => selected);
  } else if (id !== selected) selectPart(id);
}
const edition =
  "<strong>Which manual applies?</strong><p>Yamaha lists <b>LIT-11616-QT-50</b> for the US 1987 QT50T, 1986 QT50S and 1985 QT50N. The full service text and matching owner’s edition remain unverified. Confirm the market, model code and supplements with Yamaha.</p>";
const videoNote =
  "These links open full videos on YouTube. The topics and model years come from the creators’ descriptions. Check procedures and settings against the applicable manual.";
const intro: Record<Category, string> = {
  Topics: "",
  Saved:
    "<strong>Saved guides</strong><p>Select Save in a guide to keep it here. Bookmarks and check marks stay in this browser when storage is available.</p>",
  Parts:
    "<strong>Reading a parts drawing</strong><p>Match each number on the drawing to a row in the parts list. The numbers in parentheses below refer to those rows. If a dealer page is unavailable, use Yamaha’s US finder and choose the assembly by name. Confirm fit and availability with a dealer.</p>",
  Manuals: edition,
  Videos: "<strong>Repair videos</strong><p>" + videoNote + "</p>",
  Reading:
    "<strong>How parts work and what owners have built</strong><p>Manufacturer explanations cover general mechanics. Owner accounts show how modified bikes can differ from stock. Check procedures against the manual for your model.</p>",
};
function detail(id: AssemblyId) {
  const a = assemblies[id];
  const group = (kind: Kind) =>
    a.sources
      .filter((k) => sources[k].kind === kind)
      .map((k) => record(k))
      .join("");
  const first = a.sources.find((k) => sources[k].kind === "Parts") || "catalog";
  const tutorial = a.sources.find((k) => sources[k].kind === "Videos");
  const tasks = a.topics
    .map(
      ([name, note, check], i) =>
        '<article class="topic" tabindex="-1" data-task="' +
        (i + 1) +
        '"><h3>' +
        name +
        "</h3><p>" +
        note +
        "</p>" +
        '<label class="check"><input type="checkbox" ' +
        (checks.has(id + "/" + (i + 1)) ? "checked" : "") +
        "><span>" +
        check +
        "</span></label></article>",
    )
    .join("");
  el("entry").innerHTML =
    '<div class="breadcrumbs"><a href="#maintenance">← Library</a><button id="bookmark" aria-pressed="' +
    saved.has(id) +
    '">' +
    (saved.has(id) ? "Saved" : "Save") +
    '</button><a href="' +
    context(id) +
    '">See in 3D</a></div><p role="status" id="save-status"></p>' +
    '<h1 id="assembly-title" class="part-name">' +
    a.title +
    "</h1>" +
    '<nav class="shortcuts" aria-label="Jump to a section">' +
    ["Inspect", "Parts", "Manuals", "Videos", "Reading"]
      .map((text, i) => '<button data-section="' + i + '">' + text + "</button>")
      .join("") +
    "</nav>" +
    '<div class="reading"><section class="profile"><div class="figure"><img src="' +
    view(a.image) +
    '" alt="3D model of the ' +
    a.title.toLowerCase() +
    '"></div>' +
    "<h3>How it works</h3>" +
    outline(id) +
    '<p class="caption">' +
    a.model +
    "</p>" +
    "<h3>Related assemblies</h3>" +
    related(id) +
    "</section>" +
    '<div class="notes"><h2>What to inspect</h2><p class="prep">Park the bike securely and let it cool. These checks cover what you can see without removing parts.</p>' +
    tasks +
    '<button class="save" id="copy">Copy checklist</button><span id="copied" role="status"></span>' +
    '<p class="caption" id="progress" role="status">' +
    progressMessage() +
    "</p>" +
    '<div class="notice"><strong>Before riding</strong><p>' +
    a.caution +
    "</p>" +
    link("safety", "General inspection checklist") +
    "</div>" +
    "<h2>Parts and diagrams</h2><p>Find <b>" +
    a.catalog +
    "</b> in the " +
    link("catalog", "1987 QT50T index") +
    ". Match each number in the drawing to its row in the parts list. If the page is unavailable, try the " +
    link("dealer", "Yamaha finder") +
    ".</p>" +
    group("Parts") +
    "<h2>Service manuals</h2>" +
    edition +
    "<p><b>Where to look</b> · " +
    a.service +
    '</p><p class="caption">These section names come from a seller’s contents listing. Verify procedures in the factory manual for your bike.</p><p>' +
    link("factory", "Publication list, p. 36") +
    " &nbsp; " +
    link("contents", "Contents listing") +
    "</p>" +
    "<details><summary>Earlier reference · QT50G owner’s manual</summary><p>For part names in the 1979 printing (cover LIT-11626-02-11), see pages " +
    a.early +
    ". Do not transfer settings, intervals or procedures.</p>" +
    link("owners", "Owner’s manual help") +
    "</details>" +
    "<h2>Repair videos</h2><p>" +
    videoNote +
    "</p>" +
    group("Videos") +
    "<h2>Further reading</h2>" +
    group("Reading") +
    group("History") +
    '<p class="caption">External references require an internet connection.</p></div></div>';
  el("entry")
    .querySelectorAll<HTMLInputElement>(".check input")
    .forEach((input, i) => {
      input.onchange = () => {
        const key = id + "/" + (i + 1);
        if (input.checked) checks.add(key);
        else checks.delete(key);
        try {
          localStorage.setItem(checksKey, JSON.stringify([...checks]));
          localChecks = true;
        } catch {
          localChecks = false;
        }
        el("progress").textContent = progressMessage();
        el("copied").textContent = "";
      };
    });
  button("copy").onclick = async () => {
    const checklist = [
      "1987 Yamaha QT50 · " + a.title,
      ...a.topics.map(
        ([name, , check], i) =>
          (el("entry").querySelectorAll("input")[i].checked ? "[x] " : "[ ] ") +
          name +
          " — " +
          check,
      ),
      a.caution,
      "Drawing · " + a.catalog + " · " + sources[first].scope + " · " + sources[first].url,
      "Service reference only · LIT-11616-QT-50 · Confirm model, revision and supplements.",
      tutorial
        ? "Community video · " + sources[tutorial].scope + " · " + sources[tutorial].url
        : "",
    ].join("\n");
    try {
      await navigator.clipboard.writeText(checklist);
      el("copied").textContent = "Copied";
    } catch {
      el("copied").innerHTML = '<textarea readonly aria-label="Checklist to copy"></textarea>';
      const area = el("copied").querySelector("textarea")!;
      area.value = checklist;
      area.focus();
      area.select();
    }
  };

  button("bookmark").onclick = () => {
    if (saved.has(id)) saved.delete(id);
    else saved.add(id);
    button("bookmark").textContent = saved.has(id) ? "Saved" : "Save";
    button("bookmark").setAttribute("aria-pressed", String(saved.has(id)));
    try {
      localStorage.setItem(savedKey, JSON.stringify([...saved]));
      el("save-status").textContent = saved.has(id)
        ? "Guide saved in this browser."
        : "Removed from Saved.";
    } catch {
      el("save-status").textContent =
        "Storage unavailable. Changes last until you reload or close this page.";
    }
  };
  for (const b of el("entry").querySelectorAll<HTMLButtonElement>("[data-section]"))
    b.onclick = () => {
      const h = el("entry").querySelectorAll("div.notes h2")[
        Number(b.dataset.section)
      ] as HTMLElement;
      h.tabIndex = -1;
      h.focus({ preventScroll: true });
      h.scrollIntoView({ block: "start" });
    };
}
for (const kind of categories) {
  const b = document.createElement("button");
  b.textContent = kind;
  b.dataset.kind = kind;
  b.onclick = () => {
    category = kind;
    results();
  };
  el("filters").append(b);
}
const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/tyre/g, "tire")
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
function results() {
  const terms = normalize(search.value).split(" ");
  const match = (s: string) => terms.every((word) => normalize(s).includes(word));
  for (const b of el("filters").querySelectorAll("button"))
    b.setAttribute("aria-pressed", String(b.dataset.kind === category));
  const partText = (id: AssemblyId) => {
    const a = assemblies[id];
    return [a.title, a.purpose, a.relation, a.aliases, a.catalog, ...a.topics.flat()].join(" ");
  };
  const showTopics = category === "Topics" || category === "Saved";
  const cards = showTopics
    ? ids
        .filter((id) => (category !== "Saved" || saved.has(id)) && match(partText(id)))
        .map((id) => {
          const a = assemblies[id];
          const tasks = a.topics
            .map(
              ([title], i) =>
                '<a class="task-link" href="' + address(id) + "/" + (i + 1) + '">' + title + "</a>",
            )
            .join("");
          return (
            '<article class="task-group"><a class="tile" href="' +
            address(id) +
            '"><img src="' +
            view(a.image) +
            '" alt=""><div><h2>' +
            a.title +
            "</h2></div></a>" +
            tasks +
            "</article>"
          );
        })
    : allSources
        .filter((key) => {
          const r = sources[key];
          return (
            r.kind === category &&
            match(
              [
                r.title,
                r.by,
                r.scope,
                r.note,
                ...ids
                  .filter((id) => references(id).includes(key))
                  .map((id) => assemblies[id].title),
              ].join(" "),
            )
          );
        })
        .map((k) => record(k, true));
  el("count").textContent =
    cards.length +
    " " +
    (showTopics
      ? cards.length === 1
        ? "assembly"
        : "assemblies"
      : cards.length === 1
        ? "reference"
        : "references");
  el("reset-search").hidden = search.value.length === 0;
  el("results").innerHTML =
    (intro[category] ? '<div class="intro">' + intro[category] + "</div>" : "") +
    (cards.length
      ? '<div class="grid ' + (showTopics ? "topics" : "") + '">' + cards.join("") + "</div>"
      : category === "Saved" && !saved.size
        ? "<p>No saved guides yet.</p>"
        : '<p class="no-match">No matches in this collection. Try another tab or a shorter term.</p>') +
    (category === "Topics"
      ? ""
      : '<p class="caption">Sources reviewed ' + checked + ". Links open in a new tab.</p>");
}
search.oninput = results;
button("reset-search").onclick = () => {
  search.value = "";
  results();
  search.focus();
};
function route() {
  const [path, part, task] = location.hash.slice(1).split("/");
  const page = pages.includes(path) ? path : "explore";
  const id = isAssembly(part) ? part : null;
  for (const key of pages) el(key).hidden = key !== page;
  for (const a of document.querySelectorAll("header nav a")) {
    if (a.getAttribute("href") === "#" + page) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
  if (page === "explore") showExplore(part === "all" ? null : id || selected);
  if (page === "maintenance") {
    el("maintenance").setAttribute("aria-labelledby", id ? "assembly-title" : "maint-title");
    el("library").hidden = !!id;
    el("entry").hidden = !id;
    if (id) detail(id);
    else results();
  }
  if (page === "history" && !el("history").children.length)
    el("history").innerHTML = story(link, view);
  document.body.dataset.area = page;
  document.title =
    (id ? assemblies[id].title + " · " : "") +
    page[0].toUpperCase() +
    page.slice(1) +
    " · Yamahopper";
  el(page).focus({ preventScroll: true });
  window.scrollTo(0, 0);
  if (page === "maintenance" && id && (task === "1" || task === "2")) {
    const item = el("entry").querySelectorAll<HTMLElement>(".topic")[Number(task) - 1];
    item.focus({ preventScroll: true });
    item.scrollIntoView({ block: "start" });
    // A direct link can arrive before the local fonts set the final line lengths.
    document.fonts.ready.then(() => {
      if (document.activeElement === item) item.scrollIntoView({ block: "start" });
    });
  }
}
window.addEventListener("hashchange", route);
route();
