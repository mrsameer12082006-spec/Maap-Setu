# System Architecture

MaapSetu is a full-stack web application built with a **React + Vite + Tailwind CSS** frontend and a **Supabase** backend (PostgreSQL, Row-Level Security, Storage, Auth, and Deno Edge Functions).

---

## Repository Structure

```text
MaapSetu/
├── frontend/                   # React SPA (Vite + Tailwind CSS)
│   ├── src/
│   │   ├── components/         # Shared UI & layout components (AppLayout, etc.)
│   │   ├── context/            # AuthContext & DataContext
│   │   ├── pages/
│   │   │   ├── business/       # Instrument registration, premises, applications, certificates
│   │   │   ├── lmd/            # LMD dashboard, application review, officer assignment
│   │   │   ├── officer/        # Assigned queue, case record, MPE inspection form
│   │   │   └── public/         # Login & public QR certificate verification
│   │   ├── services/           # Supabase client & API wrappers
│   │   └── utils/              # OIML R76-1 MPE calculator, status & URL helpers
│   ├── .env.example            # Frontend environment template
│   └── vercel.json             # SPA rewrite rules for Vercel deployment
├── supabase/
│   ├── config.toml             # Supabase local configuration
│   ├── migrations/             # 21 SQL migrations (schema, RLS, storage, LGD geo-master, seeds)
│   └── functions/              # Deno Edge Functions
│       ├── _shared/            # Canonical payload builder & HMAC signing (certificateSigning.ts)
│       ├── assign-officer/     # Secure LMD -> LMO/GATC assignment
│       ├── submit-verification/# Records field inspection & triggers certificate issuance
│       ├── generate-certificate/# Signs & issues digital certificates
│       └── verify-certificate/ # Public lookup + cryptographic signature verification
├── scripts/                    # LGD geo import/normalization & demo user provisioning scripts
└── data/                       # Geographic & domain reference datasets
```

---

## Core Architectural Highlights

### 1. Role-Based Portals & Row-Level Security (RLS)
- Three authenticated roles (`business`, `lmd`, `officer`) enforced in both React route guards (`frontend/src/App.jsx`) and PostgreSQL RLS policies (`supabase/migrations/20260829000002_rls.sql`, `20260902000006_secure_rls_helpers...`).
- Unauthenticated public users can access the landing page (`/`) and certificate verification portal (`/verify/:certId`).

### 2. LGD Geographic Master & Jurisdiction Routing
- State, district, and sub-district master data (`supabase/migrations/20260925000012_geo_master_tables.sql`, `20260926000014_jurisdiction_tables.sql`, etc.) map premises and applications to LMD/LMO jurisdictions.

### 3. OIML R76-1 & Legal Metrology Rules 2011 MPE Engine
- `frontend/src/utils/oimlMpeCalculator.js` computes Maximum Permissible Errors (MPE) for Initial Verification, Periodic Re-verification (`1.0x`), and In-Service Inspection (`2.0x`) directly in the officer verification workflow.

### 4. Tamper-Evident Digital Certificates (SHA-256 + HMAC-SHA256)
- `supabase/functions/_shared/certificateSigning.ts` builds a deterministic, byte-length-prefixed canonical payload across 19 normalized certificate fields (`CERTIFICATE_VERSION = 'v2'`).
- **SHA-256 Content Hashing (`hashPayload`):** Computes a SHA-256 digest of the canonical payload to fingerprint the exact certificate data.
- **HMAC-SHA256 Signing (`signPayload`):** Signs the canonical payload using the server-side `CERT_SIGNING_KEY` secret during certificate issuance (`generate-certificate` / `submit-verification`).
- **Constant-Time Verification (`timingSafeEqual`):** `verify-certificate` recomputes the SHA-256 hash and HMAC-SHA256 signature on lookup, immediately flagging any forged or modified certificate data.
