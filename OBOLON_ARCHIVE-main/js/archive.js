"use strict";
const main = document.querySelector("#content");
const navigation = document.querySelector("#navigation");
const entries = archiveGroups.flatMap(group =>
  group.entries.map(entry => ({ ...entry, type: group.type }))
);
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
  for (const group of archiveGroups) {
    const section = element("section");
    section.append(element("h2", group.label));
    for (const entry of group.entries) {
      section.append(link(designation(entry) + " — " + entry.title, route({...entry, type: group.type})));
    }
    navigation.append(section);
  }
}
function showIndex() {
  document.title = "OBOLON ARCHIVE";
  main.append(element("p", "Archive index / " + entries.length + " entries", "meta"));
  main.append(element("h1", "Archive index"));
  main.append(element("p", "Select a record to access its documentation.", "intro"));
  for (const group of archiveGroups) {
    main.append(element("h2", group.label + " (" + group.entries.length + ")"));
    const list = element("ul", undefined, "entry-list");
    for (const entry of group.entries) {
      const item = element("li");
      const anchor = link("", route({...entry, type: group.type}));
      anchor.append(element("span", designation(entry), "entry-id"), element("span", entry.title));
      item.append(anchor);
      list.append(item);
    }
    main.append(list);
  }
}
function showArticle(entry) {
  document.title = entry.title + " | OBOLON ARCHIVE";
  main.append(link("← Archive index", "#archive"));
  const article = element("article", undefined, "article");
  article.append(
    element("p", entry.type.toUpperCase() + "-" + designation(entry) + " / WIP", "meta"),
    element("h1", entry.title),
    element("p", entry.body)
  );
  main.append(article);
}
function render() {
  main.replaceChildren();
  const hash = location.hash || "#archive";
  const entry = entries.find(item => route(item) === hash);
  if (entry) showArticle(entry);
  else if (hash === "#archive") showIndex();
  else {
    document.title = "Record not found | OBOLON ARCHIVE";
    main.append(element("h1", "Record not found"), link("← Archive index", "#archive"));
  }
  for (const anchor of document.querySelectorAll("nav a")) {
    if (anchor.getAttribute("href") === hash) anchor.setAttribute("aria-current", "page");
    else anchor.removeAttribute("aria-current");
  }
}
buildNavigation();
render();
window.addEventListener("hashchange", () => {
  render();
  main.focus({preventScroll: true});
  window.scrollTo(0, 0);
});
