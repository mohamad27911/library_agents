# Mini Library Management System

A modern, multi-branch library management system built with Next.js 14, Supabase, and Tailwind CSS.

## Features

- **Book Management**: Add, edit, and delete books with rich metadata (title, author, genre, publisher, year, description, cover image)
- **Multi-Branch Support**: Organize books across multiple library branches
- **Check-in/Check-out**: Members can borrow and return books with a 14-day loan period
- **Visual Bookshelf**: A beautiful bookshelf UI with book spines you can click to view details
- **Search**: Full-text search with typo tolerance across titles, authors, and descriptions
- **Authentication**: Email/password and Google SSO via Supabase Auth
- **Role-Based Access**: Admin and Member roles with appropriate permissions
- **Guest Browsing**: Unauthenticated users can browse the catalog

## Tech Stack

- **Frontend**: Next.js 14+ (App Router), TypeScript, Tailwind CSS
- **Backend**: Next.js Route Handlers & Server Actions
- **Database**: Supabase (PostgreSQL with RLS)
- **Authentication**: Supabase Auth with SSO
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account

### Environment Variables

Create a `.env.local` file in the root directory:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd mini-library
```

2. Install dependencies:
```bash
npm install
```

3. Set up your environment variables (see above)

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

### Database Setup

The database schema is defined in `/docs/schema.sql`. To set up a new Supabase project:

1. Create a new project in Supabase
2. Run the SQL migrations in the SQL Editor (or use Supabase CLI)
3. Enable Google OAuth in Authentication > Providers (optional)
4. Update your environment variables with the new project credentials

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (auth)/            # Authentication pages (login, signup)
│   ├── (public)/          # Public pages (home, books, bookshelf)
│   ├── (protected)/       # Protected pages (dashboard, my-loans)
│   └── (admin)/           # Admin pages (manage books, branches, members)
├── components/            # React components
│   ├── ui/               # Reusable UI primitives
│   ├── books/            # Book-related components
│   ├── bookshelf/        # Visual bookshelf components
│   ├── loans/            # Loan-related components
│   ├── auth/             # Authentication components
│   └── layout/           # Layout components
├── lib/                  # Utilities and server actions
│   ├── supabase/         # Supabase client configuration
│   ├── actions/          # Server actions for mutations
│   └── utils/            # Helper utilities
└── types/                # TypeScript type definitions
```

## User Roles

### Admin
- Full access to all features
- Manage books (CRUD)
- Manage branches
- View all members and loans
- Promote/demote users

### Member
- Browse and search books
- Borrow and return books
- View personal loan history

### Guest (Unauthenticated)
- Browse and search books (read-only)
- View bookshelf

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/books` | List books |
| POST | `/api/books` | Create book (admin) |
| GET | `/api/books/[id]` | Get book details |
| PATCH | `/api/books/[id]` | Update book (admin) |
| DELETE | `/api/books/[id]` | Delete book (admin) |
| GET | `/api/branches` | List branches |
| POST | `/api/loans` | Borrow book |
| POST | `/api/loans/[id]/return` | Return book |

## Scripts

```bash
npm run dev       # Start development server
npm run build     # Build for production
npm run start     # Start production server
npm run lint      # Run ESLint
```

## Deployment

### Vercel

1. Push your code to GitHub
2. Import the repository in Vercel
3. Add environment variables
4. Deploy

### Environment Variables for Production

Make sure to set the following in your Vercel project:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_APP_URL` (your production URL)

## License

MIT
