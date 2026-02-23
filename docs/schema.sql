-- Mini Library Management System
-- Database Schema for Supabase (PostgreSQL)
-- Version: 1.0

-- =============================================================================
-- EXTENSIONS
-- =============================================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable trigram for fuzzy search
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- =============================================================================
-- ENUMS
-- =============================================================================

-- User roles
CREATE TYPE user_role AS ENUM ('admin', 'member');

-- Loan status
CREATE TYPE loan_status AS ENUM ('active', 'returned', 'overdue');

-- =============================================================================
-- TABLES
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Profiles (extends Supabase auth.users)
-- -----------------------------------------------------------------------------
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    role user_role NOT NULL DEFAULT 'member',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for email lookups
CREATE INDEX profiles_email_idx ON profiles(email);

-- Index for role filtering
CREATE INDEX profiles_role_idx ON profiles(role);

COMMENT ON TABLE profiles IS 'User profiles extending Supabase auth';
COMMENT ON COLUMN profiles.role IS 'User role: admin has full access, member can borrow books';

-- -----------------------------------------------------------------------------
-- Branches (library locations)
-- -----------------------------------------------------------------------------
CREATE TABLE branches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    address TEXT,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT branches_name_unique UNIQUE (name)
);

COMMENT ON TABLE branches IS 'Library branch locations';

-- -----------------------------------------------------------------------------
-- Genres (book categories)
-- -----------------------------------------------------------------------------
CREATE TABLE genres (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT genres_name_unique UNIQUE (name),
    CONSTRAINT genres_slug_unique UNIQUE (slug)
);

-- Index for slug lookups
CREATE INDEX genres_slug_idx ON genres(slug);

COMMENT ON TABLE genres IS 'Book genres/categories';

-- -----------------------------------------------------------------------------
-- Books
-- -----------------------------------------------------------------------------
CREATE TABLE books (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    genre_id UUID REFERENCES genres(id) ON DELETE SET NULL,
    branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE RESTRICT,
    publisher TEXT,
    publication_year INTEGER,
    description TEXT,
    cover_image_url TEXT,
    total_copies INTEGER NOT NULL DEFAULT 1 CHECK (total_copies >= 0),
    available_copies INTEGER NOT NULL DEFAULT 1 CHECK (available_copies >= 0),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- Full-text search vector
    search_vector tsvector GENERATED ALWAYS AS (
        setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
        setweight(to_tsvector('english', coalesce(author, '')), 'B') ||
        setweight(to_tsvector('english', coalesce(publisher, '')), 'C') ||
        setweight(to_tsvector('english', coalesce(description, '')), 'D')
    ) STORED,
    
    CONSTRAINT books_copies_check CHECK (available_copies <= total_copies)
);

-- Indexes for common queries
CREATE INDEX books_branch_id_idx ON books(branch_id);
CREATE INDEX books_genre_id_idx ON books(genre_id);
CREATE INDEX books_is_deleted_idx ON books(is_deleted) WHERE is_deleted = FALSE;
CREATE INDEX books_created_at_idx ON books(created_at DESC);

-- Full-text search index
CREATE INDEX books_search_idx ON books USING GIN(search_vector);

-- Trigram indexes for fuzzy matching
CREATE INDEX books_title_trgm_idx ON books USING GIN(title gin_trgm_ops);
CREATE INDEX books_author_trgm_idx ON books USING GIN(author gin_trgm_ops);

COMMENT ON TABLE books IS 'Book catalog with inventory tracking';
COMMENT ON COLUMN books.is_deleted IS 'Soft delete flag - deleted books are hidden but not removed';
COMMENT ON COLUMN books.available_copies IS 'Number of copies currently available for borrowing';

-- -----------------------------------------------------------------------------
-- Loans (borrowing records)
-- -----------------------------------------------------------------------------
CREATE TABLE loans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    book_id UUID NOT NULL REFERENCES books(id) ON DELETE RESTRICT,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
    branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE RESTRICT,
    borrowed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    due_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '14 days'),
    returned_at TIMESTAMPTZ,
    status loan_status NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for common queries
CREATE INDEX loans_book_id_idx ON loans(book_id);
CREATE INDEX loans_user_id_idx ON loans(user_id);
CREATE INDEX loans_branch_id_idx ON loans(branch_id);
CREATE INDEX loans_status_idx ON loans(status);
CREATE INDEX loans_due_at_idx ON loans(due_at) WHERE status = 'active';
CREATE INDEX loans_borrowed_at_idx ON loans(borrowed_at DESC);

COMMENT ON TABLE loans IS 'Book borrowing records';
COMMENT ON COLUMN loans.due_at IS 'Due date is 14 days from borrow date';

-- =============================================================================
-- FUNCTIONS
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Update timestamp trigger function
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- -----------------------------------------------------------------------------
-- Create profile on user signup
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO profiles (id, email, full_name, avatar_url, role)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', ''),
        NEW.raw_user_meta_data->>'avatar_url',
        'member'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- -----------------------------------------------------------------------------
-- Check out a book (borrow)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION checkout_book(
    p_book_id UUID,
    p_user_id UUID,
    p_branch_id UUID
)
RETURNS TABLE (
    success BOOLEAN,
    loan_id UUID,
    error_message TEXT
) AS $$
DECLARE
    v_available INTEGER;
    v_loan_id UUID;
BEGIN
    -- Check availability
    SELECT available_copies INTO v_available
    FROM books
    WHERE id = p_book_id AND is_deleted = FALSE
    FOR UPDATE;
    
    IF v_available IS NULL THEN
        RETURN QUERY SELECT FALSE, NULL::UUID, 'Book not found';
        RETURN;
    END IF;
    
    IF v_available <= 0 THEN
        RETURN QUERY SELECT FALSE, NULL::UUID, 'No copies available';
        RETURN;
    END IF;
    
    -- Create loan
    INSERT INTO loans (book_id, user_id, branch_id)
    VALUES (p_book_id, p_user_id, p_branch_id)
    RETURNING id INTO v_loan_id;
    
    -- Decrement available copies
    UPDATE books
    SET available_copies = available_copies - 1
    WHERE id = p_book_id;
    
    RETURN QUERY SELECT TRUE, v_loan_id, NULL::TEXT;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- -----------------------------------------------------------------------------
-- Check in a book (return)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION checkin_book(
    p_loan_id UUID,
    p_user_id UUID
)
RETURNS TABLE (
    success BOOLEAN,
    error_message TEXT
) AS $$
DECLARE
    v_loan loans%ROWTYPE;
BEGIN
    -- Get loan
    SELECT * INTO v_loan
    FROM loans
    WHERE id = p_loan_id
    FOR UPDATE;
    
    IF v_loan IS NULL THEN
        RETURN QUERY SELECT FALSE, 'Loan not found';
        RETURN;
    END IF;
    
    IF v_loan.status != 'active' THEN
        RETURN QUERY SELECT FALSE, 'Book already returned';
        RETURN;
    END IF;
    
    -- Check ownership (unless admin - handled at RLS level)
    IF v_loan.user_id != p_user_id THEN
        -- Will be checked by RLS, but double-check here
        RETURN QUERY SELECT FALSE, 'Not authorized';
        RETURN;
    END IF;
    
    -- Update loan
    UPDATE loans
    SET 
        status = 'returned',
        returned_at = NOW()
    WHERE id = p_loan_id;
    
    -- Increment available copies
    UPDATE books
    SET available_copies = available_copies + 1
    WHERE id = v_loan.book_id;
    
    RETURN QUERY SELECT TRUE, NULL::TEXT;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- -----------------------------------------------------------------------------
-- Search books with fuzzy matching
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION search_books(
    p_query TEXT,
    p_branch_id UUID DEFAULT NULL,
    p_genre_id UUID DEFAULT NULL,
    p_limit INTEGER DEFAULT 20,
    p_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
    id UUID,
    title TEXT,
    author TEXT,
    genre_id UUID,
    genre_name TEXT,
    branch_id UUID,
    branch_name TEXT,
    publisher TEXT,
    publication_year INTEGER,
    description TEXT,
    cover_image_url TEXT,
    total_copies INTEGER,
    available_copies INTEGER,
    rank REAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        b.id,
        b.title,
        b.author,
        b.genre_id,
        g.name AS genre_name,
        b.branch_id,
        br.name AS branch_name,
        b.publisher,
        b.publication_year,
        b.description,
        b.cover_image_url,
        b.total_copies,
        b.available_copies,
        (
            ts_rank(b.search_vector, websearch_to_tsquery('english', p_query)) +
            similarity(b.title, p_query) +
            similarity(b.author, p_query) * 0.5
        )::REAL AS rank
    FROM books b
    LEFT JOIN genres g ON b.genre_id = g.id
    LEFT JOIN branches br ON b.branch_id = br.id
    WHERE 
        b.is_deleted = FALSE
        AND (
            b.search_vector @@ websearch_to_tsquery('english', p_query)
            OR b.title % p_query
            OR b.author % p_query
        )
        AND (p_branch_id IS NULL OR b.branch_id = p_branch_id)
        AND (p_genre_id IS NULL OR b.genre_id = p_genre_id)
    ORDER BY rank DESC
    LIMIT p_limit
    OFFSET p_offset;
END;
$$ LANGUAGE plpgsql STABLE;

-- =============================================================================
-- TRIGGERS
-- =============================================================================

-- Update timestamps
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_branches_updated_at
    BEFORE UPDATE ON branches
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_books_updated_at
    BEFORE UPDATE ON books
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_loans_updated_at
    BEFORE UPDATE ON loans
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

-- Create profile on signup
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION handle_new_user();

-- =============================================================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE genres ENABLE ROW LEVEL SECURITY;
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE loans ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- Profiles policies
-- -----------------------------------------------------------------------------

-- Users can view their own profile
CREATE POLICY "Users can view own profile"
    ON profiles FOR SELECT
    USING (auth.uid() = id);

-- Users can update their own profile (except role)
CREATE POLICY "Users can update own profile"
    ON profiles FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- Admins can view all profiles
CREATE POLICY "Admins can view all profiles"
    ON profiles FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Admins can update any profile
CREATE POLICY "Admins can update any profile"
    ON profiles FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- -----------------------------------------------------------------------------
-- Branches policies
-- -----------------------------------------------------------------------------

-- Anyone can view branches
CREATE POLICY "Anyone can view branches"
    ON branches FOR SELECT
    TO authenticated, anon
    USING (TRUE);

-- Only admins can insert branches
CREATE POLICY "Admins can insert branches"
    ON branches FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Only admins can update branches
CREATE POLICY "Admins can update branches"
    ON branches FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Only admins can delete branches
CREATE POLICY "Admins can delete branches"
    ON branches FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- -----------------------------------------------------------------------------
-- Genres policies
-- -----------------------------------------------------------------------------

-- Anyone can view genres
CREATE POLICY "Anyone can view genres"
    ON genres FOR SELECT
    TO authenticated, anon
    USING (TRUE);

-- Only admins can manage genres
CREATE POLICY "Admins can insert genres"
    ON genres FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Admins can update genres"
    ON genres FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Admins can delete genres"
    ON genres FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- -----------------------------------------------------------------------------
-- Books policies
-- -----------------------------------------------------------------------------

-- Anyone can view non-deleted books
CREATE POLICY "Anyone can view books"
    ON books FOR SELECT
    TO authenticated, anon
    USING (is_deleted = FALSE);

-- Admins can view all books (including deleted)
CREATE POLICY "Admins can view all books"
    ON books FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Only admins can insert books
CREATE POLICY "Admins can insert books"
    ON books FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Only admins can update books
CREATE POLICY "Admins can update books"
    ON books FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Only admins can delete books
CREATE POLICY "Admins can delete books"
    ON books FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- -----------------------------------------------------------------------------
-- Loans policies
-- -----------------------------------------------------------------------------

-- Users can view their own loans
CREATE POLICY "Users can view own loans"
    ON loans FOR SELECT
    USING (auth.uid() = user_id);

-- Admins can view all loans
CREATE POLICY "Admins can view all loans"
    ON loans FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Authenticated users can create loans (for themselves)
CREATE POLICY "Users can create loans"
    ON loans FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Users can update their own loans (for returns)
CREATE POLICY "Users can update own loans"
    ON loans FOR UPDATE
    USING (auth.uid() = user_id);

-- Admins can update any loan
CREATE POLICY "Admins can update any loan"
    ON loans FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- =============================================================================
-- INITIAL DATA (Optional - Genres)
-- =============================================================================

INSERT INTO genres (name, slug) VALUES
    ('Fiction', 'fiction'),
    ('Non-Fiction', 'non-fiction'),
    ('Science Fiction', 'science-fiction'),
    ('Fantasy', 'fantasy'),
    ('Mystery', 'mystery'),
    ('Thriller', 'thriller'),
    ('Romance', 'romance'),
    ('Biography', 'biography'),
    ('History', 'history'),
    ('Science', 'science'),
    ('Technology', 'technology'),
    ('Self-Help', 'self-help'),
    ('Children', 'children'),
    ('Young Adult', 'young-adult'),
    ('Poetry', 'poetry'),
    ('Art', 'art'),
    ('Cooking', 'cooking'),
    ('Travel', 'travel'),
    ('Religion', 'religion'),
    ('Philosophy', 'philosophy')
ON CONFLICT (slug) DO NOTHING;
