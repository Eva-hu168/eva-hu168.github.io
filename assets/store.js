// Account data for the site.
//
// Until the Supabase backend is connected, accounts live in this browser's localStorage, so each visitor only ever
// sees their own data and the admin page lists only accounts created in the same browser. `PREVIEW` drives the
// banner that says so. Connecting Supabase means replacing the functions below with Supabase calls that keep the
// same signatures (see supabase/schema.sql and README.md).

export const PREVIEW = true;
export const ADMIN_EMAILS = ["yuhui.hu0123@gmail.com"];

export const PLANS = {
  subscription: "Monthly subscription ($29/month)",
  single: "Single box ($59)",
  undecided: "Not sure yet",
};
export const SOUR_LEVELS = { mild: "Mild", medium: "Medium", extra: "Extra sour" };
export const FLAVORS = { berry: "Berry", citrus: "Citrus", tropical: "Tropical", apple: "Green apple" };

const USERS_KEY = "herfect.users.v1";
const SESSION_KEY = "herfect.session.v1";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ZIP_RE = /^\d{5}$/;

function readUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) ?? {};
  } catch {
    return {};
  }
}

function writeUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function normalizeEmail(email) {
  return String(email ?? "").trim().toLowerCase();
}

export function validEmail(email) {
  return EMAIL_RE.test(normalizeEmail(email));
}

export function isAdminEmail(email) {
  return ADMIN_EMAILS.includes(normalizeEmail(email));
}

/** Signs in with an email, creating the account on first sign-in. Returns the profile. */
export async function signIn(email, plan) {
  const key = normalizeEmail(email);
  if (!validEmail(key)) throw new Error("Enter a valid email address.");
  const users = readUsers();
  const now = new Date().toISOString();
  if (!users[key]) {
    users[key] = {
      email: key,
      name: "",
      zip: "",
      plan: plan in PLANS ? plan : "undecided",
      sourLevel: "",
      flavors: [],
      marketingOptIn: true,
      createdAt: now,
      updatedAt: now,
    };
    writeUsers(users);
  }
  localStorage.setItem(SESSION_KEY, key);
  return users[key];
}

export async function signOut() {
  localStorage.removeItem(SESSION_KEY);
}

/** The signed-in profile, or null. */
export async function currentUser() {
  const key = localStorage.getItem(SESSION_KEY);
  if (!key) return null;
  const user = readUsers()[key];
  if (!user) {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
  return user;
}

/** Saves the signed-in user's editable fields. Returns the saved profile. */
export async function saveProfile(fields) {
  const user = await currentUser();
  if (!user) throw new Error("Your session has ended. Sign in again.");
  const zip = String(fields.zip ?? "").trim();
  if (zip && !ZIP_RE.test(zip)) throw new Error("ZIP code must be 5 digits.");
  const updated = {
    ...user,
    name: String(fields.name ?? "").trim().slice(0, 80),
    zip,
    plan: fields.plan in PLANS ? fields.plan : "undecided",
    sourLevel: fields.sourLevel in SOUR_LEVELS ? fields.sourLevel : "",
    flavors: (fields.flavors ?? []).filter((f) => f in FLAVORS),
    marketingOptIn: Boolean(fields.marketingOptIn),
    updatedAt: new Date().toISOString(),
  };
  const users = readUsers();
  users[user.email] = updated;
  writeUsers(users);
  return updated;
}

/** Deletes the signed-in user's account and signs out. */
export async function deleteAccount() {
  const user = await currentUser();
  if (!user) return;
  await deleteUser(user.email);
  await signOut();
}

/** All accounts, newest first. Admin only. */
export async function listUsers() {
  await requireAdmin();
  return Object.values(readUsers()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function deleteUser(email) {
  const key = normalizeEmail(email);
  const session = await currentUser();
  if (session?.email !== key) await requireAdmin();
  const users = readUsers();
  delete users[key];
  writeUsers(users);
}

async function requireAdmin() {
  const user = await currentUser();
  if (!user || !isAdminEmail(user.email)) throw new Error("Admins only.");
}
