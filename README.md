# Gram Panchayat Website (Reusable Template)

A production-ready, reusable, mobile-first bilingual (Marathi default, English toggle) website and admin dashboard for Gram Panchayats in Maharashtra, India.

> Deploying for a new village or migrating **Walani**? See **[DEPLOY_NEW_VILLAGE.md](DEPLOY_NEW_VILLAGE.md)** for the full setup checklist and migration env vars.

- **Public website:** Government-portal layout with carousel, pausable latest updates strip, office bearers, village summary & figures, tabbed notices (`सूचना / निविदा / भरती`), helplines & important links, photo gallery with lightbox, schemes, citizen services, and contact form.
- **Admin dashboard (`/admin`):** Lazy-loaded (never downloaded by public visitors) and unlinked from the public website. Allows non-technical staff to manage all content without touching code.

---

## Tech Stack

- **Frontend (`/client`):** React (Vite), React Router, Tailwind CSS, Noto Sans Devanagari, DOMPurify, Lucide React
- **Backend (`/server`):** Node.js (ESM, >= 20), Express, Mongoose, Zod, Multer 2.x, `file-type`, `sanitize-html`, Helmet, `express-rate-limit`
- **Database:** MongoDB / MongoDB Atlas
- **File Storage:** Cloudinary (images ≤ 5 MB, PDFs ≤ 10 MB)
- **Authentication:** JWT in `httpOnly` cookie + bcrypt password hashing + `tokenVersion` revocation + double-submit CSRF protection

---

## Folder Structure

```text
panchayat_website/
├── client/          # React + Vite + Tailwind frontend (deploy to Vercel)
│   ├── vercel.ts    # /api proxy rewrite (from API_ORIGIN), SPA fallback & headers
│   └── .env.example
├── server/          # Node.js + Express + Mongoose API (deploy to Render)
│   ├── scripts/     # createAdmin.js, disableAdmin.js, cliHelper.js
│   └── .env.example
├── DEPLOY_NEW_VILLAGE.md
└── README.md
```

---

## Local Development Setup

### Prerequisites
- Node.js **20+** and npm
- MongoDB (local instance or MongoDB Atlas free cluster)
- Cloudinary account (free tier works; required for uploading images/PDFs)

### 1. Install dependencies
```bash
npm --prefix server install
npm --prefix client install
```

### 2. Configure environment variables
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Edit **`server/.env`**:
- `MONGODB_URI` — Your MongoDB connection string (e.g., `mongodb://127.0.0.1:27017/gp_walani` or Atlas SRV URI).
- `JWT_SECRET` — A strong random string of **at least 32 characters**. You can generate one with:
  ```bash
  node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
  ```
- `COOKIE_SECURE` — Keep `false` for local HTTP development (`http://localhost`).
- `CLIENT_ORIGIN` — `http://localhost:5173`.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER` — From your Cloudinary dashboard.
- `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` — Credentials for creating the first admin account (minimum 8-character password).

Edit **`client/.env`**:
- `VITE_API_BASE_URL` — `http://localhost:5000` (no trailing slash).

### 3. Seed the database (first admin + placeholder content)
```bash
npm --prefix server run seed
```
This script is **idempotent** — running it again will not overwrite existing admin accounts or edited site content. It seeds clearly marked placeholders (e.g., `[संख्या]`, `[फोन क्रमांक]`) with **no invented village data** and **no State Emblem of India**.

### Creating or Disabling Additional Admin Accounts
Use the CLI scripts from inside `/server` (or with `--prefix server`):
```bash
# Create a new admin with a random temporary password (forced change on first login)
cd server && npm run create-admin -- --email=name@example.com --name="Full Name" --role=admin

# Disable an admin account and revoke all active sessions immediately
cd server && npm run disable-admin -- --email=name@example.com
```
The temporary password is printed **once** to the console — share it securely. On first login, the admin must set a new password (minimum 10 characters) before accessing the dashboard.

### 4. Start the development servers
In two separate terminals:
```bash
npm --prefix server run dev
```
```bash
npm --prefix client run dev
```
- Public website: `http://localhost:5173`
- Admin dashboard: `http://localhost:5173/admin`
- API health check: `http://localhost:5000/api/health`

---

## Production Deployment

### Step 1: MongoDB Atlas
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a dedicated database user with a strong password and `readWrite` permissions on the `gp_walani` database.
3. Under **Network Access**, allow access from Render (you can allow `0.0.0.0/0` for Render's dynamic IPs, relying on strong credentials).
4. Copy the connection string (`mongodb+srv://...`) and include `/gp_walani` before the `?retryWrites=...` query string.

### Step 2: Cloudinary
1. Create an account on [Cloudinary](https://cloudinary.com/).
2. Copy `Cloud Name`, `API Key`, and `API Secret` from the dashboard.
3. Optional: Under **Settings → Security**, verify raw/PDF delivery is allowed if you plan to preview PDFs directly in the browser. (This app uploads PDFs as `resource_type: "raw"` with a `.pdf` suffix.)

### Step 3: Deploy `/server` to Render
1. Push this repository to GitHub (confirm `.env` files are **not** committed — they are listed in `.gitignore`).
2. Create a new **Web Service** on [Render](https://render.com/) connected to your repository:
   - **Root Directory:** `server`
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. Add the following **Environment Variables** in Render:
   | Key | Value |
   |---|---|
   | `NODE_ENV` | `production` |
   | `CLIENT_ORIGIN` | `https://your-site.vercel.app` (no trailing slash; comma-separate multiple origins if using a custom domain) |
   | `MONGODB_URI` | Your Atlas `mongodb+srv://...` URI |
   | `JWT_SECRET` | Strong random 32+ character secret |
   | `JWT_EXPIRES_IN` | `8h` |
   | `COOKIE_SECURE` | `true` |
   | `CLOUDINARY_CLOUD_NAME` | Your Cloudinary cloud name |
   | `CLOUDINARY_API_KEY` | Your Cloudinary API key |
   | `CLOUDINARY_API_SECRET` | Your Cloudinary API secret |
   | `CLOUDINARY_FOLDER` | `gp-walani` |
   | `SEED_ADMIN_NAME` | Initial admin name |
   | `SEED_ADMIN_EMAIL` | Initial admin email |
   | `SEED_ADMIN_PASSWORD` | Strong initial password (remove from env after seeding if preferred) |
4. Deploy and verify `https://your-api.onrender.com/api/health` returns `{ "status": "ok", ... }`.
5. Run the seed script **once** against Atlas (either from Render Shell or locally with `MONGODB_URI` set temporarily in your shell):
   ```bash
   npm run seed
   ```
   > **Note on indexes:** In production, `autoIndex` is disabled for performance. Because `seed.js` connects using default Mongoose behavior on local/script runs, verify unique indexes (especially `admins.email` and `site_content.key`) exist in Atlas after seeding.

### Step 4: Deploy `/client` to Vercel
1. Import the same GitHub repository into [Vercel](https://vercel.com/).
2. Configure the project:
   - **Root Directory:** `client`
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add the Environment Variable:
   - `VITE_API_BASE_URL` = `https://your-api.onrender.com` (no trailing slash)
4. Deploy. The included [client/vercel.json](client/vercel.json) handles React Router SPA fallbacks and production security headers.

### Cross-Origin Cookie Note
Because Vercel and Render use separate domains in production, cookies are configured with `httpOnly: true`, `secure: true`, and `sameSite: "none"`. Always serve both sites over **HTTPS** and ensure `CLIENT_ORIGIN` on Render matches the exact Vercel URL (including `https://`, without a trailing slash).

---

## Security Highlights
- No public sign-up; admin accounts are seeded via environment variables.
- Passwords hashed with `bcrypt` (12 salt rounds); changing a password increments `tokenVersion` and revokes older sessions immediately.
- CSRF protection via double-submit `httpOnly` cookie + `X-CSRF-Token` header on every mutating request.
- Rate limiting on login (8 failed attempts / 15 min) and contact form (5 submissions / hour).
- Strict Zod input validation, server-side HTML sanitization (`sanitize-html`), client-side safe rendering (`DOMPurify`), URL scheme validation, and regex escaping.
- File upload checks validate extension, MIME type, **and file magic bytes** (`file-type`): JPG/PNG/WebP ≤ 5 MB, PDF ≤ 10 MB.
- Public GET endpoints return only published/active content and omit `phone` whenever `showPhone` is `false`.
- Replaceable logo slot — **no State Emblem of India** is bundled.

---

## प्रशासन मार्गदर्शक (Admin Guide in Marathi)

ग्रामपंचायत वलनीच्या वेबसाईटवरील माहिती बदलण्यासाठी कोडिंगची आवश्यकता नाही. खालील सोप्या पायऱ्या फॉलो करा:

### १. लॉगिन करणे व पासवर्ड बदलणे
1. ब्राऊझरमध्ये `https://तुमची-वेबसाईट/admin` हा पत्ता उघडा. (ही लिंक सार्वजनिक वेबसाईटवर दिसत नाही.)
2. तुमचा ईमेल व पासवर्ड टाकून **लॉगिन करा** या बटणावर क्लिक करा.
3. वरच्या उजव्या कोपऱ्यातून तुम्ही भाषा **मराठी / English** बदलू शकता.
4. सुरक्षेसाठी पहिल्या लॉगिननंतर डाव्या मेनूतील **पासवर्ड बदला** मधून नवीन मजबूत पासवर्ड सेट करा. (कमीत कमी ८ अक्षरे/अंक.)

### २. सूचना, निविदा व भरती (Notices)
1. डाव्या मेनूतील **सूचना व्यवस्थापन → नवीन सूचना जोडा** निवडा.
2. **शीर्षक** आणि **मजकूर** मराठीत भरणे आवश्यक आहे. इंग्रजी रकाने ऐच्छिक आहेत (रिकामे सोडल्यास वेबसाईटवर मराठी मजकूरच दिसेल).
3. **प्रकार** निवडा: सूचना, निविदा किंवा भरती.
4. **प्रसिद्धी दिनांक** निवडा. **मुदत समाप्ती दिनांक** दिल्यास, त्या तारखेनंतर सूचना आपोआप **संग्रहित (Archived)** मध्ये जाईल.
5. हवी असल्यास **PDF फाईल** जोडा (कमाल १० MB).
6. महत्त्वाची सूचना सर्वात वर दाखवण्यासाठी **सर्वात वर पिन करा** यावर टिक करा.
7. तात्पुरती लपवायची असल्यास **मसुदा (Draft)** निवडा; सार्वजनिक करण्यासाठी **प्रकाशित (Published)** ठेवून **जतन करा** दाबा.

### ३. मुख्य छायाचित्र स्लाईड्स (Carousel)
1. **मुख्य छायाचित्र स्लाईड्स** उघडून एकावेळी एक किंवा अधिक छायाचित्रे अपलोड करा (JPG, PNG किंवा WebP; प्रत्येकी कमाल ५ MB).
2. क्रम बदलण्यासाठी स्लाईड माऊसने **ड्रॅग करा** किंवा **वर हलवा / खाली हलवा** बटणे वापरा.
3. प्रत्येक स्लाईडसाठी थोडक्यात **वर्णन (Alt Text)**, ऐच्छिक **शीर्षक (Caption)** आणि हवी असल्यास **लिंक** भरून **स्लाईड जतन करा** दाबा.
4. तात्पुरती लपवण्यासाठी दृश्यमानतेचे बटण दाबा. हटवण्यापूर्वी खात्रीचा संदेश विचारला जाईल; हटवलेली फाईल Cloudinary वरूनही काढली जाते.

### ४. छायाचित्र दालन (Gallery)
1. **छायाचित्र दालन → New Album** मधून नवीन अल्बम तयार करा (उदा. ग्रामसभा, वृक्षारोपण).
2. अल्बमवर क्लिक करून **Manage photos** मधून छायाचित्रे अपलोड करा व हवी असल्यास कॅप्शन जोडा.

### ५. पदाधिकारी व कर्मचारी (Office Bearers)
1. **पदाधिकारी व कर्मचारी** मधून सरपंच, उपसरपंच, ग्रामसेवक, सदस्य व कर्मचाऱ्यांचे नाव, पद, प्रभाग आणि फोटो जोडा.
2. मोबाईल क्रमांक सार्वजनिकपणे दाखवायचा असल्यासच **Show phone number publicly** यावर टिक करा.
3. वर/खाली बटणांनी क्रम बदला.

### ६. वेबसाईट माहिती (Site Content)
**वेबसाईट माहिती** मध्ये ५ टॅब आहेत:
- **About & Figures:** ग्रामपंचायतीचा **लोगो**, गावाचे नाव, संक्षिप्त व सविस्तर माहिती, आणि लोकसंख्या/प्रभाग/कुटुंब संख्या अद्ययावत करा.
- **Schemes:** शासकीय योजना जोडा किंवा बदला.
- **Services:** दाखले व सेवा, आवश्यक कागदपत्रांची यादी, अर्ज पद्धत व फॉर्म PDF जोडा.
- **Helplines & Links:** हेल्पलाईन क्रमांक आणि महत्त्वाच्या शासकीय लिंक बदला.
- **Contact & Map:** कार्यालयाचा पत्ता, फोन, ईमेल, कार्यालयीन वेळ आणि Google Maps embed लिंक (नेहमी `https://` ने सुरू होणारी) भरा.

### ७. नागरिकांचे संदेश (Messages)
- संपर्क फॉर्मवरून आलेले सर्व संदेश **संदेश** विभागात दिसतात.
- संदेश वाचल्यानंतर **Mark read** दाबा; अनावश्यक संदेश **हटवा** बटणाने काढा.

### महत्त्वाच्या सुरक्षा सूचना
- काम पूर्ण झाल्यावर नेहमी **लॉगआउट** करा.
- तुमचा पासवर्ड इतरांशी शेअर करू नका.
- केवळ खात्रीशीर व अधिकृत माहिती आणि स्पष्ट JPG/PNG/WebP/PDF फाईल्सच अपलोड करा.
