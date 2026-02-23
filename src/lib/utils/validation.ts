import { z } from 'zod'

export const bookSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  author: z.string().min(1, 'Author is required').max(255),
  genre_id: z.string().uuid().nullable().optional(),
  branch_id: z.string().uuid('Branch is required'),
  publisher: z.string().max(255).nullable().optional(),
  publication_year: z.number().int().min(1000).max(new Date().getFullYear()).nullable().optional(),
  description: z.string().max(5000).nullable().optional(),
  cover_image_url: z.string().url().nullable().optional().or(z.literal('')),
  total_copies: z.number().int().min(0).default(1),
})

export const branchSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  address: z.string().max(255).nullable().optional(),
  description: z.string().max(1000).nullable().optional(),
})

export const signUpSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  fullName: z.string().min(1, 'Name is required').max(100),
})

export const signInSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export type BookFormData = z.infer<typeof bookSchema>
export type BranchFormData = z.infer<typeof branchSchema>
export type SignUpFormData = z.infer<typeof signUpSchema>
export type SignInFormData = z.infer<typeof signInSchema>
