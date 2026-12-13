# Setup & Installation Guide

Follow these steps to run **MaapSetu** locally or connect it to your own Supabase project.

---

## Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- **Supabase CLI** (optional, required only if setting up a fresh local or hosted Supabase backend)
- **Git**

---

## 1. Clone & Install Dependencies

```bash
git clone <your-repository-url>
cd MaapSetu
npm run install:frontend
```

*(Alternatively, `cd frontend && npm install`.)*

---

## 2. Configure Environment Variables

Copy `frontend/.env.example` to `frontend/.env.local`:

```bash
cp frontend/.env.example frontend/.env.local
```

Fill in the variables inside `frontend/.env.local`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
VITE_PUBLIC_APP_URL=http://localhost:3000
```

> **Note:** `VITE_PUBLIC_APP_URL` is used when generating QR verification links. Set it to `http://localhost:3000` for local testing or your deployed Vercel/domain URL in production.

---

## 3. Run the Frontend

From the repository root:

```bash
npm run dev
```

The Vite development server starts at **`http://localhost:3000`** (configured in `frontend/vite.config.js`).

To create a production build:

```bash
npm run build
npm run preview
```

---

## 4. Backend Setup (Supabase — Optional if Already Provisioned)

If you want to spin up a fresh Supabase backend instead of using a pre-configured project:

### A. Push Database Migrations
The schema, Row-Level Security (RLS) policies, storage buckets, LGD geographic master data, and seed dataset live in `supabase/migrations/`.

```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

*(Or run `supabase start` followed by `supabase db reset` for local Docker-based Supabase development.)*

### B. Set Edge Function Secrets & Deploy Functions
MaapSetu uses four Supabase Edge Functions under `supabase/functions/`:
- `assign-officer`
- `submit-verification`
- `generate-certificate`
- `verify-certificate`

Configure the certificate signing secret (`CERT_SIGNING_KEY`) and deploy all functions:

```bash
supabase secrets set CERT_SIGNING_KEY="your-strong-hmac-signing-secret"
supabase functions deploy assign-officer
supabase functions deploy submit-verification
supabase functions deploy generate-certificate
supabase functions deploy verify-certificate
```

### C. Provision Demo User Accounts
Run the demo user provisioning script to create the 25 demo auth accounts (Business Owner, LMD Admins, LMOs, and GATCs):

```bash
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key node scripts/provision_sih_demo_users.js
```

Use `--dry-run` first if you want to preview changes without modifying auth users.

---

## 5. Deployment (Frontend)

The `frontend/` directory includes `frontend/vercel.json` for SPA routing on Vercel:
1. Import the repository in Vercel and set the **Root Directory** to `frontend`.
2. Add `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, and `VITE_PUBLIC_APP_URL` in Vercel Environment Variables.
3. Deploy (`npm run build` outputs to `frontend/dist`).
