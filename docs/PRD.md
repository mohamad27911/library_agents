# Mini Library Management System — Product Requirements Document

## 1. Problem Statement

Small to medium organizations with multiple branches need a simple, modern way to manage their book collections and lending operations. Existing solutions are either too complex, outdated, or lack the visual appeal that encourages user engagement. This system provides a clean, intuitive library management experience with a distinctive visual bookshelf interface.

## 2. Goals

- Enable efficient book catalog management across multiple library branches
- Provide a seamless borrowing and returning experience for members
- Offer a visually engaging bookshelf interface that reflects actual inventory
- Support both authenticated members and guest browsing
- Deliver a modern, premium UI that stands out from generic library software

## 3. User Personas & Roles

### 3.1 Admin
- **Description**: Library system administrator with full control
- **Permissions**: 
  - Manage all books (CRUD) across all branches
  - Manage branches (add, edit, delete)
  - View all loans and borrowing history
  - Manage member accounts
  - Access system-wide analytics
  - Configure system settings

### 3.2 Member
- **Description**: Registered library user who can borrow books
- **Permissions**:
  - Browse and search book catalog
  - View book details and availability
  - Borrow available books (check-out)
  - Return borrowed books (check-in)
  - View personal borrowing history
  - Manage own profile

### 3.3 Guest (Unauthenticated)
- **Description**: Visitor who has not signed in
- **Permissions**:
  - Browse and search book catalog (read-only)
  - View book details and availability
  - View visual bookshelf
  - Cannot borrow or interact with loan system

## 4. User Stories & Acceptance Criteria

### 4.1 Authentication

#### US-AUTH-1: Email/Password Sign-up
**As a** visitor, **I want to** create an account with email and password, **so that** I can borrow books.

**Acceptance Criteria:**
- Sign-up form with email, password, and name fields
- Email validation and password strength requirements (min 8 chars)
- Email verification flow
- Automatic profile creation upon sign-up
- New users assigned "member" role by default

#### US-AUTH-2: Google SSO Sign-in
**As a** visitor, **I want to** sign in with my Google account, **so that** I can access the library quickly.

**Acceptance Criteria:**
- "Sign in with Google" button on login page
- OAuth flow redirects to Google and back
- Profile auto-created from Google account data
- Existing users can link Google account

#### US-AUTH-3: Sign-out
**As a** logged-in user, **I want to** sign out, **so that** I can secure my session.

**Acceptance Criteria:**
- Sign-out button in navigation
- Session cleared on sign-out
- Redirect to home page

### 4.2 Book Management (Admin Only)

#### US-BOOK-1: Add New Book
**As an** admin, **I want to** add a new book to the catalog, **so that** members can discover and borrow it.

**Acceptance Criteria:**
- Form with fields: title (required), author (required), genre, publisher, publication year, description, cover image URL, number of copies, branch assignment
- Validation for required fields
- Success confirmation with option to add another
- Book immediately appears in catalog

#### US-BOOK-2: Edit Book Details
**As an** admin, **I want to** edit book information, **so that** the catalog stays accurate.

**Acceptance Criteria:**
- Edit form pre-populated with current values
- All fields editable except internal ID
- Changes saved with confirmation
- Audit trail of who edited and when (optional)

#### US-BOOK-3: Delete Book
**As an** admin, **I want to** remove a book from the catalog, **so that** outdated entries are cleaned up.

**Acceptance Criteria:**
- Delete confirmation modal
- Cannot delete if book has active loans
- Soft delete preferred (archive, not permanent removal)
- Book no longer appears in catalog after deletion

#### US-BOOK-4: Manage Copies
**As an** admin, **I want to** adjust the number of copies for a book, **so that** availability reflects reality.

**Acceptance Criteria:**
- Increment/decrement copy count
- Cannot reduce below number currently on loan
- Available copies calculated as: total copies - active loans

### 4.3 Branch Management (Admin Only)

#### US-BRANCH-1: Add Branch
**As an** admin, **I want to** add a new library branch, **so that** books can be organized by location.

**Acceptance Criteria:**
- Form with: branch name (required), address, description
- Branch appears in branch selector after creation

#### US-BRANCH-2: Edit/Delete Branch
**As an** admin, **I want to** update or remove branches, **so that** the system reflects current locations.

**Acceptance Criteria:**
- Edit form for branch details
- Cannot delete branch with active inventory (must reassign or remove books first)

### 4.4 Book Browsing & Search

#### US-BROWSE-1: View Book Catalog
**As a** user (guest or member), **I want to** browse the book catalog, **so that** I can discover books.

**Acceptance Criteria:**
- Grid or list view of books with cover, title, author
- Pagination or infinite scroll for large catalogs
- Filter by branch
- Sort by title, author, or recently added

#### US-BROWSE-2: Search Books
**As a** user, **I want to** search for books, **so that** I can find specific titles quickly.

**Acceptance Criteria:**
- Search input in header/prominent location
- Search across: title, author, genre, publisher, description
- Results displayed as user types (debounced)
- "No results" state with suggestions
- **AI Enhancement**: Basic search improvement (typo tolerance, synonym matching)

#### US-BROWSE-3: View Book Details
**As a** user, **I want to** see full details of a book, **so that** I can decide whether to borrow it.

**Acceptance Criteria:**
- Detail page with: cover image, title, author, genre, publisher, year, description
- Availability status (X of Y copies available)
- Branch location(s)
- "Borrow" button (members only, hidden for guests)

### 4.5 Visual Bookshelf

#### US-SHELF-1: View Bookshelf
**As a** user, **I want to** see a visual bookshelf representation, **so that** I get an engaging view of the library.

**Acceptance Criteria:**
- Literal bookshelf UI with books displayed as spines on shelves
- Number of visible books reflects actual catalog size
- Books grouped by shelf (rows)
- Responsive design (fewer books per shelf on mobile)
- Click on book spine to view details

#### US-SHELF-2: Bookshelf Filtering
**As a** user, **I want to** filter the bookshelf by branch or genre, **so that** I can focus on relevant books.

**Acceptance Criteria:**
- Filter controls above bookshelf
- Shelf updates dynamically when filter applied
- Empty state if no books match filter

### 4.6 Check-out (Borrowing)

#### US-LOAN-1: Borrow a Book
**As a** member, **I want to** borrow an available book, **so that** I can read it.

**Acceptance Criteria:**
- "Borrow" button on book detail page (only if copies available)
- Confirm borrow modal with due date (14 days from today)
- Loan record created with: user, book, branch, borrow date, due date
- Available copies decremented by 1
- Confirmation message with due date

#### US-LOAN-2: View My Loans
**As a** member, **I want to** see my current and past loans, **so that** I know what I have borrowed.

**Acceptance Criteria:**
- "My Loans" page showing active loans
- Each loan shows: book title, cover, borrow date, due date, status
- Visual indicator for overdue books
- History tab for returned books

### 4.7 Check-in (Returning)

#### US-RETURN-1: Return a Book
**As a** member, **I want to** return a borrowed book, **so that** it becomes available for others.

**Acceptance Criteria:**
- "Return" button on loan card or book detail
- Confirm return modal
- Loan marked as returned with return date
- Available copies incremented by 1
- Confirmation message

### 4.8 Member Management (Admin)

#### US-MEMBER-1: View Members
**As an** admin, **I want to** see all registered members, **so that** I can manage the user base.

**Acceptance Criteria:**
- Table of members: name, email, role, join date, active loans count
- Search/filter by name or email
- Click to view member details

#### US-MEMBER-2: Promote/Demote User
**As an** admin, **I want to** change a user's role, **so that** I can grant or revoke admin access.

**Acceptance Criteria:**
- Role dropdown on member detail page
- Cannot demote self (prevent lockout)
- Change takes effect immediately

## 5. Non-Functional Requirements

### 5.1 Performance
- Page load under 2 seconds on 3G connection
- Search results appear within 500ms of typing
- Smooth animations (60fps) for bookshelf and transitions
- Support up to 1,000 books and 100 concurrent users

### 5.2 Security
- All API endpoints protected by authentication (except public browse)
- Row-Level Security (RLS) on all database tables
- No tokens stored in localStorage (use HTTP-only cookies)
- Input sanitization on all forms
- HTTPS enforced in production

### 5.3 Accessibility
- WCAG 2.1 AA compliance
- Keyboard navigation for all interactive elements
- Screen reader friendly with proper ARIA labels
- Sufficient color contrast

### 5.4 Responsive Design
- Mobile-first approach
- Breakpoints: mobile (<640px), tablet (640-1024px), desktop (>1024px)
- Bookshelf adapts to screen width

## 6. Technical Constraints

- **Frontend**: Next.js 14+ with App Router, TypeScript (strict), Tailwind CSS
- **Backend**: Next.js Route Handlers and Server Actions
- **Database**: Supabase (PostgreSQL with RLS)
- **Auth**: Supabase Auth with Google SSO and email/password
- **Deployment**: Vercel
- **AI**: Basic search enhancement only (no external AI APIs required)

## 7. Out of Scope (Future Work)

- Late fees and fine management
- Loan renewals
- Reservation/hold system
- Book reviews and ratings
- Notification system (email reminders)
- Barcode/QR code scanning
- Mobile native app
- Advanced AI features (recommendations, chat, summaries)
- Import/export functionality
- Multi-language support

## 8. Success Metrics

- Admin can add a book in under 60 seconds
- Member can find and borrow a book in under 30 seconds
- Zero security vulnerabilities in production
- 95% uptime in first month post-launch

---

**Document Version**: 1.0  
**Last Updated**: 2026-02-23  
**Status**: Awaiting Approval
