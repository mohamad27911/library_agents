'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { updateProfile, signOut } from '@/lib/actions/auth'
import { createClient } from '@/lib/supabase/client'
import { User, Mail, Shield, LogOut, CheckCircle } from 'lucide-react'
import type { Profile } from '@/types/database'

export default function ProfilePage() {
  const router = useRouter()
  const [user, setUser] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [fullName, setFullName] = useState('')

  useEffect(() => {
    async function loadUser() {
      const supabase = createClient()
      const { data: { user: authUser } } = await supabase.auth.getUser()
      
      if (authUser) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authUser.id)
          .single()
        const profile = data as Profile | null

        if (profile) {
          setUser(profile)
          setFullName(profile.full_name || '')
        }
      }
      setLoading(false)
    }

    loadUser()
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setSuccess(false)

    const result = await updateProfile(fullName)

    setSaving(false)

    if (result.success) {
      setSuccess(true)
      setUser(result.data)
      setTimeout(() => setSuccess(false), 3000)
    }
  }

  const handleSignOut = async () => {
    await signOut()
  }

  if (loading) {
    return (
      <div className="page-container">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-48 bg-leather-100 rounded" />
          <div className="h-64 bg-leather-100 rounded-xl" />
        </div>
      </div>
    )
  }

  if (!user) {
    router.push('/login')
    return null
  }

  return (
    <div className="page-container max-w-2xl">
      <div className="mb-8">
        <h1 className="page-title">Profile Settings</h1>
        <p className="page-subtitle">
          Manage your account information
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-leather-200 flex items-center justify-center">
              {user.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={user.full_name || 'User'}
                  className="w-16 h-16 rounded-full object-cover"
                />
              ) : (
                <User className="w-8 h-8 text-leather-500" />
              )}
            </div>
            <div>
              <h2 className="font-serif text-xl font-semibold text-ink-800">
                {user.full_name || 'User'}
              </h2>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant={user.role === 'admin' ? 'success' : 'info'}>
                  <Shield className="w-3 h-3 mr-1" />
                  {user.role}
                </Badge>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSave} className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-cream-100 rounded-lg">
                <Mail className="w-5 h-5 text-ink-400" />
                <div>
                  <p className="text-sm text-ink-500">Email</p>
                  <p className="text-ink-700">{user.email}</p>
                </div>
              </div>

              <Input
                label="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your name"
              />
            </div>

            <div className="flex items-center gap-4">
              <Button type="submit" loading={saving}>
                {success ? (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Saved!
                  </>
                ) : (
                  'Save Changes'
                )}
              </Button>
            </div>
          </form>

          <div className="mt-8 pt-6 border-t border-leather-100">
            <h3 className="font-medium text-ink-700 mb-4">Account Actions</h3>
            <Button variant="danger" onClick={handleSignOut}>
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
