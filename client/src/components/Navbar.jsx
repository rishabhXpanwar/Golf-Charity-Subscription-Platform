import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const getLinkStyle = (path) => {
    const isActive = location.pathname === path
    return {
      color: isActive ? 'white' : 'var(--gray-600)',
      background: isActive ? 'var(--primary)' : 'transparent',
      padding: '0.5rem 1.25rem',
      borderRadius: '9999px',
      fontWeight: isActive ? 600 : 500,
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      textDecoration: 'none',
      fontSize: '0.925rem'
    }
  }

  return (
    <nav style={{
      background: 'white',
      borderBottom: '1px solid var(--gray-100)',
      position: 'sticky',
      top: 0,
      zIndex: 50,
      padding: '0 1rem'
    }}>
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '80px'
      }}>
        <Link to="/" style={{
          fontSize: '1.5rem',
          fontWeight: 800,
          background: 'var(--gradient-primary)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          textDecoration: 'none'
        }}>
          GOLFCHARITY
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <NavLink to="/charities" style={getLinkStyle('/charities')}>
            Charities
          </NavLink>
          <NavLink to="/draws" style={getLinkStyle('/draws')}>
            Draws
          </NavLink>

          {user ? (
            <>
              {user.isAdmin && (
                <NavLink to="/admin" style={getLinkStyle('/admin')}>
                  Admin
                </NavLink>
              )}
              <NavLink to="/dashboard" style={getLinkStyle('/dashboard')}>
                Dashboard
              </NavLink>
              <button
                onClick={handleLogout}
                style={{
                  background: 'none',
                  border: '1px solid var(--gray-200)',
                  color: 'var(--gray-600)',
                  padding: '0.5rem 1.25rem',
                  borderRadius: '9999px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  marginLeft: '0.5rem',
                  fontSize: '0.875rem',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--gray-300)'
                    e.currentTarget.style.background = 'var(--gray-50)'
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--gray-200)'
                    e.currentTarget.style.background = 'none'
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', gap: '0.75rem', marginLeft: '0.5rem' }}>
              <Link to="/login" className="btn btn-secondary btn-sm" style={{ borderRadius: '9999px' }}>
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm" style={{ borderRadius: '9999px' }}>
                Join Now
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
