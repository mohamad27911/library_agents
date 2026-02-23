export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type UserRole = 'admin' | 'member'
export type LoanStatus = 'active' | 'returned' | 'overdue'

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          role: UserRole
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          role?: UserRole
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          role?: UserRole
          created_at?: string
          updated_at?: string
        }
      }
      branches: {
        Row: {
          id: string
          name: string
          address: string | null
          description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          address?: string | null
          description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          address?: string | null
          description?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      genres: {
        Row: {
          id: string
          name: string
          slug: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          created_at?: string
        }
      }
      books: {
        Row: {
          id: string
          title: string
          author: string
          genre_id: string | null
          branch_id: string
          publisher: string | null
          publication_year: number | null
          description: string | null
          cover_image_url: string | null
          total_copies: number
          available_copies: number
          is_deleted: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          author: string
          genre_id?: string | null
          branch_id: string
          publisher?: string | null
          publication_year?: number | null
          description?: string | null
          cover_image_url?: string | null
          total_copies?: number
          available_copies?: number
          is_deleted?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          author?: string
          genre_id?: string | null
          branch_id?: string
          publisher?: string | null
          publication_year?: number | null
          description?: string | null
          cover_image_url?: string | null
          total_copies?: number
          available_copies?: number
          is_deleted?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      loans: {
        Row: {
          id: string
          book_id: string
          user_id: string
          branch_id: string
          borrowed_at: string
          due_at: string
          returned_at: string | null
          status: LoanStatus
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          book_id: string
          user_id: string
          branch_id: string
          borrowed_at?: string
          due_at?: string
          returned_at?: string | null
          status?: LoanStatus
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          book_id?: string
          user_id?: string
          branch_id?: string
          borrowed_at?: string
          due_at?: string
          returned_at?: string | null
          status?: LoanStatus
          created_at?: string
          updated_at?: string
        }
      }
    }
    Functions: {
      checkout_book: {
        Args: {
          p_book_id: string
          p_user_id: string
          p_branch_id: string
        }
        Returns: {
          success: boolean
          loan_id: string | null
          error_message: string | null
        }[]
      }
      checkin_book: {
        Args: {
          p_loan_id: string
          p_user_id: string
        }
        Returns: {
          success: boolean
          error_message: string | null
        }[]
      }
      search_books: {
        Args: {
          p_query: string
          p_branch_id?: string | null
          p_genre_id?: string | null
          p_limit?: number
          p_offset?: number
        }
        Returns: {
          id: string
          title: string
          author: string
          genre_id: string | null
          genre_name: string | null
          branch_id: string
          branch_name: string | null
          publisher: string | null
          publication_year: number | null
          description: string | null
          cover_image_url: string | null
          total_copies: number
          available_copies: number
          rank: number
        }[]
      }
    }
  }
}

export type Profile = Database['public']['Tables']['profiles']['Row']
export type ProfileUpdate = Database['public']['Tables']['profiles']['Update']
export type Branch = Database['public']['Tables']['branches']['Row']
export type Genre = Database['public']['Tables']['genres']['Row']
export type Book = Database['public']['Tables']['books']['Row']
export type Loan = Database['public']['Tables']['loans']['Row']

export type BookInsert = Database['public']['Tables']['books']['Insert']
export type BookUpdate = Database['public']['Tables']['books']['Update']
export type BranchInsert = Database['public']['Tables']['branches']['Insert']
export type BranchUpdate = Database['public']['Tables']['branches']['Update']

export interface BookWithRelations extends Book {
  genre?: Genre | null
  branch?: Branch | null
}

export interface LoanWithRelations extends Loan {
  book?: Book | null
  branch?: Branch | null
  profile?: Profile | null
}
