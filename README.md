# eva-hu168.github.io

The Herfect Fiber Sour Gummies product site, served by GitHub Pages from `main`.

| Page | What it does |
|---|---|
| `index.html` | Product page: what the gummies are, pricing, FAQ, waitlist sign-up |
| `account.html` | Sign in with an email, edit your details and buying preference, delete your account |
| `admin.html` | Waitlist table for admins: search, counts, CSV export, delete |

Fonts (Bricolage Grotesque, DM Sans, Caveat) are self-hosted in `assets/fonts/` under the SIL Open Font License 1.1;
each license sits next to its font. `assets/og.png` (1200×630) is the link preview image for social shares.
Share buttons live in `assets/share.js` and need no third-party scripts.

## Preview mode

`assets/store.js` keeps accounts in the browser's `localStorage` and sets `PREVIEW = true`, which shows a banner on
the account and admin pages. Nothing leaves the visitor's browser, and the admin page lists only accounts created in
that same browser.

## Connecting Supabase

1. Create a Supabase project for the website, enable the Email provider under Authentication, and add
   `https://eva-hu168.github.io/account.html` to the redirect URLs.
2. Run `supabase/schema.sql` in the SQL Editor. It creates `profiles` (one row per user, created by a trigger),
   `admins`, row-level security (users see and edit only their own row; admins see all), and `delete_account`.
3. Replace the bodies in `assets/store.js` with Supabase calls that keep the same function signatures:
   `signIn` sends a magic link with `signInWithOtp({ email, options: { data: { plan }, emailRedirectTo } })`,
   `currentUser` reads the session and the user's `profiles` row, `saveProfile` updates it, `listUsers` selects all
   rows (allowed for admins by the policy), and `deleteAccount` / `deleteUser` call the `delete_account` RPC.
   Then set `PREVIEW = false` and change the sign-in copy to "check your email".

The project URL and anon key go in `store.js`; they are public by design. Never put the service role key in this
repository.
