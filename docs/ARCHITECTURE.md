# Mini Library Management System — Architecture Document

## 1. Overview

This document defines the technical architecture for the Mini Library Management System, a multi-branch library management application built with Next.js 14+, Supabase, and deployed on Vercel.

## 2. System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         VERCEL                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                    Next.js 14+ App                        │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐   │  │
│  │  │   Pages     │  │   Route     │  │    Server       │   │  │
│  │  │  (App Router)│  │  Handlers   │  │   Actions       │   │  │
│  │  └─────────────┘  └─────────────┘  └─────────────────┘   │  │
│  │         │                │                  │             │  │
│  │         └────────────────┼──────────────────┘             │  │
│  │                          │                                │  │
│  │              ┌───────────▼───────────┐                   │  │
│  │              │  Supabase SSR Client  │                   │  │
│  │              └───────────────────────┘                   │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        SUPABASE                                  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │    Auth     │  │  PostgreSQL │  │       Storage           │  │
│  │  (Google +  │  │    + RLS    │  │   (Cover Images)        │  │
│  │   Email)    │  │             │  │                         │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

## 3. Next.js App Router Structure

### 3.1 Directory Layout

```
src/
├── app/
│   ├── (auth)/                    # Auth group (no layout nesting)
│   │   ├── login/
│   │   │   └── page.tsx           # Login page (email + Google)
│   │   ├── signup/
│   │   │   └── page.tsx           # Sign-up page
│   │   ├── callback/
│   │   │   └── route.ts           # OAuth callback handler
│   │   └── layout.tsx             # Minimal auth layout
│   │
│   ├── (public)/                  # Public browsing (guests allowed)
│   │   ├── page.tsx               # Home / landing page
│   │   ├── books/
│   │   │   ├── page.tsx           # Book catalog (grid view)
│   │   │   └── [id]/
│   │   │       └── page.tsx       # Book detail page
│   │   ├── bookshelf/
│   │   │   └── page.tsx           # Visual bookshelf view
│   │   └── layout.tsx             # Public layout with nav
│   │
│   ├── (protected)/               # Authenticated users only
│   │   ├── dashboard/
│   │   │   └── page.tsx           # Member dashboard
│   │   ├── my-loans/
│   │   │   └── page.tsx           # Current and past loans
│   │   ├── profile/
│   │   │   └── page.tsx           # User profile settings
│   │   └── layout.tsx             # Protected layout (auth check)
│   │
│   ├── (admin)/                   # Admin only
│   │   ├── admin/
│   │   │   ├── page.tsx           # Admin dashboard
│   │   │   ├── books/
│   │   │   │   ├── page.tsx       # Book management list
│   │   │   │   ├── new/
│   │   │   │   │   └── page.tsx   # Add new book form
│   │   │   │   └── [id]/
│   │   │   │       └── edit/
│   │   │   │           └── page.tsx  # Edit book form
│   │   │   ├── branches/
│   │   │   │   ├── page.tsx       # Branch management
│   │   │   │   └── new/
│   │   │   │       └── page.tsx   # Add branch
│   │   │   ├── members/
│   │   │   │   ├── page.tsx       # Member list
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx   # Member detail
│   │   │   └── loans/
│   │   │       └── page.tsx       # All loans overview
│   │   └── layout.tsx             # Admin layout (role check)
│   │
│   ├── api/                       # Route Handlers (REST-style)
│   │   ├── books/
│   │   │   ├── route.ts           # GET (list), POST (create)
│   │   │   ├── [id]/
│   │   │   │   └── route.ts       # GET, PATCH, DELETE
│   │   │   └── search/
│   │   │       └── route.ts       # GET (search with AI)
│   │   ├── branches/
│   │   │   ├── route.ts           # GET, POST
│   │   │   └── [id]/
│   │   │       └── route.ts       # GET, PATCH, DELETE
│   │   ├── loans/
│   │   │   ├── route.ts           # GET (list), POST (borrow)
│   │   │   └── [id]/
│   │   │       └── return/
│   │   │           └── route.ts   # POST (return book)
│   │   └── members/
│   │       ├── route.ts           # GET (list)
│   │       └── [id]/
│   │           └── route.ts       # GET, PATCH (role change)
│   │
│   ├── layout.tsx                 # Root layout
│   ├── globals.css                # Global styles + Tailwind
│   └── not-found.tsx              # 404 page
│
├── components/
│   ├── ui/                        # Reusable UI primitives
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── card.tsx
│   │   ├── modal.tsx
│   │   ├── skeleton.tsx
│   │   └── ...
│   ├── books/
│   │   ├── book-card.tsx          # Book card for grid
│   │   ├── book-form.tsx          # Add/edit book form
│   │   ├── book-detail.tsx        # Book detail display
│   │   └── book-spine.tsx         # Book spine for shelf
│   ├── bookshelf/
│   │   ├── bookshelf.tsx          # Visual bookshelf container
│   │   └── shelf-row.tsx          # Single shelf row
│   ├── loans/
│   │   ├── loan-card.tsx          # Loan display card
│   │   └── borrow-modal.tsx       # Confirm borrow modal
│   ├── layout/
│   │   ├── header.tsx             # Site header
│   │   ├── nav.tsx                # Navigation
│   │   ├── sidebar.tsx            # Admin sidebar
│   │   └── footer.tsx             # Site footer
│   └── auth/
│       ├── login-form.tsx         # Email/password login
│       ├── signup-form.tsx        # Registration form
│       └── google-button.tsx      # Google SSO button
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts              # Browser Supabase client
│   │   ├── server.ts              # Server Supabase client
│   │   ├── middleware.ts          # Auth middleware helper
│   │   └── types.ts               # Database types (generated)
│   ├── actions/                   # Server Actions
│   │   ├── books.ts               # Book mutations
│   │   ├── loans.ts               # Loan mutations
│   │   ├── branches.ts            # Branch mutations
│   │   └── auth.ts                # Auth actions
│   ├── hooks/
│   │   ├── use-user.ts            # Current user hook
│   │   ├── use-books.ts           # Books data hook
│   │   └── use-loans.ts           # Loans data hook
│   ├── utils/
│   │   ├── api-response.ts        # Consistent API response
│   │   ├── search.ts              # Search utilities
│   │   └── validation.ts          # Input validation
│   └── constants.ts               # App constants
│
├── types/
│   ├── database.ts                # Supabase generated types
│   ├── api.ts                     # API request/response types
│   └── index.ts                   # Shared types
│
└── middleware.ts                  # Next.js middleware (auth)
```

### 3.2 Server vs Client Components

| Component Type | Usage | Reason |
|----------------|-------|--------|
| **Server Components** | Pages, layouts, data fetching containers | Default for App Router, better performance, direct DB access |
| **Client Components** | Interactive forms, modals, bookshelf animations, search input | Requires useState, useEffect, event handlers |

**Rules:**
- Pages are Server Components by default
- Add `'use client'` only when interactivity is needed
- Fetch data in Server Components, pass to Client Components as props
- Use Server Actions for mutations from Client Components

### 3.3 Layouts

| Layout | Purpose | Auth Requirement |
|--------|---------|------------------|
| Root (`app/layout.tsx`) | HTML shell, fonts, providers | None |
| Auth (`(auth)/layout.tsx`) | Minimal centered layout | Redirect if logged in |
| Public (`(public)/layout.tsx`) | Header, nav, footer | None (guest-friendly) |
| Protected (`(protected)/layout.tsx`) | User nav, auth check | Must be logged in |
| Admin (`(admin)/layout.tsx`) | Admin sidebar, role check | Must be admin |

## 4. API Design

### 4.1 Response Shape

All API endpoints return a consistent shape:

```typescript
interface ApiResponse<T> {
  data: T | null;
  error: {
    message: string;
    code?: string;
  } | null;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
  };
}
```

### 4.2 Route Handlers (REST-style)

#### Books

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/api/books` | List books (paginated, filterable) | Public |
| POST | `/api/books` | Create book | Admin |
| GET | `/api/books/[id]` | Get book by ID | Public |
| PATCH | `/api/books/[id]` | Update book | Admin |
| DELETE | `/api/books/[id]` | Soft delete book | Admin |
| GET | `/api/books/search?q=` | Search books (AI-enhanced) | Public |

**GET /api/books Query Params:**
- `page` (number, default 1)
- `limit` (number, default 20, max 100)
- `branch_id` (uuid, optional)
- `genre` (string, optional)
- `sort` (title_asc, title_desc, created_at_desc)

#### Branches

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/api/branches` | List all branches | Public |
| POST | `/api/branches` | Create branch | Admin |
| GET | `/api/branches/[id]` | Get branch by ID | Public |
| PATCH | `/api/branches/[id]` | Update branch | Admin |
| DELETE | `/api/branches/[id]` | Delete branch | Admin |

#### Loans

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/api/loans` | List loans (own for member, all for admin) | Authenticated |
| POST | `/api/loans` | Borrow a book | Member |
| GET | `/api/loans/[id]` | Get loan by ID | Owner or Admin |
| POST | `/api/loans/[id]/return` | Return a book | Owner or Admin |

**POST /api/loans Body:**
```json
{
  "book_id": "uuid",
  "branch_id": "uuid"
}
```

#### Members (Admin only)

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/api/members` | List all members | Admin |
| GET | `/api/members/[id]` | Get member details | Admin |
| PATCH | `/api/members/[id]` | Update member role | Admin |

### 4.3 Server Actions

Server Actions are used for mutations from Client Components:

| Action | File | Description |
|--------|------|-------------|
| `createBook` | `lib/actions/books.ts` | Create new book |
| `updateBook` | `lib/actions/books.ts` | Update book details |
| `deleteBook` | `lib/actions/books.ts` | Soft delete book |
| `borrowBook` | `lib/actions/loans.ts` | Create loan record |
| `returnBook` | `lib/actions/loans.ts` | Mark loan as returned |
| `createBranch` | `lib/actions/branches.ts` | Create new branch |
| `updateBranch` | `lib/actions/branches.ts` | Update branch |
| `deleteBranch` | `lib/actions/branches.ts` | Delete branch |
| `updateMemberRole` | `lib/actions/auth.ts` | Change user role |
| `signOut` | `lib/actions/auth.ts` | Sign out user |

**Server Action Response Shape:**
```typescript
type ActionResult<T> = 
  | { success: true; data: T }
  | { success: false; error: string };
```

## 5. Authentication Flow

### 5.1 Supabase Auth with SSR

Using `@supabase/ssr` for cookie-based sessions:

```
┌─────────┐    ┌──────────┐    ┌─────────────┐    ┌──────────┐
│ Browser │───▶│  Next.js │───▶│  Supabase   │───▶│ Provider │
│         │◀───│  Server  │◀───│    Auth     │◀───│ (Google) │
└─────────┘    └──────────┘    └─────────────┘    └──────────┘
     │              │
     │  Cookie      │
     │◀─────────────│
```

### 5.2 Auth Pages & Callbacks

1. **Login Page** (`/login`): Email/password form + Google button
2. **Signup Page** (`/signup`): Registration form
3. **OAuth Callback** (`/callback`): Handles OAuth redirect, sets cookie

### 5.3 Middleware Protection

```typescript
// middleware.ts
export async function middleware(request: NextRequest) {
  // Refresh session
  // Protect /dashboard, /my-loans, /profile, /admin routes
  // Redirect unauthenticated users to /login
  // Redirect non-admin users from /admin to /dashboard
}
```

## 6. Database Schema Overview

See `schema.sql` for full DDL. Key entities:

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│  profiles   │       │   branches  │       │   genres    │
├─────────────┤       ├─────────────┤       ├─────────────┤
│ id (FK auth)│       │ id          │       │ id          │
│ email       │       │ name        │       │ name        │
│ full_name   │       │ address     │       │ slug        │
│ role        │       │ description │       └─────────────┘
│ avatar_url  │       └─────────────┘
└─────────────┘              │
      │                      │
      │         ┌────────────┴────────────┐
      │         │                         │
      ▼         ▼                         │
┌─────────────────────┐                   │
│       books         │                   │
├─────────────────────┤                   │
│ id                  │                   │
│ title               │                   │
│ author              │                   │
│ genre_id (FK)       │                   │
│ branch_id (FK)      │◀──────────────────┘
│ publisher           │
│ publication_year    │
│ description         │
│ cover_image_url     │
│ total_copies        │
│ available_copies    │
│ is_deleted          │
└─────────────────────┘
           │
           │
           ▼
┌─────────────────────┐
│       loans         │
├─────────────────────┤
│ id                  │
│ book_id (FK)        │
│ user_id (FK)        │
│ branch_id (FK)      │
│ borrowed_at         │
│ due_at              │
│ returned_at         │
│ status              │
└─────────────────────┘
```

## 7. Row-Level Security (RLS) Strategy

| Table | Public Read | Authenticated Read | Write |
|-------|-------------|-------------------|-------|
| profiles | Own only | Own only | Own only |
| branches | All | All | Admin only |
| genres | All | All | Admin only |
| books | Non-deleted | Non-deleted | Admin only |
| loans | None | Own loans | Own create, admin manage |

## 8. Search Implementation

### 8.1 Basic Search

PostgreSQL full-text search with `tsvector`:

```sql
-- Search vector column on books
search_vector tsvector GENERATED ALWAYS AS (
  setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
  setweight(to_tsvector('english', coalesce(author, '')), 'B') ||
  setweight(to_tsvector('english', coalesce(description, '')), 'C')
) STORED;

-- GIN index for fast search
CREATE INDEX books_search_idx ON books USING GIN(search_vector);
```

### 8.2 AI Enhancement (Minimal)

- Typo tolerance via `pg_trgm` extension (trigram similarity)
- Basic synonym expansion in application layer
- No external AI APIs required

```sql
-- Trigram index for fuzzy matching
CREATE INDEX books_title_trgm_idx ON books USING GIN(title gin_trgm_ops);
```

## 9. File Storage (Optional)

Cover images can be:
1. **URL-based** (external URLs stored in `cover_image_url`)
2. **Supabase Storage** (if uploads needed)

For MVP, using external URLs is simpler. Storage can be added later.

## 10. Environment Variables

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxx

# Only on server (never expose)
SUPABASE_SERVICE_ROLE_KEY=xxx

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 11. Deployment Architecture

```
┌─────────────────┐
│     Vercel      │
│  ┌───────────┐  │
│  │  Edge     │  │  ◀── Middleware (auth)
│  │  Network  │  │
│  └───────────┘  │
│  ┌───────────┐  │
│  │ Serverless│  │  ◀── Route Handlers, Server Components
│  │ Functions │  │
│  └───────────┘  │
│  ┌───────────┐  │
│  │  Static   │  │  ◀── Client JS, CSS, Images
│  │  Assets   │  │
│  └───────────┘  │
└─────────────────┘
        │
        ▼
┌─────────────────┐
│    Supabase     │
│  (PostgreSQL)   │
└─────────────────┘
```

---

**Document Version**: 1.0  
**Last Updated**: 2026-02-23  
**Status**: Awaiting Approval
