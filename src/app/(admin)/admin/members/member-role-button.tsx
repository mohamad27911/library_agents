'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { updateUserRole } from '@/lib/actions/auth'
import type { Profile, UserRole } from '@/types/database'

interface MemberRoleButtonProps {
  member: Profile
}

export function MemberRoleButton({ member }: MemberRoleButtonProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [role, setRole] = useState<UserRole>(member.role)

  const handleRoleChange = async (newRole: string) => {
    if (newRole === role) return

    setLoading(true)
    const result = await updateUserRole(member.id, newRole as UserRole)
    setLoading(false)

    if (result.success) {
      setRole(newRole as UserRole)
      router.refresh()
    }
  }

  const options = [
    { value: 'member', label: 'Member' },
    { value: 'admin', label: 'Admin' },
  ]

  return (
    <div className="w-32">
      <Select
        options={options}
        value={role}
        onChange={(e) => handleRoleChange(e.target.value)}
        disabled={loading}
      />
    </div>
  )
}
