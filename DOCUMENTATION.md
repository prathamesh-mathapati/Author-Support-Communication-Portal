# BookLeaf Publishing — Technical Assignment Documentation
## Author Support & Communication Portal

- **Live Deployed Demo:** [https://bookleaf-prathamesh.vercel.app/](https://bookleaf-prathamesh.vercel.app/)
- **GitHub Repository (Public):** [https://github.com/prathamesh-mathapati/Author-Support-Communication-Portal](https://github.com/prathamesh-mathapati/Author-Support-Communication-Portal)
- **Candidate:** Prathamesh Mathapati
- **Position:** Full Stack Developer

---

## 1. Executive Summary & Problem Context

BookLeaf Publishing processes 1,200+ books monthly across a catalog of 22,000+ titles. Author support queries regarding royalties, ISBN issues, print defects, production updates, and catalog availability frequently experience backlog and inconsistent messaging when handled manually.

This solution introduces an **Author Support & Communication Portal** featuring two unified interfaces (Author-Facing and Admin Operations Desk) powered by AI-assisted triage, classification, priority scoring, and Knowledge-Base grounded response drafting.

---

## 2. System Architecture

```
                  ┌─────────────────────────────────────────┐
                  │          Next.js Frontend UI            │
                  │  (Author Dashboard & Admin Desk Triage) │
                  └────────────────────┬────────────────────┘
                                       │ HTTPS / JSON
                                       ▼
                  ┌─────────────────────────────────────────┐
                  │           Express REST API              │
                  │   (Route validation, CRUD, Polling)     │
                  └─────────┬─────────────────────┬─────────┘
                            │                     │
                ┌───────────▼───────────┐   ┌─────▼─────────────────────────┐
                │   MongoDB Atlas       │   │  backend/services/aiService   │
                │  (Authors, Books,     │   │  OpenAI API (gpt-4o-mini)     │
                │   Tickets, Messages)  │   │  + Fallback Knowledge Engine  │
                └───────────────────────┘   └───────────────────────────────┘
```

### Technology Choices
- **Frontend:** Next.js 16 (App Router), React, Tailwind CSS. Clean, responsive, enterprise-grade design without gimmick styling.
- **Backend:** Node.js, Express REST API with standard status codes, input validation, and route protection.
- **Database:** MongoDB / Mongoose with persistent cloud storage and an automated in-memory fallback layer.
- **AI Integration:** OpenAI `gpt-4o-mini` with strict server-side API key protection and graceful offline fallback.

---

## 3. Authentication & Seeded Dataset Guide

### Test Login Credentials
The application features email-based authentication as required by Section A:

| Portal Role | Test Email | Test Password | Access Scope |
|---|---|---|---|
| **Author Portal** | `priya.sharma@email.com` | `password123` | Access only to Priya Sharma's catalog & tickets |
| **Author Portal (Alternative)** | `rohit.kapoor@email.com` | `password123` | Access only to Rohit Kapoor's catalog & tickets |
| **Operations Desk (Admin)** | `admin@bookleaf.com` | `admin123` | Full access across all author tickets, queue, and overrides |

*Evaluator Shortcut:* The Login Page includes **"Quick Evaluator Demo Access"** buttons to log in as Author or Admin with a single click. A **Sign Out** button in the sidebar footer allows returning to the login screen at any time.

### Seeded Author Test Matrix
The application is pre-seeded with the exact **`bookleaf_sample_data.json`** dataset provided (10 authors, 18 books with varied royalty and production states):

| Test Author | Key Books & Test Scenario |
|---|---|
| **Ananya Roy** | *"Whispers of the Wind"* — Delayed royalty payout scenario (4 months overdue). |
| **Vikram Mehta** | *"Shadows Over Delhi"* — Defective printing (blurry images, misaligned margins). |
| **Arjun Patel** | *"Echoes of Eternity"* — Critical ISBN mismatch on Amazon vs physical copy. |
| **Dr. Priya Nair** | *"Chronicles of Silent Hills"* — Amazon India "Currently Unavailable" inventory sync lag. |
| **Kabir Das** | *"Rhythms of the Soul"* — Manuscript in typesetting stage for 3+ weeks. |
| **Sneha Sen** | *"The Art of Resilience"* — Royalty breakdown inquiry (200 copies sold, ₹3,000 received). |
| **Meera Krishnan** | *"Flavors of Malabar"* — ₹840 royalty balance below ₹1,000 threshold (quarterly rollover). |
| **Neha Joshi** | *"Midnight Musings"* — Book in production (Cover Design phase). |

---

## 4. AI Integration Details

### A. Prompt Engineering & Tone Calibration
Prompts are grounded strictly in the **BookLeaf Knowledge Base**:
- **Role Definition:** Empathetic, professional BookLeaf support representative treating authors as creative partners.
- **Factual Precision:** Every draft cites concrete numbers:
  - **Royalties:** 80/20 net profit split, ₹1,000 threshold, quarterly payment within 45 days.
  - **ISBN:** Unique imprint assignment, 48-hour resolution SLA for mismatches.
  - **Print Defects:** 100% free reprint protocol within 5–7 business days following photo verification.
  - **Distribution:** 24–48 hour inventory re-sync for retail availability issues.
- **Ownership:** Explicit instructions to own delays or defects directly without corporate deflection.

### B. Single-Pass Cost Awareness
- Instead of making separate LLM calls for category classification, priority scoring, and draft response generation, a single structured JSON schema (`response_format: { type: "json_object" }`) on `gpt-4o-mini` returns all three in one operation:
```json
{
  "category": "Royalty & Payments",
  "priority": "High",
  "priorityReason": "Author reporting delayed royalty payout beyond quarterly cycle.",
  "draftResponse": "Dear Author, Thank you for reaching out..."
}
```
- Only relevant context (ticket subject, description, author name, book title) is included in the prompt, preserving token limits and keeping execution fast (< 800ms).

### C. Graceful Degradation
- If `OPENAI_API_KEY` is omitted, invalid, or rate-limited:
  - Ticket creation **never fails**.
  - The system automatically falls back to the embedded deterministic BookLeaf Knowledge Engine in `<10ms`.
  - Admins retain full editing freedom to modify or compose responses manually.

---

## 5. REST API Documentation

Base URL: `https://bookleaf-prathamesh.vercel.app/api` (or `http://localhost:5000/api` locally)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check verifying database and AI engine status. |
| `GET` | `/api/authors` | Retrieve all 10 seeded author profiles. |
| `GET` | `/api/books?authorId={id}` | Retrieve books (filtered by author or full catalog). |
| `GET` | `/api/tickets?authorId={id}` | Retrieve tickets (author view or full admin triage queue). |
| `POST` | `/api/tickets` | Raise a support ticket; triggers automated AI triage. |
| `PATCH` | `/api/tickets/:id` | Update status, override category/priority, or assign agent. |
| `POST` | `/api/tickets/:id/messages` | Append a message to the conversation thread. |
| `POST` | `/api/tickets/:id/internal-notes` | Add a staff-only internal note (hidden from author). |
| `POST` | `/api/ai/classify` | AI classification & draft response generation endpoint. |
| `POST` | `/api/reset` | Re-seed database back to official initial state. |

---

## 6. Local Setup Instructions

```bash
# 1. Clone the repository
git clone https://github.com/prathamesh-mathapati/Author-Support-Communication-Portal.git
cd Author-Support-Communication-Portal

# 2. Setup and run Backend
cd backend
npm install
npm start        # Starts Express API on http://localhost:5000

# 3. Setup and run Frontend (in a separate terminal)
cd ../frontend
npm install
npm run dev      # Starts Next.js on http://localhost:3000
```

---

## 7. 1-Page Approach & Architecture Write-Up

### What Was Prioritised
1. **Solving the Real Operational Bottleneck:** The primary business challenge was response latency and inconsistency across 22,000+ titles. We prioritised deterministic grounding in BookLeaf's policies over generic chatbot output.
2. **Human-in-the-Loop Admin Control:** Operations leads must retain final authority. AI assists by drafting and scoring, but admins can override categories, change priorities, and edit responses before dispatch.
3. **Robustness & Zero Downtime:** The portal degrades gracefully if third-party LLM APIs fail.

### Trade-offs Made
- **File Uploads:** Implemented with rich UI preview and mock attachment state to eliminate third-party cloud storage (S3) configuration requirements for local review.
- **Real-Time Polling vs WebSockets:** Used an adaptive 4-second polling engine. This guarantees zero socket disconnect bugs across proxies and Vercel serverless environments while feeling completely responsive.

### Production Roadmap
1. **RAG Vector Database:** Vectorize publisher agreements and partner print specs (Repro India, Epitome Books) to inject tier-specific contract clauses (Standard Free vs Bestseller Breakthrough).
2. **Direct Retailer Sync APIs:** Integrate with Amazon SP-API and Flipkart Marketplace APIs to trigger instant ASIN inventory re-syncs directly from ticket actions.
3. **Automated Payout Triggers:** Link verified royalty inquiries with payment gateway webhooks (Razorpay / NEFT) for instant resolution of approved balances.
