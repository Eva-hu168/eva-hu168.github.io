import { currentUser } from "./store.js";

const user = await currentUser();
if (user) {
  for (const link of document.querySelectorAll("[data-account-link]")) link.textContent = "Your account";
}
