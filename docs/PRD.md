# Coordinator flow

Here’s a focused, end‑to‑end user flow for **one primary user: the GL Coordinator**, plus the list of pages you need to build.

I’ll assume:

- Role: `COORDINATOR`
- Stack: Next.js + Convex
- Scope: hackathon demo (no real insurer integration, simulated outcomes)

---

## High‑Level Flow (Single User)

1. **User opens app → sees Dashboard.**
2. Clicks **“New GL Request”** → goes to GL Form page.
3. Fills in patient, policy, diagnosis, dates, cost, procedure.
4. Clicks **“Analyze Risk”**.
5. System runs:
    - Rule check (symptom date vs policy start).
    - AI risk analysis using any uploaded policy.
6. Risk result shown (High/Medium/Low) with explanation.
7. If High risk, user optionally:
    - Clicks **“Generate Explanation Letter”**, reviews/edits.
8. User clicks **“Save & Simulate Outcome”**:
    - Chooses Approved/Pending/Rejected (or auto‑simulated).
9. Returns to **Dashboard**, sees GL row with risk + outcome.
10. Judge wants to see policy Q&A:
    - User goes to **Policies & Q&A page**,
    - Uploads sample policy PDF,
    - Asks “Does this policy cover robotic surgery?”,
    - Shows answer.

---

## Pages To Create (Minimal Set)

1. **Login / Role Selector (optional but nice)**
2. **Dashboard – GL Overview**
3. **GL Request Form / Detail Page**
4. **Policies & Q&A Page**
5. **(Optional) Settings / About Page** – mainly for judges

Below is each page with what’s on it and how it fits into the flow.

---

## 1. Login / Role Selector (Optional)

**Route:** `/login` or `/` (if you want to skip, go straight to Dashboard)

**Purpose:** For demo, let the judge “log in” as a GL Coordinator.

**Main elements:**

- App name/logo: “Auto‑GL – Smart Guarantee Letter Agent”
- Simple form:
    - Email (prefilled demo: `coordinator@hospital.my`)
    - Role selector (default: `GL Coordinator`)
    - Button: `Enter Demo`
- On submit → redirect to `/dashboard`.

You can even hard‑code a single button: **“Enter as GL Coordinator (Demo)”**.

---

## 2. Dashboard – GL Overview

**Route:** `/dashboard`

**Purpose:** Starting point. Shows that GL requests and risk statuses are visible at a glance.

**Key actions:**

- Primary CTA: `New GL Request`
- Secondary CTA: `Policy Q&A Demo`

**Main elements:**

- Header with app name and role: “GL Coordinator – KPJ Damansara”
- Table of GL requests:
    - Columns:
        - Patient Name
        - Insurer
        - Diagnosis (ICD‑10)
        - Risk Band (High/Med/Low, color‑coded)
        - Simulated Outcome (Approved/Pending/Rejected)
        - Created At
    - Each row clickable → opens GL detail page.
- Empty state:
    - Text: “No GL requests yet.”
    - Button: `Create your first GL request`

**From here user can:**

- Click `New GL Request` → go to GL Form.
- Click an existing row → go to GL Detail (same page as form, in read/edit mode).
- Click `Policy Q&A Demo` → go to Policies & Q&A page.

---

## 3. GL Request Form / Detail Page

**Route:** `/gl/new` and `/gl/[id]`

**Purpose:** Main working page where Coordinator enters GL data and triggers AI.

### Sections & Flow

1. **Patient & Policy Section**
    - Fields:
        - Patient name
        - Policy number
        - Insurer (dropdown: Prudential, AIA, etc.)
        - Policy start date (date picker)
    - Optional: Patient ID / NRIC.
2. **Diagnosis & Clinical Info**
    - Fields:
        - Diagnosis (ICD‑10 code, e.g., `A90`)
        - Diagnosis description (auto‑filled from code, editable)
        - Symptom start date (date picker)
        - Procedure code (text, e.g., “Blood transfusion”)
        - Notes (free text)
3. **Cost & Admission Info**
    - Fields:
        - Estimated cost (RM)
        - Admission type (dropdown: Day care / Inpatient / Outpatient) – optional
    - Button: `Save Draft` (saves without analysis)
4. **Risk Analysis Section**
    - Button: `Analyze Risk`
    - On click:
        - Show spinner “Analyzing GL risk…”
        - Call backend:
            - Rule check (symptom date vs policy start).
            - Retrieve policy clauses (if any policy exists for chosen insurer).
            - LLM risk analysis.
    - After completion, show:
        - Risk badge: `High / Medium / Low`
        - Numeric score (optional).
        - Text explanation:
            
            > “Symptom date (1 Jan 2023) is before policy start date (1 Feb 2023). This is likely to be flagged as a pre‑existing condition by insurer.”
            > 
    - If **High**:
        - Inline prompt:
            - Text: “This case is high risk. Generate doctor’s explanation letter?”
            - Button: `Generate Letter`.
5. **Explanation Letter Modal (within this page)**
    - Opens on `Generate Letter`.
    - Shows AI‑generated draft:
        - Editable rich text.
    - Buttons:
        - `Save Letter`
        - `Cancel`
    - After saving, show a small “Letter attached” badge on the GL page.
6. **Simulated Outcome Controls**
    - Section: “Simulated Insurer Outcome” (for judges)
    - Options:
        - Radio buttons or dropdown:
            - `Auto by Risk`
            - `Force: Approved`
            - `Force: Pending`
            - `Force: Rejected`
    - Button: `Save & Return to Dashboard`
    - On save:
        - Compute or store chosen outcome.
        - Redirect back to `/dashboard`.

**States:**

- **Draft (no analysis):** Risk section shows “Not analyzed yet.”
- **Analyzing:** Spinner overlay in risk card.
- **Analyzed:** Risk + explanation visible.
- **Error:** Risk card shows “Could not contact AI service. Showing rule‑based checks only.”

---

## 4. Policies & Q&A Page

**Route:** `/policies`

**Purpose:** Second hero moment: show policy upload + “robotic surgery” question answer.

### Layout

1. **Policy Upload Panel**
    - Title: “Upload Policy PDF”
    - Drag‑and‑drop area + `Choose File` button.
    - Fields:
        - Insurer (dropdown)
        - Policy name (text, e.g., “Prudential Malaysia PruValue Med 2023”)
    - On upload:
        - Show progress: “Extracting and indexing policy…”
        - After success, show item in “Uploaded Policies” list.
2. **Uploaded Policies List**
    - Simple list or table:
        - Policy name
        - Insurer
        - Uploaded date
    - `Select` button or click to pick as active policy.
3. **Q&A Panel**
    - Dropdown: `Active Policy` (select from uploaded).
    - Text area or input: “Ask a question about this policy…”
    - Example placeholder:
        
        > “Example: Does this policy cover robotic surgery? What is the limit?”
        > 
    - Button: `Ask`
    - On click:
        - Show spinner “Reading policy booklet…”
    - Response area:
        - Answer text.
        - “Based on:” with 1–3 quoted snippets from the PDF.

**Demo Script:**

- Coordinator clicks `Policy Q&A Demo` from Dashboard.
- Uploads sample Prudential PDF (or pick from seeded list).
- Asks: “Does this policy cover robotic surgery and what is the limit?”
- Reads AI answer to judges.

---

## 5. (Optional) Settings / About Page

**Route:** `/about` or `/settings`

**Purpose:** For judges to understand system; not critical for core flow.

**Content:**

- Short description:
    - “Auto‑GL: Smart Guarantee Letter Agent for Malaysian private hospitals.”
- Key facts:
    - Used by: GL Coordinators & Specialists.
    - Tech: Next.js + Convex + vector search + LLM.
- Links:
    - “View Sample Policy”
    - “Reset Demo Data”

---

## Summary: Pages You Need

1. **(Optional) Login / Role Selector** – `/login`
2. **Dashboard – GL Overview** – `/dashboard`
3. **GL Request Form / Detail** – `/gl/new`, `/gl/[id]`
4. **Policies & Q&A** – `/policies`
5. **(Optional) Settings / About** – `/about`

If you want next, I can give you:

- A rough Next.js `app` router structure, and
- Suggested component names for each page (so you can scaffold quickly).