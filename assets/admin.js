import { FLAVORS, PLANS, SOUR_LEVELS, currentUser, deleteUser, isAdminEmail, listUsers } from "./store.js";
import { formatDate, toast } from "./ui.js";

const $ = (id) => document.getElementById(id);
let users = [];

function matches(user, query) {
  if (!query) return true;
  return [user.email, user.name, user.zip].some((v) => v.toLowerCase().includes(query));
}

function cell(text) {
  const td = document.createElement("td");
  td.textContent = text;
  return td;
}

function render() {
  const query = $("search").value.trim().toLowerCase();
  const shown = users.filter((u) => matches(u, query));
  $("s-total").textContent = users.length;
  $("s-sub").textContent = users.filter((u) => u.plan === "subscription").length;
  $("s-single").textContent = users.filter((u) => u.plan === "single").length;
  $("s-optin").textContent = users.filter((u) => u.marketingOptIn).length;
  $("empty").hidden = shown.length > 0;
  $("rows").replaceChildren(
    ...shown.map((u) => {
      const tr = document.createElement("tr");
      const plan = document.createElement("td");
      const pill = document.createElement("span");
      pill.className = `pill ${u.plan === "subscription" ? "sub" : u.plan === "single" ? "single" : ""}`;
      pill.textContent = PLANS[u.plan];
      plan.append(pill);
      const actions = document.createElement("td");
      const del = document.createElement("button");
      del.className = "btn btn-danger btn-sm";
      del.textContent = "Delete";
      del.addEventListener("click", () => remove(u.email));
      actions.append(del);
      tr.append(
        cell(u.email), cell(u.name || "—"), cell(u.zip || "—"), plan,
        cell(SOUR_LEVELS[u.sourLevel] ?? "—"),
        cell(u.flavors.map((f) => FLAVORS[f]).join(", ") || "—"),
        cell(u.marketingOptIn ? "Yes" : "No"),
        cell(formatDate(u.createdAt)),
        actions,
      );
      return tr;
    }),
  );
}

async function remove(email) {
  if (!confirm(`Delete ${email}? This can't be undone.`)) return;
  await deleteUser(email);
  users = await listUsers();
  render();
  toast("Deleted");
}

function csvField(value) {
  const s = String(value);
  return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
}

$("export").addEventListener("click", () => {
  const header = ["email", "name", "zip", "plan", "sour_level", "flavors", "marketing_opt_in", "created_at", "updated_at"];
  const lines = users.map((u) => [
    u.email, u.name, u.zip, u.plan, u.sourLevel, u.flavors.join(";"), u.marketingOptIn, u.createdAt, u.updatedAt,
  ].map(csvField).join(","));
  const blob = new Blob([[header.join(","), ...lines].join("\n") + "\n"], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `herfect-waitlist-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
});

$("search").addEventListener("input", render);

const me = await currentUser();
const admin = Boolean(me && isAdminEmail(me.email));
$("denied").hidden = admin;
$("admin").hidden = !admin;
if (admin) {
  users = await listUsers();
  render();
}
