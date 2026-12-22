# BookLeaf Publishing — Author Support & Communication Portal

An AI-assisted communication and ticket management platform designed for **BookLeaf Publishing** to handle author queries regarding royalties, ISBN issues, print defects, production milestones, and catalog availability at scale.

Built for the **BookLeaf Publishing Full-Stack Developer Technical Assignment**.

- **Live Demo:** [https://bookleaf-prathamesh.vercel.app/](https://bookleaf-prathamesh.vercel.app/)
- **GitHub Repository:** [https://github.com/prathamesh-mathapati/Author-Support-Communication-Portal](https://github.com/prathamesh-mathapati/Author-Support-Communication-Portal)

---

## 📑 Table of Contents
1. [Overview & Features](#overview--features)
2. [Architecture & Design Decisions](#architecture--design-decisions)
3. [AI Integration Architecture](#ai-integration-architecture)
4. [REST API Documentation](#rest-api-documentation)
5. [Local Development Setup](#local-development-setup)
6. [Demo & Testing Guide](#demo--testing-guide)
7. [Production Evolution & Trade-offs (1-Page Write-Up)](#production-evolution--trade-offs)

---

## 1. Overview & Features

The system provides two distinct portal experiences powered by AI-assisted response generation and classification:

### A. Author Portal (Author-Facing)
- **Account & Book Ownership**: Authors log in and access only their own titles and tickets. (A quick-switch test bar allows seamless evaluation across all 10 sample authors).
- **My Books Dashboard**:
  - Displays complete metadata: Title, ISBN, Genre, Publication Date, MRP, Printing Cost, Copies Sold, Lifetime Royalty Earned, Royalty Paid, and Royalty Pending.
  - Handles key edge cases: In-production titles (Cover Design, Typesetting), ₹0 sales/royalties, and amounts under the ₹1,000 threshold that roll over to the next quarter.
- **Raise Support Query**:
  - Dropdown to link the query to a specific book or "General Account Level".
  - Subject and detailed description.
  - Optional file attachment support (UI support for photo uploads for printing defects or royalty statements).
  - Pre-configured quick-test scenario buttons for instant testing.
- **My Tickets**:
  - Displays submitted tickets with live status: `Open`, `In Progress`, `Resolved`, `Closed`.
  - **Real-Time Updates**: Polls automatically every 4 seconds. When an admin responds, updates reflect without page reload.
  - Full conversation thread with support for author follow-up replies.

### B. Admin Portal (Operations Team)
- **Ticket Queue & Triage**:
  - Central queue across all authors.
  - Multi-dimensional filters: Status, Category, Priority, and Search keywords.
  - **Urgency Spotlight**: Visual indicators for **"Oldest Unresolved"** and **"Critical Escalation"** tickets.
- **AI Auto-Classification**:
  - Classifies queries into 6 categories:
    1. `Royalty & Payments`
    2. `ISBN & Metadata Issues`
    3. `Printing & Quality`
    4. `Distribution & Availability`
    5. `Book Status & Production Updates`
    6. `General Inquiry`
  - Admin override dropdown to modify the classification if needed.
- **AI Priority Scoring**:
  - Assigns priority: `Critical`, `High`, `Medium`, or `Low` with an AI explanation.
  - Admin override dropdown.
- **AI-Drafted Response (Knowledge-Base Grounded)**:
  - Generates responses strictly calibrated to BookLeaf's actual operating policies:
    - *Royalty*: 80/20 net profit split, quarterly payout within 45 days, ₹1,000 threshold.
    - *ISBN*: 48-hour resolution SLA for mismatches under BookLeaf imprint.
    - *Print Defects*: Free reprint within 5–7 business days after photo verification.
    - *Availability*: 24–48 hours Amazon/Flipkart stock re-sync.
  - Full inline editor: Admin reviews and edits the AI draft before sending.
- **Ticket Management & Internal Notes**:
  - Status updates (`Open` → `In Progress` → `Resolved` → `Closed`).
  - Assignee management.
  - **Internal Notes**: A private, staff-only notes feed (coded in yellow) invisible to authors.

---

## 2. Architecture & Design Decisions

### Tech Stack (MERN Architecture)
- **Frontend**: Next.js 16 (App Router), React 19, JavaScript (JSX), Tailwind CSS v4.
- **Backend**: Node.js, Express.js REST API with CORS & dotenv.
- **Database**: **MongoDB** with **Mongoose ODM** schemas & models (`Author`, `Book`, `Ticket`).
- **Resilient Fallback**: If local MongoDB is offline during a demo, the backend seamlessly runs with an in-memory dataset of all 10 authors and 18 books so the app never crashes.

```
Author-Support-Communication-Portal/
├── frontend/                     # Next.js 16 Frontend
│   ├── app/
│   │   ├── layout.js             # Global layout & metadata
│   │   ├── page.js               # Dashboard controller & polling engine
│   │   └── globals.css           # Tailwind v4 configuration
│   ├── components/
│   │   ├── DashboardSidebar.js   # Sidebar navigation & author switch
│   │   ├── DashboardHeader.js    # Breadcrumb header & quick CTAs
│   │   ├── Icons.js              # Icon library
│   │   ├── AuthorPortal/
│   │   │   ├── AuthorDashboard.js
│   │   │   ├── MyBooks.js
│   │   │   ├── MyTickets.js
│   │   │   ├── RoyaltyCalculatorModal.js
│   │   │   └── SubmitTicketModal.js
│   │   └── AdminPortal/
│   │       ├── AdminDashboard.js
│   │       ├── TicketQueue.js
│   │       └── TicketDetailModal.js
│   └── lib/
│       ├── knowledgeBase.js      # BookLeaf operating policies & AI templates
│       ├── aiClassifier.js       # Intent classification & priority scoring
│       └── api.js                # Live REST API Client with direct Express/MongoDB sync
└── backend/                      # Node.js Express + MongoDB Backend
    ├── models/
    │   ├── Author.js             # Mongoose Author Schema
    │   ├── Book.js               # Mongoose Book Schema
    │   └── Ticket.js             # Mongoose Ticket Schema with conversation thread
    ├── package.json
    ├── seed.js                   # MongoDB Seeder (reads bookleaf_sample_data.json)
    └── server.js                 # Express server & API endpoints
```

---

## 3. AI Integration Architecture

### 1. Prompt Strategy
Prompts are grounded using the official **BookLeaf Knowledge Base**:
- **Role Definition**: Empathetic, professional BookLeaf support representative treating authors as creative partners.
- **Factual Precision**: Every draft includes concrete numbers (80/20 royalty split, 45-day quarterly window, 5–7 days reprint turnaround, 24–48 hours inventory sync).
- **Ownership**: Explicit instructions to own delays or ISBN issues directly without corporate deflection.

### 2. Cost Awareness & Token Optimization
- **Selective Context Window**: Rather than dumping the entire author catalog or full conversation history on every LLM call, only the specific ticket subject, latest query, author name, and book title are injected.
- **Deterministic Pre-Filtering**: Static policy lookups and initial intent routing avoid redundant multi-step LLM chain latency.

### 3. Graceful Degradation
- If the LLM API is rate-limited or unavailable:
  - Ticket creation **never fails**.
  - A rule-based fallback classification is assigned.
  - The admin response box defaults to a blank or template composer, allowing operations to respond manually without downtime.

### 4. Model Choice Justification
- Recommended: **OpenAI `gpt-4o-mini`** or **Anthropic `claude-3-haiku`**.
  - *Reason*: Author support triage requires high tone nuance, instruction following, and fast latency (< 800ms) at minimal cost ($0.15 / million tokens). Heavy reasoning models (like o1 or Opus) are unnecessarily expensive for classification and template generation.

---

## 4. REST API Documentation

All routes follow REST conventions.

### Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check verifying backend status |
| `GET` | `/api/books?authorId={id}` | Retrieve books (filtered by author or all) |
| `GET` | `/api/tickets?authorId={id}` | Retrieve tickets (author view or full queue) |
| `POST` | `/api/tickets` | Raise new ticket; triggers AI triage |
| `PATCH` | `/api/tickets/:id` | Update status, override category/priority, assign agent |
| `POST` | `/api/tickets/:id/messages` | Append message to ticket conversation |
| `POST` | `/api/tickets/:id/internal-notes` | Add staff-only internal note (hidden from author) |

---

## 5. Local Development Setup

### Running the Frontend
```bash
cd frontend
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

### Running the Backend (Express + MongoDB)
```bash
cd backend
# 1. (Optional) Run the database seeder to populate MongoDB:
npm run seed

# 2. Start the Express API server:
npm run start
# Or for development with live reload:
npm run dev
```
- **MongoDB Connection**: Automatically connects to `mongodb://127.0.0.1:27017/bookleaf_portal` (configured in `.env`).
- **Resilient Fallback**: If MongoDB service is offline, the backend logs a friendly notice and falls back to the in-memory dataset, ensuring the frontend always functions during testing.
- The frontend detects the backend on `http://localhost:5000` and displays **`● Backend Online`** in the sidebar.

---

## 6. Demo & Testing Guide

### Test Login Credentials
The application features email-based authentication as required by Section A:

| Portal Role | Test Email | Test Password | Notes |
|---|---|---|---|
| **Author Portal** | `priya.sharma@email.com` | `password123` | Or any seeded author email (e.g. `rohit.kapoor@email.com`) |
| **Operations Desk (Admin)** | `admin@bookleaf.com` | `admin123` | Full access to triage queue and overrides |

*Evaluator Shortcut:* The Login Page includes **"Quick Evaluator Demo Access"** buttons to log in as Author or Admin with a single click. A **Sign Out** button in the sidebar footer allows returning to the login screen at any time.

### Walkthrough Steps:
1. **Log in as Author**: Use `priya.sharma@email.com` or click the Author quick demo button.
2. **Review Catalog & Royalties**: Inspect published books, total sales, ₹80/20 net-profit split, and pending payouts.
3. **Submit a Ticket**: Click "Raise Support Query", pick a scenario preset, and submit.
4. **Sign Out & Log in as Admin**: Use `admin@bookleaf.com` or click the Operations Desk demo button.
5. **Triage & Reply**: Review the incoming ticket, verify AI auto-classification and priority score, edit the Knowledge-Base grounded response draft, and send it.
6. **Return to Author**: Observe the real-time update in the conversation thread.

---

## 7. Production Evolution & Trade-offs (1-Page Write-Up)

### What We Prioritised
1. **End-to-End Problem Fit**: Solving BookLeaf's specific operational bottleneck—delays and inconsistent tone in author communication.
2. **Knowledge-Base Calibration**: Grounding AI drafts in real BookLeaf policies (80/20 split, 45-day window, ₹1,000 threshold, 48-hour SLAs) rather than generic AI placeholders.
3. **Admin Control & Human-in-the-Loop**: Admins have one-click overrides for AI classifications, priority scores, and the ability to edit drafts before sending.
4. **Data Variety & Edge Cases**: Pre-seeded dataset with 10 authors and 18 books covering titles in production, zero payouts, and below-threshold balances.

### Trade-offs Made
- **File Uploads**: Built as UI-only with file metadata preview to avoid unneeded cloud storage (S3/Cloudinary) configuration overhead for local evaluation.
- **Real-Time Layer**: Implemented via resilient 4-second polling rather than WebSockets. This avoids socket disconnect state bugs while delivering a near-instant real-time experience that works identically in local development and production proxies.
- **Zero-Dependency Icons**: Handcrafted SVG icons instead of adding third-party icon libraries to keep build times ultra-fast with Turbopack.

### Production Evolution Roadmap
If deploying to production at scale (handling 1,200+ monthly books and thousands of authors):
1. **RAG Knowledge Base**: Store BookLeaf policies and printer partner contracts in a vector database (e.g., Pinecone / pgvector) to retrieve specific contractual clauses per author tier (Standard Free vs Bestseller Breakthrough).
2. **Automated Financial Dispatches**: Hook the ticket resolution directly into BookLeaf's accounting ledger to trigger bank NEFT runs upon finance approval.
3. **Automated Amazon/Flipkart API Sync**: On "Distribution & Availability" tickets, provide a "Trigger ASIN Sync" button that calls Amazon Vendor Central APIs directly.
4. **Audit Logs & Analytics**: Track AI draft adoption rate (how much admins edit drafts) to continuously fine-tune prompt quality.
