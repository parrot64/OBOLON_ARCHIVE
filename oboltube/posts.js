"use strict";
// Add future image and video posts here. IDs must be unique and stable.
// Text can be a string, { en, uk }, or null for Unknown.
// Optional thumbnail: a still image for a video preview.
const tubePosts = [
  {
    id: "0001",
    type: "video",
    src: "../assets/videos/PO178_ACTIVATION.mp4",
    title: null,
    uploader: null,
    date: null,
    views: null,
    description: null
  },
  {
    id: "0002",
    type: "image",
    src: "../assets/photos/MICSEANIOS/F%2BS_NOT_A_SHIP.png",
    title: { en: "F + S (NOT A SHIP)", uk: "F + S (НЕ ШИП)" },
    uploader: null,
    date: null,
    views: null,
    description: {
      en: "My little fanfic idea: what if Forest and Sweshe Myaso were friends before everything happened? Not a ship!",
      uk: "Моя маленька ідея для фанфіку: а що, як Форест і Свіже м’ясо дружили до всіх тих подій? Це не шип!"
    },
    alt: {
      en: "Fan drawing of Forest and Sweshe Myaso standing beside each other",
      uk: "Фан-арт із Форестом і Свіжим м’ясом, які стоять поруч"
    }
  }
];
