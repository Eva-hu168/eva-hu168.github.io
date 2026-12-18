import { currentUser } from "./store.js";
import { refreshShare, wireShare } from "./share.js";

const SOUR = {
  mild: { face: "😗", title: "Mild Pucker", line: "A little tang, every single day." },
  medium: { face: "😖", title: "Certified Pucker", line: "Sour enough to make a face. Sweet enough to come back." },
  extra: { face: "🤪", title: "Extra Sour Menace", line: "If it doesn't make me squint, I don't want it." },
};

wireShare();

const card = document.getElementById("sour-card");
const scaleShare = card.nextElementSibling;
for (const input of document.querySelectorAll('input[name="sour-scale"]')) {
  input.addEventListener("change", () => {
    const level = SOUR[input.value];
    card.querySelector("[data-sour-face]").textContent = level.face;
    card.querySelector("[data-sour-title]").textContent = level.title;
    card.querySelector("[data-sour-line]").textContent = level.line;
    const article = /^[AEIOU]/.test(level.title) ? "an" : "a";
    scaleShare.dataset.shareText =
      `I'm ${article} ${level.title} ${level.face} Herfect Fiber Sour Gummies are coming in 2027. Get on the waitlist with me:`;
    refreshShare(scaleShare);
  });
}

const user = await currentUser();
if (user) {
  for (const link of document.querySelectorAll("[data-account-link]")) link.textContent = "Your account";
}
