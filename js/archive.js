"use strict";
const main = document.querySelector("#content");
const navigation = document.querySelector("#navigation");
const entries = archiveGroups.flatMap(group => group.entries.map(entry => ({ ...entry, type: group.type })));
let currentLanguage = "en";
try {
  const saved = localStorage.getItem("obolon-language");
  if (saved === "en" || saved === "uk") currentLanguage = saved;
} catch (error) { /* The switch still works without storage. */ }

const localized = value => value[currentLanguage];
const t = key => interfaceText[currentLanguage][key];
const route = entry => "#" + entry.type + "/" + entry.slug;
const designation = entry => entry.id === null ? "???" : String(entry.id);

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function link(text, href) {
  const node = element("a", text);
  node.href = href;
  return node;
}
function buildNavigation() {
  navigation.replaceChildren();
  const section = element("section");
  section.append(element("h2", t("pages")));
  for (const key of ["home", "archive", "goi", "military", "oboltube"]) {
    section.append(link(t(key), "#" + key));
  }
  navigation.append(section);
  for (const group of archiveGroups) {
    const section = element("section");
    section.append(element("h2", localized(group.label)));
    for (const entry of group.entries) {
      section.append(link(designation(entry) + " — " + localized(entry.title), route({...entry, type: group.type})));
    }
    navigation.append(section);
  }
}
function updateInterface() {
  document.documentElement.lang = currentLanguage;
  document.querySelector("#eyebrow").textContent = t("eyebrow");
  document.querySelector("#subtitle").textContent = t("subtitle");
  document.querySelector("#footer").textContent = t("footer");
  document.querySelector("#language-label").textContent = t("language");
  document.querySelector("#archive-logo").alt = t("logo");
  document.querySelector("#archive-nav").setAttribute("aria-label", t("navigation"));
  for (const button of document.querySelectorAll("[data-language]")) {
    button.setAttribute("aria-pressed", String(button.dataset.language === currentLanguage));
  }
  buildNavigation();
}
function showIndex() {
  document.title = t("archive") + " | OBOLON ARCHIVE";
  main.append(element("p", t("archive") + " / " + entries.length + " " + t("entries"), "meta"));
  main.append(element("h1", t("archive")));
  main.append(element("p", t("intro"), "intro"));
  for (const group of archiveGroups) {
    main.append(element("h2", localized(group.label) + " (" + group.entries.length + ")"));
    const list = element("ul", undefined, "entry-list");
    for (const entry of group.entries) {
      const item = element("li");
      const anchor = link("", route({...entry, type: group.type}));
      anchor.append(element("span", designation(entry), "entry-id"), element("span", localized(entry.title)));
      item.append(anchor);
      list.append(item);
    }
    main.append(list);
  }
}
function showArticle(entry) {
  document.title = localized(entry.title) + " | OBOLON ARCHIVE";
  main.append(link("← " + t("archive"), "#archive"));
  const article = element("article", undefined, "article");
  article.append(
    element("p", t(entry.type) + "-" + designation(entry) + " / " + t("wip"), "meta"),
    element("h1", localized(entry.title)),
    element("p", localized(entry.body))
  );
  if (entry.image) {
    const figure = element("figure", undefined, "article-image");
    const image = element("img");
    image.src = entry.image.src;
    image.alt = localized(entry.image.alt);
    image.loading = "lazy";
    figure.append(image, element("figcaption", localized(entry.image.alt)));
    article.append(figure);
  }
  main.append(article);
}
function relatedArticles(slugs, target) {
  const list = element("ul", undefined, "entry-list");
  for (const slug of slugs) {
    const entry = entries.find(item => item.slug === slug);
    if (!entry) continue;
    const item = element("li");
    item.append(link(localized(entry.title), route(entry)));
    list.append(item);
  }
  target.append(list);
}
function showPage(key) {
  const page = sitePages[key];
  document.title = localized(page.title) + " | OBOLON ARCHIVE";
  if (key === "home") {
    main.append(element("p", localized(page.body)));
    return;
  }
  main.append(element("h1", localized(page.title)));
  if (localized(page.body)) main.append(element("p", localized(page.body)));
  if (page.factions) {
    for (const faction of page.factions) {
      const heading = element("h2");
      if (faction.page) heading.append(link(localized(faction.title), "#" + faction.page));
      else heading.textContent = localized(faction.title);
      main.append(heading);
      relatedArticles(faction.articles, main);
    }
  }
  if (page.articles) {
    main.append(element("h2", t("related")));
    relatedArticles(page.articles, main);
  }
}
function render() {
  main.replaceChildren();
  const hash = location.hash || "#home";
  const entry = entries.find(item => route(item) === hash);
  const key = hash.slice(1);
  if (entry) showArticle(entry);
  else if (hash === "#archive") showIndex();
  else if (Object.prototype.hasOwnProperty.call(sitePages, key)) showPage(key);
  else {
    document.title = t("notFound") + " | OBOLON ARCHIVE";
    main.append(element("h1", t("notFound")), link("← " + t("archive"), "#archive"));
  }
  for (const anchor of document.querySelectorAll("nav a")) {
    if (anchor.getAttribute("href") === hash) anchor.setAttribute("aria-current", "page");
    else anchor.removeAttribute("aria-current");
  }
}
function setLanguage(language) {
  if (language !== "en" && language !== "uk") return;
  currentLanguage = language;
  try { localStorage.setItem("obolon-language", language); } catch (error) { /* Optional persistence. */ }
  updateInterface();
  render();
}
for (const button of document.querySelectorAll("[data-language]")) {
  button.addEventListener("click", () => setLanguage(button.dataset.language));
}
updateInterface();
render();
window.obolonArchiveReady = true;
window.addEventListener("hashchange", () => {
  render();
  main.focus({preventScroll: true});
  window.scrollTo(0, 0);
});
