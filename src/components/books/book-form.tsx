'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { createBook, updateBook } from '@/lib/actions/books'
import type { Book, Genre, Branch } from '@/types/database'

interface BookFormProps {
  book?: Book
  genres: Genre[]
  branches: Branch[]
}

export function BookForm({ book, genres, branches }: BookFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    title: book?.title || '',
    author: book?.author || '',
    genre_id: book?.genre_id || '',
    branch_id: book?.branch_id || '',
    publisher: book?.publisher || '',
    publication_year: book?.publication_year?.toString() || '',
    description: book?.description || '',
    cover_image_url: book?.cover_image_url || '',
    total_copies: book?.total_copies?.toString() || '1',
  })

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const data = {
      title: formData.title,
      author: formData.author,
      genre_id: formData.genre_id || null,
      branch_id: formData.branch_id,
      publisher: formData.publisher || null,
      publication_year: formData.publication_year ? parseInt(formData.publication_year) : null,
      description: formData.description || null,
      cover_image_url: formData.cover_image_url || null,
      total_copies: parseInt(formData.total_copies) || 1,
    }

    const result = book
      ? await updateBook(book.id, data)
      : await createBook(data)

    setLoading(false)

    if (!result.success) {
      setError(result.error)
      return
    }

    router.push('/admin/books')
    router.refresh()
  }

  const genreOptions = genres.map((g) => ({ value: g.id, label: g.name }))
  const branchOptions = branches.map((b) => ({ value: b.id, label: b.name }))

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-4 bg-burgundy-50 border border-burgundy-200 rounded-lg text-burgundy-700 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Input
          label="Title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          required
          placeholder="Enter book title"
        />

        <Input
          label="Author"
          name="author"
          value={formData.author}
          onChange={handleChange}
          required
          placeholder="Enter author name"
        />

        <Select
          label="Genre"
          name="genre_id"
          value={formData.genre_id}
          onChange={handleChange}
          options={genreOptions}
          placeholder="Select a genre"
        />

        <Select
          label="Branch"
          name="branch_id"
          value={formData.branch_id}
          onChange={handleChange}
          options={branchOptions}
          placeholder="Select a branch"
          required
        />

        <Input
          label="Publisher"
          name="publisher"
          value={formData.publisher}
          onChange={handleChange}
          placeholder="Enter publisher name"
        />

        <Input
          label="Publication Year"
          name="publication_year"
          type="number"
          min="1000"
          max={new Date().getFullYear()}
          value={formData.publication_year}
          onChange={handleChange}
          placeholder="e.g., 2024"
        />

        <Input
          label="Cover Image URL"
          name="cover_image_url"
          type="url"
          value={formData.cover_image_url}
          onChange={handleChange}
          placeholder="https://example.com/cover.jpg"
        />

        <Input
          label="Number of Copies"
          name="total_copies"
          type="number"
          min="0"
          value={formData.total_copies}
          onChange={handleChange}
          required
        />
      </div>

      <Textarea
        label="Description"
        name="description"
        value={formData.description}
        onChange={handleChange}
        placeholder="Enter book description..."
        rows={4}
      />

      <div className="flex items-center gap-4 pt-4">
        <Button type="submit" loading={loading}>
          {book ? 'Update Book' : 'Add Book'}
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}
