# EduDrive CRM — Frontend

A multi-tenant school operations and parent engagement platform built with **Next.js 16 (App Router)**, **TypeScript**, **React 19**, **Tailwind CSS v4**, and **Supabase**.

The frontend provides 9 role-specific portals (Super Admin, School Admin, Admissions Officer, Bursar, Teacher, Helpdesk Officer, Parent, Student) covering admissions, finance, academics, communications, help desk, transport, and analytics.

---

## ⚙️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | **Next.js 16.2.12** (App Router, RSC) |
| UI Library | **React 19.2.4** + TypeScript 5 |
| Styling | **Tailwind CSS v4** + CVA + `tailwind-merge` |
| State / Data | **TanStack React Query 5** (server state) + Context API |
| Auth / DB | **Supabase** (`@supabase/supabase-js` 2.x) |
| Forms | **react-hook-form 7** + **zod 4** validation |
| Charts | **Recharts 3** + **d3-shape** |
| Icons | **lucide-react** |
| Animations | **framer-motion 12** |
| Testing | **Vitest 3** + Testing Library |
| Linting | **ESLint 9** (next config) |

---

## 📁 Project Structure

```
frontend/
├── app/                          # App Router pages (all route segments)
│   ├── [schoolSlug]/             # Dynamic school-slug public routes
│   ├── admissions/               # Admissions pipeline, leads, lost-leads
│   ├── admissions-officer/       # Role-specific portal
│   ├── analytics/                # Analytics dashboard
│   ├── bursar/                   # Bursar role portal
│   ├── dashboard/                # Hub + 9 role dashboards
│   ├── families/                 # Family management
│   ├── finance/                  # Fees, invoices, payments, debtors
│   ├── forgot-password/
│   ├── frontdesk/
│   ├── helpdesk/                 # Tickets list + detail
│   ├── helpdesk-officer/         # Helpdesk officer portal
│   ├── login/
│   ├── messaging/                # Center, templates, broadcasts
│   ├── parent/                   # Parent portal
│   ├── parent-login/
│   ├── parents/                  # Parent directory
│   ├── reminders/
│   ├── reports/
│   ├── reset-password/
│   ├── settings/                 # System settings, classes, terms, bus-routes
│   ├── signup/
│   ├── staff/                    # Staff, admin, workload
│   ├── student/                  # Student portal
│   ├── student-login/
│   ├── students/                 # Students list + profile + lifecycle
│   ├── teacher/                  # Teacher portal
│   ├── activity/                 # Audit log
│   ├── layout.tsx                # Root layout (fonts, metadata, providers)
│   ├── page.tsx                  # Public landing page
│   └── globals.css               # Tailwind v4 entry + theme tokens
├── components/
│   ├── shell/                    # AppShell, AppProviders, RouteGuard
│   ├── ui/                       # ShadCN-style primitives (Card, Button, etc.)
│   ├── admissions/               # Kanban board, create-lead-dialog
│   └── dashboard/                # ops-primitives
├── hooks/                        # use-crm-query, use-file-upload, use-notifications, use-report-export
├── lib/                          # school-context, supabase client, utils
├── services/                     # api-client, auth-storage
├── types/                        # crm.ts (shared domain types)
├── public/                       # Static assets
├── tests/                        # Vitest setup + utils tests
├── middleware.ts                 # Edge auth middleware
├── next.config.ts
├── tsconfig.json
├── eslint.config.mjs
├── vitest.config.ts
└── package.json
```

---

## 🚀 Scripts

```bash
# Development
npm run dev              # Start Next.js dev server (http://localhost:3000)

# Quality & build
npm run lint             # ESLint check
npm run test             # Run Vitest suite (jsdom)
npm run build            # Production build
npm run start            # Start built server
npm run check            # 🔐 CI gate: lint + test + build
```

---

## 🔐 Authentication & RBAC

Auth is implemented on **two layers**:

1. **Edge layer** — [middleware.ts](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/middleware.ts) redirects unauthenticated requests to `/login` based on `edudrive_*` tokens.
2. **Page layer** — `RouteGuard` component wraps every protected route and enforces `allowedRoles` per page.

**Token storage:** [services/auth-storage.ts](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/services/auth-storage.ts)

**Role definitions (9 total):**
`super_admin` · `school_admin` · `admissions_officer` · `bursar` · `teacher` · `helpdesk_officer` · `parent` · `student`

**School context:** [lib/school-context.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/lib/school-context.tsx) provides `useSchool()` — resolves `school_id` / `name` dynamically via `GET /api/v1/schools/id/{school_id}` when no slug is in the URL.

> 🚩 **Hard Constraint:** Never hardcode school names. Always resolve from the `schools` table or authenticated user data.

---

## 🧭 Navigation

All sidebar menus are declared in a single place — [components/shell/app-shell.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/components/shell/app-shell.tsx#L53-L102) — in three arrays:

- `staffNavigation` — used by `super_admin`, `school_admin`, `admissions_officer`, `bursar`, `teacher`, `helpdesk_officer`
- `parentNavigation` — parent portal
- `studentNavigation` — student portal

Each nav item declares `roles: UserRole[]` so visibility is filtered by the active user's role.

---

## 📋 Complete Pages Reference (All Route Segments)

Below is every `page.tsx` in the `app/` directory. Source files are clickable links.

---

### 🏠 Public Pages (7)

| Route | Description | Source |
|-------|-------------|--------|
| `/` | Marketing landing page | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/page.tsx) |
| `/login` | Generic user login | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/login/page.tsx) |
| `/signup` | School / user registration | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/signup/page.tsx) |
| `/forgot-password` | Request password reset link | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/forgot-password/page.tsx) |
| `/reset-password` | Set new password from token | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/reset-password/page.tsx) |
| `/parent-login` | Parent-branded login screen | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/parent-login/page.tsx) |
| `/student-login` | Student-branded login screen | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/student-login/page.tsx) |

---

### 🏫 School-Slug Public Routes (2)

Dynamic routes for school-specific public landing + signup.

| Route | Description | Source |
|-------|-------------|--------|
| `/[schoolSlug]` | School-specific landing | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/[schoolSlug]/page.tsx) |
| `/[schoolSlug]/signup` | Signup scoped to a school slug | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/[schoolSlug]/signup/page.tsx) |

---

### 📊 Dashboard Hub (9 sub-pages)

`/dashboard` is the aggregate role hub; each role also has a dedicated portal route (see *Role Portals* section).

| Route | Description | Source |
|-------|-------------|--------|
| `/dashboard` | Hub — role-detected redirect / overview | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/dashboard/page.tsx) |
| `/dashboard/super-admin` | Platform super-admin view | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/dashboard/super-admin/page.tsx) |
| `/dashboard/school-admin` | School operations command center | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/dashboard/school-admin/page.tsx) |
| `/dashboard/admissions` | Admissions KPI + funnel | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/dashboard/admissions/page.tsx) |
| `/dashboard/bursar` | Finance KPIs, cashflow | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/dashboard/bursar/page.tsx) |
| `/dashboard/teacher` | Teacher class + attendance overview | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/dashboard/teacher/page.tsx) |
| `/dashboard/helpdesk` | Ticket queue + SLAs | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/dashboard/helpdesk/page.tsx) |
| `/dashboard/parent` | Parent portal dashboard | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/dashboard/parent/page.tsx) |
| `/dashboard/student` | Student portal dashboard | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/dashboard/student/page.tsx) |

---

### 🎓 Academic Management (8)

Students, families, parents, and academic setup.

| Route | Description | Source |
|-------|-------------|--------|
| `/students` | Student directory + CRUD + import | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/students/page.tsx) |
| `/students/[studentId]` | Student profile | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/students/[studentId]/page.tsx) |
| `/students/[studentId]/lifecycle` | Promotion / graduation / withdrawal tracker | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/students/[studentId]/lifecycle/page.tsx) |
| `/families` | Family directory | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/families/page.tsx) |
| `/families/[familyId]` | Family detail (siblings, contacts, invoices) | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/families/[familyId]/page.tsx) |
| `/parents` | Parent directory | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/parents/page.tsx) |
| `/parents/[parentId]` | Parent detail | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/parents/[parentId]/page.tsx) |
| `/settings/classes` | Class structure + timetable upload | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/settings/classes/page.tsx) |

---

### 💰 Financial Management (5)

| Route | Description | Source |
|-------|-------------|--------|
| `/finance` | Finance overview + quick actions | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/finance/page.tsx) |
| `/finance/fee-structures` | Fee schedule by class / term | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/finance/fee-structures/page.tsx) |
| `/finance/invoices/[invoiceId]` | Invoice detail + payment actions | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/finance/invoices/[invoiceId]/page.tsx) |
| `/finance/debtors` | Debtors list + bulk actions | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/finance/debtors/page.tsx) |
| `/finance/payments` | Payments register + receipts | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/finance/payments/page.tsx) |

---

### 👨‍👩‍👧‍👦 Admissions & Enrollment (5)

| Route | Description | Source |
|-------|-------------|--------|
| `/admissions` | Kanban pipeline + lead list | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/admissions/page.tsx) |
| `/admissions/[leadId]` | Lead quick-detail | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/admissions/[leadId]/page.tsx) |
| `/admissions/leads/[leadId]` | Full lead profile (notes, timeline, convert) | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/admissions/leads/[leadId]/page.tsx) |
| `/admissions/calendar` | Interview / open-day calendar | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/admissions/calendar/page.tsx) |
| `/admissions/lost-leads` | Lost-lead recovery dashboard | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/admissions/lost-leads/page.tsx) |

---

### 📞 Communications (4)

| Route | Description | Source |
|-------|-------------|--------|
| `/messaging` | Inbox + notifications + quick-send | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/messaging/page.tsx) |
| `/messaging/templates` | SMS/email template library | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/messaging/templates/page.tsx) |
| `/messaging/broadcasts` | Bulk SMS/email broadcast builder | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/messaging/broadcasts/page.tsx) |
| `/reminders` | Scheduled reminder queue | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/reminders/page.tsx) |

---

### 🎫 Help Desk (2)

| Route | Description | Source |
|-------|-------------|--------|
| `/helpdesk` | Ticket list + filters + board | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/helpdesk/page.tsx) |
| `/helpdesk/[ticketId]` | Ticket detail + thread + status actions | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/helpdesk/[ticketId]/page.tsx) |

---

### 🏢 Operations (2)

| Route | Description | Source |
|-------|-------------|--------|
| `/frontdesk` | Front-desk visitor / incident log | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/frontdesk/page.tsx) |
| `/activity` | Full system audit log | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/activity/page.tsx) |

---

### 👥 Staff Management (3)

| Route | Description | Source |
|-------|-------------|--------|
| `/staff` | Staff directory overview | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/staff/page.tsx) |
| `/staff/administration` | User creation, role assignments, permissions | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/staff/administration/page.tsx) |
| `/staff/workload` | Teacher workload / class-credit report | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/staff/workload/page.tsx) |

---

### 📈 Analytics & Reports (2)

| Route | Description | Source |
|-------|-------------|--------|
| `/analytics` | Predictive + cohort analytics dashboard | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/analytics/page.tsx) |
| `/reports` | Reports center (admissions, finance, attendance, results) | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/reports/page.tsx) |

---

### 🔧 Settings (4)

| Route | Description | Source |
|-------|-------------|--------|
| `/settings` | System overview + PIN management | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/settings/page.tsx) |
| `/settings/terms` | Academic terms / sessions setup | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/settings/terms/page.tsx) |
| `/settings/classes` | Class structure (listed under Academic Mgmt too) | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/settings/classes/page.tsx) |
| `/settings/bus-routes` | Transportation / vehicle / stop management | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/settings/bus-routes/page.tsx) |

---

### 🧑‍💼 Role-Specific Portals

These are scoped routes with role-restricted navigation. See `staffNavigation`, `parentNavigation`, `studentNavigation` in [app-shell.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/components/shell/app-shell.tsx#L53-L102).

#### Admissions Officer Portal (3)
| Route | Source |
|-------|--------|
| `/admissions-officer/dashboard` | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/admissions-officer/dashboard/page.tsx) |
| `/admissions-officer/leads` | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/admissions-officer/leads/page.tsx) |
| `/admissions-officer/families` | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/admissions-officer/families/page.tsx) |

#### Bursar Portal (4)
| Route | Source |
|-------|--------|
| `/bursar/dashboard` | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/bursar/dashboard/page.tsx) |
| `/bursar/finance` | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/bursar/finance/page.tsx) |
| `/bursar/students` | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/bursar/students/page.tsx) |
| `/bursar/reports` | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/bursar/reports/page.tsx) |

#### Helpdesk Officer Portal (2)
| Route | Source |
|-------|--------|
| `/helpdesk-officer/dashboard` | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/helpdesk-officer/dashboard/page.tsx) |
| `/helpdesk-officer/tickets` | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/helpdesk-officer/tickets/page.tsx) |

#### Teacher Portal (6)
| Route | Source |
|-------|--------|
| `/teacher/dashboard` | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/teacher/dashboard/page.tsx) |
| `/teacher/students` | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/teacher/students/page.tsx) |
| `/teacher/parents` | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/teacher/parents/page.tsx) |
| `/teacher/messaging` | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/teacher/messaging/page.tsx) |
| `/teacher/reminders` | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/teacher/reminders/page.tsx) |
| `/teacher/reports` | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/teacher/reports/page.tsx) |

#### Parent Portal (6)
| Route | Source |
|-------|--------|
| `/parent/dashboard` | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/parent/dashboard/page.tsx) |
| `/parent/students` | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/parent/students/page.tsx) |
| `/parent/finance` | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/parent/finance/page.tsx) |
| `/parent/helpdesk` | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/parent/helpdesk/page.tsx) |
| `/parent/messaging` | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/parent/messaging/page.tsx) |
| `/parent/settings/bus-routes` | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/parent/settings/bus-routes/page.tsx) |

#### Student Portal (6)
| Route | Source |
|-------|--------|
| `/student/dashboard` | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/student/dashboard/page.tsx) |
| `/student/students` | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/student/students/page.tsx) |
| `/student/helpdesk` | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/student/helpdesk/page.tsx) |
| `/student/messaging` | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/student/messaging/page.tsx) |
| `/student/reminders` | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/student/reminders/page.tsx) |
| `/student/reports` | [page.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/student/reports/page.tsx) |

---

## 📊 Page Count Summary

| Category | Pages |
|----------|-------|
| Public + school-slug | 9 |
| Dashboard hub + role dashboards | 9 |
| Academic management | 8 |
| Financial management | 5 |
| Admissions & enrollment | 5 |
| Communications | 4 |
| Help desk | 2 |
| Operations | 2 |
| Staff management | 3 |
| Analytics & reports | 2 |
| Settings | 4 |
| Role portals (Admissions/Bursar/Helpdesk/Teacher/Parent/Student) | 27 |
| **Total `page.tsx` routes** | **~80** |

---

## 🧠 Engineering Conventions

### Frontend Rules
- **`useSearchParams()`** must always be wrapped in a `<Suspense>` boundary — required for Next.js build.
- **School identity** is never hardcoded; always resolve via `useSchool()` or the slug-based route param.
- **Auth tokens** use `edudrive_` prefix keys; see [services/auth-storage.ts](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/services/auth-storage.ts) for helpers.
- **Signup flow:** after Paystack success, auto-login via `sessionStorage` then redirect to `/dashboard`.
- **Role menus** are centrally defined in `app-shell.tsx` — add a new entry there, not in individual pages.

### Backend Schema Contracts (for API callers)
Referenced so frontend calls match backend tables:
- `schools` table uses `status` (value: `'active'`) + `school_type` — no `is_active` or `subscription_plan` column.
- `users` table requires `role_id` (FK to roles) and uses `status` (`'active'`) — no `is_active` boolean.
- Roles resolve via `users.role_id`; there is **no** `user_roles` join table.
- `payments` requires **both** `school_id` and `invoice_id` as NOT NULL foreign keys.
- To resolve a school when no slug is in the URL, call `GET /api/v1/schools/id/{school_id}`.

---

## 🔌 API Client

All backend calls should route through [services/api-client.ts](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/services/api-client.ts), which attaches auth headers, base URL, and error interceptors. Domain types live in [types/crm.ts](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/types/crm.ts).

For query hooks prefer the pre-built `useCrmQuery` / `useCrmMutation` wrappers in [hooks/use-crm-query.ts](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/hooks/use-crm-query.ts).

---

## 🧩 Key Infrastructure Files

| File | Role |
|------|------|
| [app/layout.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/layout.tsx) | Root layout — fonts (Cormorant Garamond + Poppins), metadata, `<AppProviders>` wrapper |
| [app/globals.css](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/app/globals.css) | Tailwind v4 `@import "tailwindcss"` + custom theme tokens + dark navy palette |
| [components/shell/app-providers.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/components/shell/app-providers.tsx) | QueryClient + SchoolContext + Suspense boundaries |
| [components/shell/app-shell.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/components/shell/app-shell.tsx) | Sidebar shell + role-filtered nav + logout + RouteGuard |
| [components/shell/route-guard.tsx](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/components/shell/route-guard.tsx) | Page-level `allowedRoles` enforcement + redirect on unauthorized |
| [middleware.ts](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/middleware.ts) | Edge-level auth redirect (token presence check) |
| [lib/supabase.ts](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/lib/supabase.ts) | Browser-side Supabase client |
| [lib/utils.ts](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/lib/utils.ts) | `cn()` (clsx + tailwind-merge) + `initialsFromName()` |

---

## ✅ Pre-Deploy Check

```bash
npm run check     # Runs: lint → test → build (all must pass)
```

Common failure points:
- Missing `<Suspense>` around `useSearchParams()` will fail the build.
- Hardcoded school names will cause multi-tenant bugs.
- API routes that read `school_id` from user data instead of request params can leak cross-tenant data.

---

## 🌐 Deployment

Hosted on **Render** — see [render.yaml](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/frontend/render.yaml) for the service manifest.

Production URL: `https://edudrive-crm.onrender.com/`

See the project-level [ROLE_LOGIN_GUIDE.md](file:///c:/Users/USER/Documents/XAMMP%20NEW/htdocs/EduDrive%20CRM/ROLE_LOGIN_GUIDE.md) for demo credentials per role.
