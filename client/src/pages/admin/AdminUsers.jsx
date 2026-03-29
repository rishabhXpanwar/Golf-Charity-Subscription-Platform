import { useState, useEffect } from 'react'
import { getUsers, getUser, editUser, editUserScores } from '../../services/adminService'

function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [selectedUser, setSelectedUser] = useState(null)
  const [page, setPage] = useState(1)

  useEffect(() => {
    loadUsers()
  }, [search, statusFilter, page])

  const loadUsers = async () => {
    try {
      const params = { page, limit: 20 }
      if (search) params.search = search
      if (statusFilter) params.status = statusFilter
      
      const { data } = await getUsers(params)
      setUsers(data.users)
    } catch (err) {
      console.error('Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  const handleViewUser = async (userId) => {
    try {
      const { data } = await getUser(userId)
      setSelectedUser(data)
    } catch (err) {
      console.error('Failed to load user')
    }
  }

  const handleUpdateUser = async (userId, updates) => {
    try {
      await editUser(userId, updates)
      await loadUsers()
      if (selectedUser?.user?._id === userId) {
        handleViewUser(userId)
      }
    } catch (err) {
      alert('Failed to update user')
    }
  }

  if (loading) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <div className="page-header" style={{ marginBottom: '2rem' }}>
        <h1 className="page-title">User Management</h1>
        <p className="page-subtitle">View and manage all registered users</p>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem', padding: '1rem' }}>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ flex: 1 }}
          />
          <select
            className="form-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ width: '200px' }}
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="cancelled">Cancelled</option>
            <option value="none">No Subscription</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <div className="card-header">
            <h3 style={{ fontWeight: 600 }}>Users ({users.length})</h3>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {users.map(user => (
                <div key={user._id} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '1rem',
                  background: 'var(--gray-50)',
                  borderRadius: '0.75rem',
                  cursor: 'pointer',
                  border: selectedUser?.user?._id === user._id ? '2px solid var(--primary)' : '2px solid transparent'
                }}
                onClick={() => handleViewUser(user._id)}
                >
                  <div>
                    <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>
                      {user.firstName} {user.lastName}
                    </p>
                    <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>{user.email}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className={`badge ${
                      user.subscriptionStatus === 'active' ? 'badge-success' : 
                      user.subscriptionStatus === 'inactive' ? 'badge-warning' : 'badge-error'
                    }`}>
                      {user.subscriptionStatus}
                    </span>
                    {user.isAdmin && (
                      <span className="badge badge-primary" style={{ marginLeft: '0.5rem' }}>Admin</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {selectedUser && (
          <div className="card">
            <div className="card-header">
              <h3 style={{ fontWeight: 600 }}>User Details</h3>
            </div>
            <div className="card-body">
              <div style={{ marginBottom: '1.5rem' }}>
                <p style={{ fontWeight: 600, fontSize: '1.25rem', marginBottom: '0.25rem' }}>
                  {selectedUser.user.firstName} {selectedUser.user.lastName}
                </p>
                <p style={{ color: 'var(--gray-500)' }}>{selectedUser.user.email}</p>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)', marginBottom: '0.5rem' }}>Subscription</p>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <span className={`badge ${
                    selectedUser.user.subscriptionStatus === 'active' ? 'badge-success' : 'badge-warning'
                  }`}>
                    {selectedUser.user.subscriptionStatus}
                  </span>
                  <span>{selectedUser.user.subscriptionPlan}</span>
                </div>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)', marginBottom: '0.5rem' }}>Scores</p>
                <p style={{ fontWeight: 600 }}>{selectedUser.scores?.length || 0}/5</p>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)', marginBottom: '0.5rem' }}>Charity</p>
                <p style={{ fontWeight: 600 }}>
                  {selectedUser.user.selectedCharity?.name || 'None selected'}
                </p>
                <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>
                  {selectedUser.user.charityPercentage}% contribution
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <button
                  onClick={() => handleUpdateUser(selectedUser.user._id, { 
                    subscriptionStatus: selectedUser.user.subscriptionStatus === 'active' ? 'inactive' : 'active' 
                  })}
                  className={`btn ${selectedUser.user.subscriptionStatus === 'active' ? 'btn-danger' : 'btn-success'}`}
                >
                  {selectedUser.user.subscriptionStatus === 'active' ? 'Deactivate' : 'Activate'}
                </button>
                <button
                  onClick={() => handleUpdateUser(selectedUser.user._id, { isAdmin: !selectedUser.user.isAdmin })}
                  className="btn btn-secondary"
                >
                  {selectedUser.user.isAdmin ? 'Remove Admin' : 'Make Admin'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminUsers
