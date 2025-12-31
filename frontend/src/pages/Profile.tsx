import { useAuth } from '../context/AuthContext'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Link } from 'react-router-dom'

export function Profile() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        <Link to="/chat" className="text-blue-600 hover:underline mb-6 inline-block">
          Back to Chat
        </Link>

        <Card>
          <h1 className="text-2xl font-bold mb-6">Profile</h1>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-500">Email</label>
              <p className="text-lg">{user?.email}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500">Full Name</label>
              <p className="text-lg">{user?.full_name || 'Not set'}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500">Member Since</label>
              <p className="text-lg">
                {user?.created_at ? new Date(user.created_at).toLocaleDateString() : '-'}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
