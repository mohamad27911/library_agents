import { createClient } from '@/lib/supabase/server'
import { Badge } from '@/components/ui/badge'
import { EmptyState } from '@/components/ui/empty-state'
import { User, Shield, Mail, Calendar } from 'lucide-react'
import { MemberRoleButton } from './member-role-button'
import type { Profile } from '@/types/database'

async function getMembers(): Promise<Profile[]> {
  const supabase = await createClient()

  const { data } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  return (data || []) as Profile[]
}

export const metadata = {
  title: 'Manage Members - Mini Library',
}

export default async function AdminMembersPage() {
  const members = await getMembers()

  return (
    <div>
      <div className="mb-8">
        <h1 className="page-title">Manage Members</h1>
        <p className="page-subtitle">
          View and manage library members
        </p>
      </div>

      {members.length > 0 ? (
        <div className="bg-cream-50 rounded-xl shadow-card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-leather-100">
                <th className="text-left px-6 py-4 text-sm font-medium text-ink-500">Member</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-ink-500">Email</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-ink-500">Role</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-ink-500">Joined</th>
                <th className="text-right px-6 py-4 text-sm font-medium text-ink-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr key={member.id} className="border-b border-leather-50 hover:bg-cream-100/50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-leather-100 flex items-center justify-center">
                        {member.avatar_url ? (
                          <img
                            src={member.avatar_url}
                            alt={member.full_name || 'User'}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                        ) : (
                          <User className="w-5 h-5 text-leather-500" />
                        )}
                      </div>
                      <span className="font-medium text-ink-800">
                        {member.full_name || 'Unnamed User'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-ink-600">
                      <Mail className="w-4 h-4 text-ink-400" />
                      {member.email}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={member.role === 'admin' ? 'success' : 'info'}>
                      <Shield className="w-3 h-3 mr-1" />
                      {member.role}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-ink-500">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-ink-400" />
                      {new Date(member.created_at).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end">
                      <MemberRoleButton member={member} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          icon="books"
          title="No members yet"
          description="Members will appear here once they sign up."
        />
      )}
    </div>
  )
}
