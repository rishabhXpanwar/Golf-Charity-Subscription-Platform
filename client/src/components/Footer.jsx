import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer style={{
      background: 'var(--gray-900)',
      color: 'white',
      padding: '3rem 0 2rem',
      marginTop: 'auto'
    }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '3rem',
          marginBottom: '2rem'
        }}>
          <div>
            <h3 style={{
              fontSize: '1.25rem',
              fontWeight: 800,
              marginBottom: '1rem',
              background: 'var(--gradient-primary)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              GolfCharity
            </h3>
            <p style={{ color: 'var(--gray-400)', fontSize: '0.875rem' }}>
              Play golf. Win prizes. Support charity. Making every round count.
            </p>
          </div>

          <div>
            <h4 style={{ fontWeight: 600, marginBottom: '1rem' }}>Platform</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <li><Link to="/draws" style={{ color: 'var(--gray-400)', fontSize: '0.875rem' }}>How It Works</Link></li>
              <li><Link to="/charities" style={{ color: 'var(--gray-400)', fontSize: '0.875rem' }}>Charities</Link></li>
              <li><Link to="/draws" style={{ color: 'var(--gray-400)', fontSize: '0.875rem' }}>Past Draws</Link></li>
              <li><Link to="/winners" style={{ color: 'var(--gray-400)', fontSize: '0.875rem' }}>Winners</Link></li>
            </ul>
          </div>

          <div>
            <h4 style={{ fontWeight: 600, marginBottom: '1rem' }}>Support</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <li><a href="#" style={{ color: 'var(--gray-400)', fontSize: '0.875rem' }}>FAQ</a></li>
              <li><a href="#" style={{ color: 'var(--gray-400)', fontSize: '0.875rem' }}>Contact Us</a></li>
              <li><a href="#" style={{ color: 'var(--gray-400)', fontSize: '0.875rem' }}>Terms of Service</a></li>
              <li><a href="#" style={{ color: 'var(--gray-400)', fontSize: '0.875rem' }}>Privacy Policy</a></li>
            </ul>
          </div>

          <div>
            <h4 style={{ fontWeight: 600, marginBottom: '1rem' }}>Subscribe</h4>
            <p style={{ color: 'var(--gray-400)', fontSize: '0.875rem', marginBottom: '1rem' }}>
              Join thousands of golfers making a difference.
            </p>
            <Link to="/register" className="btn btn-accent btn-sm">
              Get Started
            </Link>
          </div>
        </div>

        <div style={{
          borderTop: '1px solid var(--gray-800)',
          paddingTop: '2rem',
          textAlign: 'center',
          color: 'var(--gray-500)',
          fontSize: '0.875rem'
        }}>
          © 2026 GolfCharity. All rights reserved.
        </div>
      </div>
    </footer>
  )
}

export default Footer
