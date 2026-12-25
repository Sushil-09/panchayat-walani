# Deploying a New Village Site

This repository is a **single reusable codebase** deployed separately for each village (NOT multi-tenant). Every village gets its own:

- MongoDB database
- Cloudinary credentials / folder
- Brevo sender identity (or shared Brevo account with its own verified sender)
- Render Web Service (`root: server`)
- Vercel Project (`root: client`)
- Admin accounts and secrets

---

## Walani Migration (READ BEFORE PUSHING!)

Walani is already live. Because the server now **refuses to start in production** if required variables are missing or placeholders, and `client/vercel.ts` **fails the build** if `API_ORIGIN` is missing, set these environment variables **BEFORE** pushing these changes:

### 1. Vercel (`panchayat-walani` project)
| Variable | Value |
|---|---|
| `API_ORIGIN` | `https://gp-walani-api.onrender.com` *(exact Render origin, no trailing slash)* |
| `VITE_SITE_NAME_MR` | `ग्रामपंचायत वलनी` |
| `VITE_SITE_NAME_EN` | `Gram Panchayat Walani` |
| `VITE_SITE_URL` | `https://panchayat-walani.vercel.app` |
| `VITE_SITE_DESCRIPTION` | *(optional)* `ग्रामपंचायत वलनी (Gram Panchayat Walani) — अधिकृत संकेतस्थळ: सूचना, निविदा, भरती, योजना, नागरिक सेवा आणि संपर्क माहिती.` |

### 2. Render (`gp-walani-api` service)
Keep all existing values, and make sure these are set:
| Variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `CLIENT_URL` | `https://panchayat-walani.vercel.app` *(exact origin, no trailing slash; `CLIENT_ORIGIN` also still works)* |
| `JWT_ISSUER` | **`gp-walani-api`** *(keeps existing Walani admin sessions and tokens valid!)* |
| `CLOUDINARY_FOLDER` | **`gp-walani`** *(keeps new uploads inside Walani's existing folder!)* |
| `CLOUDINARY_CLOUD_NAME` | Existing Walani value |
| `CLOUDINARY_API_KEY` | Existing Walani value |
| `CLOUDINARY_API_SECRET` | Existing Walani value |
| `MAIL_API_KEY` | Real Brevo API key (`xkeysib-...`) |
| `MAIL_FROM_EMAIL` | Verified Brevo sender email |
| `MAIL_FROM_NAME` | *(optional)* `Gram Panchayat Walani` *(emails also prefer `SiteContent.villageName`)* |
| `MONGODB_URI` | Existing Walani Atlas URI |
| `JWT_SECRET` | Existing Walani JWT secret (32+ chars, non-placeholder) |
| `OTP_HMAC_SECRET` | *(optional)* Strong 32+ char secret (falls back to `JWT_SECRET`) |

> **No database changes are needed for Walani.** Existing `SiteContent`, notices, carousel slides, gallery photos, office bearers, schemes, services, messages, and admin accounts continue working as-is.

---

## Step-by-Step: Launching a New Village

### 1. MongoDB Atlas
1. Create a new database inside Atlas (either a new M0 cluster or a separate database name like `gp_<village_slug>` with its own dedicated DB user).
2. Under **Database Access**, create a user with `readWrite` access **only** to that village's database.
3. Under **Network Access**, allow connections from Render (e.g. `0.0.0.0/0`, protected by strong credentials).
4. Copy the connection string: `mongodb+srv://<user>:<password>@<cluster>/gp_<village_slug>?retryWrites=true&w=majority`.

### 2. Cloudinary
1. Create a Cloudinary account (recommended: one account per village) or dedicated API credentials.
2. Copy `Cloud Name`, `API Key`, and `API Secret`.
3. Choose a unique folder name: `CLOUDINARY_FOLDER=gp-<village_slug>`.

### 3. Brevo (Email OTP & Password Confirmations)
> Render free tier blocks outbound SMTP ports, so this app uses Brevo's **HTTP API** (`https://api.brevo.com/v3/smtp/email`), not SMTP.
1. Create/open your [Brevo](https://www.brevo.com/) account.
2. Under **Senders, Domains & Dedicated IPs → Senders**, add and verify the sender email (`MAIL_FROM_EMAIL`).
3. Under **SMTP & API → API Keys**, create a new API key (starts with `xkeysib-`). Do **not** use an SMTP key.

### 4. Render Web Service (`server`)
1. Create a new **Web Service** on Render connected to this same Git repository.
2. Configure:
   - **Root Directory:** `server`
   - **Runtime:** Node (>= 20)
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. Set **all** production environment variables in Render (see `server/.env.example`):
   - `NODE_ENV=production`
   - `CLIENT_URL=https://<village-vercel-domain>` (no trailing slash, no `*`)
   - `MONGODB_URI=<atlas-uri-for-this-village>`
   - `JWT_SECRET=<unique-48-byte-random-hex>`
   - `JWT_ISSUER=gp-<village_slug>-api`
   - `JWT_EXPIRES_IN=8h`
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER=gp-<village_slug>`
   - `MAIL_API_KEY=<brevo-api-key>`
   - `MAIL_FROM_EMAIL=<verified-sender-email>`
   - `MAIL_FROM_NAME=<optional-display-name>`
   - `OTP_HMAC_SECRET=<unique-random-hex>` *(optional but recommended)*
4. Generate strong secrets with:
   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```
5. Deploy and verify `https://<village-api>.onrender.com/api/health` returns `{ "status": "ok", "service": "gp-<village_slug>-api" }`.

### 5. Vercel Project (`client`)
1. Create a new **Project** on Vercel connected to this same Git repository.
2. Configure:
   - **Root Directory:** `client`
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add Environment Variables in Vercel (see `client/.env.example`):
   - `API_ORIGIN=https://<village-api>.onrender.com` *(required — build fails if missing; no trailing slash)*
   - `VITE_SITE_NAME_MR=ग्रामपंचायत <गावाचे नाव>`
   - `VITE_SITE_NAME_EN=Gram Panchayat <Village Name>`
   - `VITE_SITE_DESCRIPTION=<optional meta description>`
   - `VITE_SITE_URL=https://<village-vercel-domain>`
4. Deploy. `client/vercel.ts` generates the `/api/:path*` proxy rewrite to `API_ORIGIN`, the SPA fallback, and security headers.

### 6. Seed Database & Create First Admin
Keep a temporary local env file (gitignored, e.g. `server/.env.<village_slug>`) with `MONGODB_URI` and `SEED_*` values — **never commit it**:

```bash
cd server

# Seed placeholder SiteContent (and optionally first admin if SEED_ADMIN_* are set).
# Prints the target database name (never the password) and asks for "yes" confirmation.
npm run seed -- --env-file=.env.<village_slug>

# Or create admins individually with a random temporary password (forced change on first login):
npm run create-admin -- --env-file=.env.<village_slug> --email=admin@village.example --name="Full Name" --role=admin

# To disable an admin and immediately revoke all their active sessions:
npm run disable-admin -- --env-file=.env.<village_slug> --email=admin@village.example
```

Delete the temporary local `.env.<village_slug>` file when finished if it contains production credentials.

### 7. First Admin Login & Content Setup
1. Open `https://<village-vercel-domain>/admin`.
2. Sign in with the seeded or temporary password (temporary passwords force an immediate change to a new ≥ 10-character password).
3. Go to **Site Content**:
   - Update **Village Name** (Marathi & English), **Tagline**, **Logo**, **About**, **Key Figures**, **Helplines**, **Important Links**, **Contact Details**, and **Map Embed URL**.
   - Add **Schemes** and **Services**.
4. Add **Office Bearers**, **Carousel Slides**, **Gallery Albums/Photos**, and **Notices**.

---

## Final Test Checklist

Run these checks on every newly deployed village site:

- [ ] **Health check:** `GET https://<village-api>.onrender.com/api/health` returns `200 ok`.
- [ ] **Same-origin proxy:** Browser calls `https://<village-vercel-domain>/api/public/home` (NOT `onrender.com`).
- [ ] **Public site:** Marathi loads by default, English toggle works, browser tab title matches the new village, no Walani text appears anywhere.
- [ ] **Admin login:** Log in at `/admin`, refresh page (session persists), log out, confirm protected routes redirect back to `/admin/login`.
- [ ] **Forced password change:** (If using `create-admin`) verify temporary password redirects to forced change screen and blocks dashboard until changed.
- [ ] **Forgot password / OTP email:** Request OTP at `/admin/forgot-password`, confirm bilingual email arrives with the **new village's name**, verify 60s resend cooldown, complete reset, confirm old sessions stop working.
- [ ] **Image upload:** Upload a carousel slide & gallery photo (≤ 5 MB JPG/PNG/WebP), confirm it appears publicly and lives inside `<CLOUDINARY_FOLDER>/...`, then delete a test image and confirm it disappears from Cloudinary.
- [ ] **PDF upload:** Create a published notice with a PDF (≤ 10 MB), confirm download opens cleanly, then delete the test notice.
- [ ] **Contact form:** Submit a test message on `/contact`, confirm response mentions the new village name, verify it arrives unread under `/admin/messages`, mark read, and delete.
- [ ] **Security:** Confirm wrong CORS origins are rejected and `GET /api/csrf-token` returns `Cache-Control: no-store`.
