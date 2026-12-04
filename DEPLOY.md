# Deploying zrutam.com to Hostinger

The site is a fully static export (Next.js `output: "export"`). No Node.js needed on the server — you upload plain HTML/CSS/JS files.

## 0. Automatic deploys on push to `main`

One `git push` to `main` deploys to both hosts:

- **Vercel** (`zrutam-website.vercel.app`) — through Vercel's GitHub integration. Nothing to set up.
- **Hostinger** (`www.zrutam.com`) — through the GitHub Action in `.github/workflows/deploy-hostinger.yml`. It runs `npm ci && npm run build` and uploads `out/` over FTPS, sending only the files that changed since the last deploy.

One-time setup for the Hostinger action:

1. hPanel → **Files → FTP Accounts**: note the FTP host and username, and set or reset the password if you don't have it. Note which folder the account opens in.
2. GitHub repo → **Settings → Secrets and variables → Actions → Secrets** → add `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD`.
3. Only if the site's folder is **not** `public_html/` under the FTP account's root: on the **Variables** tab, add `FTP_SERVER_DIR` (e.g. `domains/zrutam.com/public_html/`, ending with `/`).
4. GitHub repo → **Actions → Deploy to Hostinger → Run workflow** to deploy without a new push, and check the run turns green.

Until the three secrets exist, the action skips the deploy instead of failing. If the upload step can't connect, the host may not accept FTPS: change `protocol: ftps` to `protocol: ftp` in the workflow.

The manual steps below still work as a fallback.

## 1. Activate the forms — ✅ DONE (2026-07-15)

Both the **contact form** and the **Risk Calculator email gate** post to Web3Forms. The live access key is already wired into `WEB3FORMS_ACCESS_KEY` in `src/lib/constants.ts` (commit 181adf9). Submissions arrive at the inbox the Web3Forms form was registered with — confirm in the Web3Forms dashboard that delivery points at **ceo@zrutam.com**.

To rotate the key later: replace that one constant and rebuild.

The POSH pages use the same key for CEO notifications: "POSH preview unlocked by …" (screen tour on /solutions/posh/) and "POSH Pulse Check completed by …" (/solutions/posh/pulse-check/). Visitors are not emailed — the Pulse Check report is shown on the page only.

## 2. Build

```
npm run build
```

The complete static site is written to `out/`.

## 3. Upload to Hostinger

1. Zip the **contents** of `out/` (select everything *inside* the folder — `index.html`, `_next/`, etc. — not the `out` folder itself).
2. Hostinger hPanel → **File Manager** → `public_html` → upload the zip → **Extract** it there.
   (FTP works too — copy the contents of `out/` into `public_html`.)
3. `index.html` must end up directly in `public_html`, not in `public_html/out`.

Re-deploying: repeat steps 2–3. Overwrite existing files.

## 4. 404 handling

Handled by the `.htaccess` that ships in every build (`ErrorDocument 404 /404.html` — lives in `public/`, copied to `out/` automatically). Every real route is a folder with its own `index.html` (the build uses `trailingSlash: true`). Verified live 2026-07-17: Hostinger does NOT serve `404.html` automatically without this file.

## 5. Post-deploy verification

- [ ] https://www.zrutam.com/ loads with the Fraunces display font (headings are serif, not fallback Georgia flash that stays)
- [ ] One solution page renders, e.g. /solutions/leadership-development/
- [ ] /360-calculator/ — enter headcount 1000, salary 50000, pyramid 20/80/100, hit "Reveal Risk Exposure" → TVR shows **$4.38M**
- [ ] /contact/ — submit the form and confirm a REAL email arrives at ceo@zrutam.com (only works after step 1)
- [ ] /solutions/posh/pulse-check/ — finish the quiz with your own work email: the full report shows on the page, and ceo@zrutam.com gets "POSH Pulse Check completed by …"
- [ ] /doer-to-leader/ — the standalone "Doer to Leader" page opens from the nav bar (link after Contact), and the simulation video plays with its poster image
- [ ] https://www.zrutam.com/sitemap.xml resolves
- [ ] A made-up URL like /nope/ shows the branded 404 page

## Notes

- Standalone pages (`/doer-to-leader/`, `/ai-cost/`) are plain HTML in `public/<name>/` and are copied unchanged into `out/<name>/` with their images and videos. Hostinger serves the folder's `index.html` on its own; `next dev` needs the dev-only rewrite in `next.config.mjs` to do the same locally.
- `robots.txt` and `sitemap.xml` ship automatically from `public/` — they are already in `out/` after every build.
- Fonts are self-hosted in `_next/static/media/` — no Google Fonts requests at runtime.
