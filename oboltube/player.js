"use strict";
// Share the archive's saved language without reloading or resetting the video.
const tubeText = {
  en: { language: "Language", back: "← Obolon Archive", videos: "Videos", unknown: "Unknown", uploader: "Uploader", date: "Upload date", views: "Views", description: "Description", footer: "obolTUBE · A fictional video-sharing platform.", videoLabel: "Video, unknown title" },
  uk: { language: "Мова", back: "← Архів Оболоні", videos: "Відео", unknown: "Невідомо", uploader: "Автор", date: "Дата завантаження", views: "Перегляди", description: "Опис", footer: "obolTUBE · Вигадана платформа для обміну відео.", videoLabel: "Відео, назва невідома" }
};
let currentLanguage = "en";
try {
  if (localStorage.getItem("obolon-language") === "uk") currentLanguage = "uk";
} catch (error) { /* Language switching still works without storage. */ }
function setLanguage(language) {
  if (!Object.hasOwn(tubeText, language)) return;
  currentLanguage = language;
  document.documentElement.lang = language;
  for (const node of document.querySelectorAll("[data-text]")) node.textContent = tubeText[language][node.dataset.text];
  for (const button of document.querySelectorAll("[data-language]")) button.setAttribute("aria-pressed", String(button.dataset.language === language));
  document.querySelector("#video").setAttribute("aria-label", tubeText[language].videoLabel);
  try { localStorage.setItem("obolon-language", language); } catch (error) { /* Optional persistence. */ }
}
for (const button of document.querySelectorAll("[data-language]")) button.addEventListener("click", () => setLanguage(button.dataset.language));
setLanguage(currentLanguage);
