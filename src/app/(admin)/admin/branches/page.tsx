'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Modal } from '@/components/ui/modal'
import { EmptyState } from '@/components/ui/empty-state'
import { createBranch, deleteBranch, getBranches, updateBranch } from '@/lib/actions/branches'
import { Plus, Edit, Trash2, Building2, MapPin, AlertTriangle } from 'lucide-react'
import type { Branch } from '@/types/database'

export default function AdminBranchesPage() {
  const router = useRouter()
  const [branches, setBranches] = useState<Branch[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null)
  const [deletingBranch, setDeletingBranch] = useState<Branch | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    description: '',
  })

  useEffect(() => {
    loadBranches()
  }, [])

  async function loadBranches() {
    const result = await getBranches()
    if (result.success) {
      setBranches(result.data)
    }
    setLoading(false)
  }

  const handleOpenModal = (branch?: Branch) => {
    if (branch) {
      setEditingBranch(branch)
      setFormData({
        name: branch.name,
        address: branch.address || '',
        description: branch.description || '',
      })
    } else {
      setEditingBranch(null)
      setFormData({ name: '', address: '', description: '' })
    }
    setError(null)
    setShowModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)

    const result = editingBranch
      ? await updateBranch(editingBranch.id, formData)
      : await createBranch(formData)

    setSaving(false)

    if (!result.success) {
      setError(result.error)
      return
    }

    setShowModal(false)
    loadBranches()
  }

  const handleDelete = async () => {
    if (!deletingBranch) return

    setSaving(true)
    setError(null)

    const result = await deleteBranch(deletingBranch.id)

    setSaving(false)

    if (!result.success) {
      setError(result.error)
      return
    }

    setShowDeleteModal(false)
    setDeletingBranch(null)
    loadBranches()
  }

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-48 bg-leather-100 rounded" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-40 bg-leather-100 rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="page-title">Manage Branches</h1>
          <p className="page-subtitle">
            Add and manage library branch locations
          </p>
        </div>
        <Button onClick={() => handleOpenModal()}>
          <Plus className="w-4 h-4 mr-2" />
          Add Branch
        </Button>
      </div>

      {branches.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {branches.map((branch) => (
            <Card key={branch.id} variant="elevated">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-sage-100 flex items-center justify-center">
                      <Building2 className="w-5 h-5 text-sage-600" />
                    </div>
                    <h3 className="font-serif font-semibold text-ink-800">
                      {branch.name}
                    </h3>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenModal(branch)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setDeletingBranch(branch)
                        setError(null)
                        setShowDeleteModal(true)
                      }}
                    >
                      <Trash2 className="w-4 h-4 text-burgundy-500" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {branch.address && (
                  <div className="flex items-start gap-2 text-sm text-ink-500 mb-2">
                    <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>{branch.address}</span>
                  </div>
                )}
                {branch.description && (
                  <p className="text-sm text-ink-400 line-clamp-2">
                    {branch.description}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon="package"
          title="No branches yet"
          description="Add your first library branch to get started."
          action={
            <Button onClick={() => handleOpenModal()}>
              <Plus className="w-4 h-4 mr-2" />
              Add First Branch
            </Button>
          }
        />
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingBranch ? 'Edit Branch' : 'Add Branch'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-burgundy-50 rounded-lg text-burgundy-700 text-sm">
              {error}
            </div>
          )}

          <Input
            label="Branch Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
            placeholder="Main Library"
          />

          <Input
            label="Address"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            placeholder="123 Library St, City"
          />

          <Textarea
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Brief description of this branch..."
            rows={3}
          />

          <div className="flex gap-3 pt-2">
            <Button type="submit" loading={saving} className="flex-1">
              {editingBranch ? 'Save Changes' : 'Add Branch'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setShowModal(false)}
              disabled={saving}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Branch"
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-burgundy-50 rounded-lg">
            <AlertTriangle className="w-6 h-6 text-burgundy-500 flex-shrink-0" />
            <p className="text-sm text-burgundy-700">
              Are you sure you want to delete <strong>{deletingBranch?.name}</strong>?
            </p>
          </div>

          {error && (
            <p className="text-sm text-burgundy-600">{error}</p>
          )}

          <div className="flex gap-3">
            <Button
              variant="danger"
              onClick={handleDelete}
              loading={saving}
              className="flex-1"
            >
              Delete Branch
            </Button>
            <Button
              variant="ghost"
              onClick={() => setShowDeleteModal(false)}
              disabled={saving}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
