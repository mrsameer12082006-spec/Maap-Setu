# Judge Demo & Walkthrough Guide

This guide helps hackathon judges test the full **MaapSetu** verification lifecycle in under 3 minutes.

---

## Live / Local Access

- **Local URL:** `http://localhost:3000` (start via `npm run dev` after completing [SETUP.md](./SETUP.md))
- **Sample Public Certificate Verification URL:** `http://localhost:3000/verify/CERT-2026-2908`

---

## Demo Accounts

All seeded demo accounts use the password: **`MaapSetu@2026`**

| Role | Email | Portal Route | Notes |
| --- | --- | --- | --- |
| **Instrument Owner / Business** | `business.demo@maapsetu.demo` | `/business` | Pre-populated with instruments, applications, and certificates |
| **LMD Administrator** | `lmd01@maapsetu.demo` | `/lmd` | Pre-filled when selecting the **LMD Admin** role tab on `/login` |
| **LMO Verification Officer** | `lmo01@maapsetu.demo` | `/officer` | Pre-filled when selecting the **LMO / GATC** role tab on `/login` |
| **GATC Test Centre** | `gatc01@maapsetu.demo` | `/officer` | Approved test centre view (`gatc01`–`gatc08` available) |

> On `/login`, you can also sign up a fresh **Business Owner** account directly via the Sign Up tab.

---

## 2-Minute End-to-End Walkthrough

### Step 1 — Business Owner (`/business`)
1. Go to `/login`, select **Business**, and sign in with `business.demo@maapsetu.demo` / `MaapSetu@2026`.
2. Explore **My Applications** (`/business/applications`), **Premises** (`/business/premises`), and **My Certificates** (`/business/certificates`).
3. Open **Register Instrument** (`/business/register`) to register a weighing/measuring instrument and submit a verification application with LGD location mapping.

### Step 2 — LMD Administrator (`/lmd`)
1. Sign out and log in as **LMD Admin** (`lmd01@maapsetu.demo` / `MaapSetu@2026`).
2. Review incoming applications on `/lmd/review` and assign a jurisdiction-matched **LMO / GATC** on `/lmd/assign`.

### Step 3 — LMO / GATC Verification Officer (`/officer`)
1. Sign out and log in as **LMO / GATC** (`lmo01@maapsetu.demo` / `MaapSetu@2026`).
2. Open **Assigned Queue** (`/officer/queue`) and select a scheduled case.
3. Complete the inspection form (`/officer/verify`) using the built-in **OIML R76-1 / LM Rules 2011 MPE Calculator** and submit a **PASS** (or **FAIL**) result.
4. On **PASS**, the backend Edge Function generates a cryptographically signed digital certificate and QR token.

### Step 4 — Public QR Certificate Verification (`/verify/:certId`)
1. Copy the certificate ID / QR link (or open `/verify/CERT-2026-2908` directly without logging in).
2. View the verified instrument details, authority metadata, seal number, validity dates, and HMAC signature verification status.
