import { useState, useEffect } from 'react'
import { getCharities, createCharity, updateCharity, deleteCharity } from '../../services/charityService'

function AdminCharities() {
  const [charities, setCharities] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    shortDescription: '',
    website: '',
    email: '',
    phone: '',
    isFeatured: false
  })

  useEffect(() => {
    loadCharities()
  }, [])

  const loadCharities = async () => {
    try {
      const { data } = await getCharities()
      setCharities(data)
    } catch (err) {
      console.error('Failed to load charities')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    try {
      if (editing) {
        await updateCharity(editing, formData)
      } else {
        await createCharity(formData)
      }
      resetForm()
      loadCharities()
    } catch (err) {
      alert('Failed to save charity')
    }
  }

  const handleEdit = (charity) => {
    setEditing(charity._id)
    setFormData({
      name: charity.name,
      description: charity.description,
      shortDescription: charity.shortDescription || '',
      website: charity.website || '',
      email: charity.email || '',
      phone: charity.phone || '',
      isFeatured: charity.isFeatured
    })
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this charity?')) return
    try {
      await deleteCharity(id)
      loadCharities()
    } catch (err) {
      alert('Failed to delete charity')
    }
  }

  const resetForm = () => {
    setEditing(null)
    setFormData({
      name: '',
      description: '',
      shortDescription: '',
      website: '',
      email: '',
      phone: '',
      isFeatured: false
    })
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
        <h1 className="page-title">Charity Management</h1>
        <p className="page-subtitle">Add and manage partner charities</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.5rem' }}>
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontWeight: 600, marginBottom: '1.5rem' }}>
            {editing ? 'Edit Charity' : 'Add New Charity'}
          </h3>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Name</label>
              <input
                type="text"
                className="form-input"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Short Description</label>
              <input
                type="text"
                className="form-input"
                value={formData.shortDescription}
                onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                maxLength={200}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Full Description</label>
              <textarea
                className="form-input"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Website</label>
              <input
                type="url"
                className="form-input"
                value={formData.website}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-input"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Phone</label>
              <input
                type="tel"
                className="form-input"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={formData.isFeatured}
                  onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                />
                Featured Charity
              </label>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                {editing ? 'Update' : 'Create'}
              </button>
              {editing && (
                <button type="button" onClick={resetForm} className="btn btn-secondary">
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 style={{ fontWeight: 600 }}>All Charities ({charities.length})</h3>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {charities.map(charity => (
                <div key={charity._id} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '1rem',
                  background: 'var(--gray-50)',
                  borderRadius: '0.75rem'
                }}>
                  <div>
                    <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>
                      {charity.name}
                      {charity.isFeatured && (
                        <span className="badge badge-primary" style={{ marginLeft: '0.5rem' }}>Featured</span>
                      )}
                    </p>
                    <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>
                      {charity.shortDescription || charity.description?.substring(0, 100)}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={() => handleEdit(charity)} className="btn btn-secondary btn-sm">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(charity._id)} className="btn btn-danger btn-sm">
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminCharities
