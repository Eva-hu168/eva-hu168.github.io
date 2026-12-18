import {
  FLAVORS, PLANS, SOUR_LEVELS,
  currentUser, deleteAccount, isAdminEmail, saveProfile, signIn, signOut,
} from "./store.js";
import { formatDate, renderChoices, toast } from "./ui.js";
import { wireShare } from "./share.js";

wireShare();

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);

async function render() {
  const user = await currentUser();
  $("signed-out").hidden = Boolean(user);
  $("signed-in").hidden = !user;
  $("admin-link").hidden = !(user && isAdminEmail(user.email));
  if (user) showProfile(user);
  else showSignIn();
}

function showSignIn() {
  $("signin-email").value = params.get("email") ?? "";
  const plan = params.get("plan");
  renderChoices($("signin-plans"), "plan", PLANS, "radio", plan in PLANS ? plan : "subscription");
}

function showProfile(user) {
  $("welcome").textContent = user.name ? `Hi ${user.name}, you're on the waitlist.` : "You're on the waitlist.";
  $("p-email").value = user.email;
  $("p-name").value = user.name;
  $("p-zip").value = user.zip;
  $("p-optin").checked = user.marketingOptIn;
  renderChoices($("p-plans"), "plan", PLANS, "radio", user.plan);
  renderChoices($("p-sour"), "sourLevel", SOUR_LEVELS, "radio", user.sourLevel);
  renderChoices($("p-flavors"), "flavors", FLAVORS, "checkbox", user.flavors);
  $("status-plan").textContent = PLANS[user.plan];
  $("status-plan").className = `pill ${user.plan === "subscription" ? "sub" : user.plan === "single" ? "single" : ""}`;
  $("status-since").textContent = `Joined ${formatDate(user.createdAt)}`;
}

$("signin-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(event.target);
  $("signin-error").textContent = "";
  try {
    await signIn(form.get("email"), form.get("plan"));
    history.replaceState(null, "", location.pathname);
    await render();
    toast("You're on the waitlist");
  } catch (err) {
    $("signin-error").textContent = err.message;
  }
});

$("profile-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(event.target);
  $("profile-error").textContent = "";
  try {
    const user = await saveProfile({
      name: form.get("name"),
      zip: form.get("zip"),
      plan: form.get("plan"),
      sourLevel: form.get("sourLevel"),
      flavors: form.getAll("flavors"),
      marketingOptIn: form.get("marketingOptIn") === "on",
    });
    showProfile(user);
    toast("Saved");
  } catch (err) {
    $("profile-error").textContent = err.message;
  }
});

$("signout").addEventListener("click", async () => {
  await signOut();
  await render();
});

$("delete-account").addEventListener("click", async () => {
  if (!confirm("Delete your account and leave the waitlist? This can't be undone.")) return;
  await deleteAccount();
  await render();
  toast("Your account was deleted");
});

await render();
