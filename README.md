# Satwik Mahapatra — Portfolio Site

A multi-page portfolio/blog for an IISc undergrad focused on oncology and stem cell biology:
About, Project Gallery, Blog, CV & Academic Achievements, Campus Life, and Contact — each its
own page, with an owner-only edit mode, a biology-themed custom cursor, working search on the
Projects/Blog pages, scroll animations, and a small backend for the contact form.

## Structure

```
index.html        About / landing page
projects.html      Project gallery (search + tag filter)
project.html        Single-project page — driven by ?id=, works for every project automatically
blog.html          Blog list (search + tag filter)
post.html            Single-post page — driven by ?id=
cv.html            CV timeline + PDF download/upload
contact.html       Editable contact details + contact form
campus.html        Campus life photo gallery
css/               style.css (design system) + cursor.css (custom cursor)
js/                all page logic (vanilla JS, no build step)
data/              default JSON content bundled with the static site
server/            optional Node/Express backend (contact form storage + real admin auth)
```

## Running it locally

No build step. From this folder:

```bash
python -m http.server 8080
```

then open `http://localhost:8080`.

## Editing content (owner mode)

Click the pencil button in the bottom-right corner and log in.

- **Default password:** `changeme123` — change it immediately via "Change password" in the
  edit toolbar once you're logged in.
- Text marked with a dashed outline becomes directly editable; click "Save changes" in the
  toolbar to persist it.
- Projects/Blog: an "+ Add" card appears in the grid; each card also gets Edit/Delete buttons.
  New entries automatically get their own detail page at `project.html?id=...` /
  `post.html?id=...` — you never need to create a new HTML file.
- CV: add/remove timeline rows, or upload a new PDF (replaces the CV download link).
- Campus Life: upload new photos, edit captions inline.
- Contact: the info card itself is editable (email, phone, LinkedIn, GitHub, location, note).

### Important: static hosting vs. real security

GitHub Pages only serves static files — it cannot run server code or verify a password
securely. Without the backend below, the "owner login" is a **soft gate stored in the
browser** (a hashed password check), good enough to stop casual visitors from clicking Edit,
but not real authentication, and edits are saved to `localStorage`, so they only persist **in
the browser that made them** — not for every visitor. Use "Export data" in the edit toolbar to
download the updated JSON and commit it into `data/` so the change ships to everyone.

For real, server-verified login and edits that sync everywhere immediately, deploy `server/`
(see below) and set `API_BASE` in `js/config.js`.

## Deploying to GitHub Pages

1. Push this folder to a repo named `<your-username>.github.io` (or any repo, and enable
   Pages on it in Settings → Pages).
2. Replace the placeholder photo, PDF, and images in `assets/` and via the admin editor.
3. Update `data/contact.json` with your real phone/LinkedIn/GitHub, or edit it in the browser
   via owner mode.

## Deploying the backend (optional but recommended)

`server/` is a small Express API: `POST /api/contact` stores each contact-form submission to
`server/data/contacts.json`; `POST /api/auth/login` and the `/api/content/*` routes give you
real password-verified editing that's visible to every visitor immediately (not just your
browser).

1. `cd server && npm install`
2. Copy `.env.example` to `.env` and fill in `CORS_ORIGIN` (your GitHub Pages URL),
   `JWT_SECRET`, and optionally `ADMIN_PASSWORD_HASH`.
3. Deploy `server/` to any Node host (Render, Railway, Fly.io, a VPS...). Free tiers work fine
   for a personal site.
4. Set `API_BASE` in `js/config.js` to that backend's URL, then redeploy the static site.
5. Log in via the pencil icon — first login uses `changeme123` unless you set
   `ADMIN_PASSWORD_HASH`; change it right away.

Submitted contact messages live in `server/data/contacts.json` (gitignored) — read them with
`GET /api/contact` while logged in, or just open the file on the server.

## Notes

- Uploaded images/PDFs are stored as base64 inside the JSON (simplest option with no file
  server). Keep images reasonably sized — very large files will bloat `localStorage` and the
  JSON payloads.
- The custom cursor and page-transition/scroll animations automatically disable on touch
  devices.
