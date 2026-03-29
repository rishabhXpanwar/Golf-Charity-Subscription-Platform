import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getScores } from '../services/scoreService'
import { getSubscriptionStatus } from '../services/subscriptionService'
import { getUserWinnings } from '../services/winnerService'
import { getUpcomingDraw } from '../services/drawService'
import { joinDraw } from '../services/userService'

function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showParticipationModal, setShowParticipationModal] = useState(false)
  const [selectedDrawType, setSelectedDrawType] = useState('none')

  useEffect(() => {
    loadDashboard()
  }, [])

  useEffect(() => {
    if (user?.currentDrawSelection) {
      setSelectedDrawType(user.currentDrawSelection)
    }
  }, [user])

  const loadDashboard = async () => {
    try {
      const [scoresRes, subRes, winningsRes, drawRes] = await Promise.all([
        getScores(),
        getSubscriptionStatus(),
        getUserWinnings(),
        getUpcomingDraw()
      ])

      setStats({
        scores: scoresRes.data,
        subscription: subRes.data,
        winnings: winningsRes.data,
        upcomingDraw: drawRes.data
      })

      // Update selected drawer type if it's in the subscription data or user object
      if (subRes.data?.user?.currentDrawSelection) {
        setSelectedDrawType(subRes.data.user.currentDrawSelection)
      }
    } catch (err) {
      console.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const handleJoinDraw = async (drawType) => {
    try {
      const requirements = { '5match': 5, '4match': 4, '3match': 3 }
      const scoreCount = stats?.scores?.length || 0
      
      if (scoreCount < requirements[drawType]) {
        alert(`You need at least ${requirements[drawType]} scores to join this draw tier. You currently have ${scoreCount}.`)
        return
      }
      
      await joinDraw(drawType)
      setSelectedDrawType(drawType)
      alert(`Successfully joined the ${drawType} draw! Best of luck!`)
    } catch (err) {
      alert(err.response?.data?.message || "Failed to join draw.")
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
        <h1 className="page-title">Welcome back, {user?.firstName}!</h1>
        <p className="page-subtitle">Here's your golf charity overview</p>
      </div>

      <div style={{
        background: user?.subscriptionStatus === 'active' && stats?.scores?.length > 0 ? 'rgba(20, 184, 166, 0.05)' : 'rgba(245, 158, 11, 0.05)',
        border: `1px solid ${user?.subscriptionStatus === 'active' && stats?.scores?.length > 0 ? 'var(--accent)' : 'var(--warning)'}`,
        padding: '1.5rem',
        borderRadius: '1rem',
        marginBottom: '2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div>
          <h3 style={{ 
            fontWeight: 700, 
            color: user?.subscriptionStatus === 'active' && stats?.scores?.length > 0 ? 'var(--accent)' : 'var(--warning)',
            marginBottom: '0.25rem'
          }}>
            {user?.subscriptionStatus === 'active' && stats?.scores?.length > 0 
              ? "You're all set for this month's draw!" 
              : "Complete your profile to join the draw"}
          </h3>
          <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem' }}>
            {user?.subscriptionStatus !== 'active' ? '• Subscription is inactive. ' : ''}
            {stats?.scores?.length === 0 ? '• No scores entered. ' : stats?.scores?.length < 5 ? `• You have ${stats?.scores?.length}/5 scores. ` : ''}
            Need an active subscription and at least 1 score to participate.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            onClick={() => {
              if (user?.subscriptionStatus !== 'active') {
                navigate('/subscription')
              } else {
                setShowParticipationModal(true)
              }
            }}
            className="btn btn-primary"
            style={{ 
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
              background: user?.subscriptionStatus === 'active' ? 'var(--gradient-primary)' : 'var(--gradient-accent)',
              border: 'none',
              fontWeight: 700,
              padding: '0.75rem 1.5rem'
            }}
          >
            {user?.subscriptionStatus === 'active' ? 'Participate in Draw' : 'Subscribe to Participate'}
          </button>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        <div className="card" style={{ padding: '1.5rem' }}>
          <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Subscription</p>
          <p style={{ fontSize: '1.5rem', fontWeight: 700 }}>
            {stats?.subscription?.status === 'active' ? 'Active' : 'Inactive'}
          </p>
          <span className={`badge ${stats?.subscription?.status === 'active' ? 'badge-success' : 'badge-warning'}`}>
            {stats?.subscription?.plan || 'No plan'}
          </span>
        </div>

        <div className="card" style={{ padding: '1.5rem' }}>
          <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Scores Entered</p>
          <p style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stats?.scores?.length || 0}/5</p>
          <p style={{ color: 'var(--gray-500)', fontSize: '0.75rem' }}>Last 5 rounds</p>
        </div>

        <div className="card" style={{ padding: '1.5rem' }}>
          <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Total Winnings</p>
          <p style={{ fontSize: '1.5rem', fontWeight: 700 }}>
            ${stats?.winnings?.reduce((sum, w) => sum + w.amount, 0)?.toFixed(2) || '0.00'}
          </p>
        </div>

        <div className="card" style={{ padding: '1.5rem' }}>
          <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Charity Support</p>
          <p style={{ fontSize: '1.5rem', fontWeight: 700 }}>{user?.charityPercentage}%</p>
          <p style={{ color: 'var(--gray-500)', fontSize: '0.75rem' }}>of subscription</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        <div>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontWeight: 600 }}>Your Recent Scores</h3>
              <Link to="/scores" style={{ fontSize: '0.875rem', color: 'var(--primary)', fontWeight: 600 }}>Manage Scores</Link>
            </div>
            <div className="card-body">
              {stats?.scores?.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {stats.scores.map((score, idx) => (
                    <div key={score._id} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.75rem',
                      background: 'var(--gray-50)',
                      borderRadius: '0.5rem'
                    }}>
                      <div>
                        <span style={{ fontWeight: 600 }}>{score.score}</span>
                        {score.courseName && (
                          <span style={{ color: 'var(--gray-500)', marginLeft: '0.5rem', fontSize: '0.875rem' }}>
                            {score.courseName}
                          </span>
                        )}
                      </div>
                      <span style={{ color: 'var(--gray-500)', fontSize: '0.875rem' }}>
                        {new Date(score.date).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--gray-500)', textAlign: 'center', padding: '2rem' }}>
                  No scores yet. Add your first score to participate in draws!
                </p>
              )}
            </div>
          </div>

          {stats?.winnings?.length > 0 && (
            <div className="card">
              <div className="card-header">
                <h3 style={{ fontWeight: 600 }}>Recent Winnings</h3>
              </div>
              <div className="card-body">
                {stats.winnings.slice(0, 5).map(winning => (
                  <div key={winning._id} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.75rem',
                    background: 'var(--gray-50)',
                    borderRadius: '0.5rem',
                    marginBottom: '0.5rem'
                  }}>
                    <div>
                      <span style={{ fontWeight: 600 }}>${winning.amount.toFixed(2)}</span>
                      <span style={{ color: 'var(--gray-500)', marginLeft: '0.5rem', fontSize: '0.875rem' }}>
                        {winning.matchType}
                      </span>
                    </div>
                    <span className={`badge ${winning.status === 'paid' ? 'badge-success' : winning.status === 'verified' ? 'badge-primary' : 'badge-warning'}`}>
                      {winning.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="card-header">
              <h3 style={{ fontWeight: 600 }}>Upcoming Draw</h3>
            </div>
            <div className="card-body">
              <p style={{ marginBottom: '1rem' }}>
                Month: <strong>{stats?.upcomingDraw?.month}</strong>
              </p>
              <p style={{ marginBottom: '1rem' }}>
                Prize Pool: <strong>${stats?.upcomingDraw?.prizePool?.total?.toFixed(2) || '0.00'}</strong>
              </p>
              <div style={{
                padding: '1rem',
                background: 'var(--gradient-primary)',
                borderRadius: '0.75rem',
                color: 'white',
                textAlign: 'center'
              }}>
                <p style={{ fontSize: '0.875rem', marginBottom: '0.5rem', opacity: 0.9 }}>Jackpot</p>
                <p style={{ fontSize: '1.75rem', fontWeight: 700 }}>
                  ${stats?.upcomingDraw?.prizePool?.fiveMatch?.toFixed(2) || '0.00'}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 style={{ fontWeight: 600 }}>Your Charity</h3>
            </div>
            <div className="card-body">
              {user?.selectedCharity ? (
                <>
                  <h4 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>{user.selectedCharity.name}</h4>
                  <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem', marginBottom: '1rem' }}>
                    {user.selectedCharity.shortDescription}
                  </p>
                  <div style={{
                    padding: '0.75rem',
                    background: 'rgba(20, 184, 166, 0.1)',
                    borderRadius: '0.5rem',
                    textAlign: 'center'
                  }}>
                    <p style={{ color: 'var(--accent)', fontWeight: 600 }}>
                      {user.charityPercentage}% Contribution
                    </p>
                  </div>
                </>
              ) : (
                <p style={{ color: 'var(--gray-500)' }}>No charity selected yet</p>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* Participation Modal */}
      {showParticipationModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1.5rem'
        }}>
          <div className="card" style={{
            maxWidth: '600px',
            width: '100%',
            padding: '2.5rem',
            position: 'relative',
            background: '#1a1a1a',
            color: 'white',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <button 
              onClick={() => setShowParticipationModal(false)}
              style={{
                position: 'absolute',
                top: '1.5rem',
                right: '1.5rem',
                background: 'none',
                border: 'none',
                color: 'var(--gray-400)',
                fontSize: '1.5rem',
                cursor: 'pointer'
              }}
            >
              ×
            </button>

            <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
              <div style={{ 
                background: 'var(--gradient-primary)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                display: 'inline-block',
                fontSize: '0.75rem',
                fontWeight: 800,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                marginBottom: '0.5rem'
              }}>
                Monthly Draw Eligibility
              </div>
              <h2 style={{ fontSize: '2rem', fontWeight: 800 }}>Upcoming Prize Pools</h2>
              <p style={{ color: 'var(--gray-400)', marginTop: '0.5rem' }}>
                For {stats?.upcomingDraw?.month || 'Current Month'}
              </p>
            </div>

            <div style={{ display: 'grid', gap: '1.25rem' }}>
              {/* 5-Match Tier */}
              <div style={{
                background: 'rgba(255,255,255,0.03)',
                border: selectedDrawType === '5match' ? '2px solid var(--primary)' : '1px solid rgba(255,255,255,0.1)',
                padding: '1.5rem',
                borderRadius: '1.25rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                cursor: (stats?.scores?.length || 0) < 5 ? 'not-allowed' : 'pointer',
                opacity: (stats?.scores?.length || 0) < 5 ? 0.5 : 1,
                transform: selectedDrawType === '5match' ? 'scale(1.02)' : 'scale(1)',
                boxShadow: selectedDrawType === '5match' ? '0 10px 30px rgba(20, 184, 166, 0.15)' : 'none'
              }}
              onClick={() => handleJoinDraw('5match')}
              onMouseEnter={(e) => {
                if (selectedDrawType !== '5match' && (stats?.scores?.length || 0) >= 5) e.currentTarget.style.background = 'rgba(255,255,255,0.06)'
              }}
              onMouseLeave={(e) => {
                if (selectedDrawType !== '5match' && (stats?.scores?.length || 0) >= 5) e.currentTarget.style.background = 'rgba(255,255,255,0.03)'
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <h4 style={{ fontWeight: 600, color: 'var(--primary)', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                    JACKPOT • 5-MATCH
                  </h4>
                  {selectedDrawType === '5match' ? (
                    <span style={{ 
                      background: 'var(--success)', 
                      color: 'white', 
                      fontSize: '0.625rem', 
                      padding: '0.125rem 0.5rem', 
                      borderRadius: '9999px',
                      fontWeight: 800
                    }}>SELECTED</span>
                  ) : (stats?.scores?.length || 0) < 5 && (
                    <span style={{ 
                      background: 'rgba(255,255,255,0.1)', 
                      color: 'var(--gray-400)', 
                      fontSize: '0.625rem', 
                      padding: '0.125rem 0.5rem', 
                      borderRadius: '9999px'
                    }}>NEED 5 SCORES</span>
                  )}
                </div>
                <p style={{ fontSize: '1.5rem', fontWeight: 800 }}>
                  ${stats?.upcomingDraw?.prizePool?.fiveMatch?.toFixed(2) || '0.00'}
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginBottom: '0.25rem' }}>Participation Share</p>
                <p style={{ fontWeight: 600, color: 'var(--accent)' }}>40% Pool</p>
              </div>
            </div>

            {/* 4-Match Tier */}
            <div 
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: selectedDrawType === '4match' ? '2px solid var(--accent)' : '1px solid rgba(255,255,255,0.1)',
                padding: '1.5rem',
                borderRadius: '1.25rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                cursor: (stats?.scores?.length || 0) < 4 ? 'not-allowed' : 'pointer',
                opacity: (stats?.scores?.length || 0) < 4 ? 0.5 : 1,
                transform: selectedDrawType === '4match' ? 'scale(1.02)' : 'scale(1)',
                boxShadow: selectedDrawType === '4match' ? '0 10px 30px rgba(245, 158, 11, 0.15)' : 'none'
              }}
              onClick={() => handleJoinDraw('4match')}
              onMouseEnter={(e) => {
                if (selectedDrawType !== '4match' && (stats?.scores?.length || 0) >= 4) e.currentTarget.style.background = 'rgba(255,255,255,0.06)'
              }}
              onMouseLeave={(e) => {
                if (selectedDrawType !== '4match' && (stats?.scores?.length || 0) >= 4) e.currentTarget.style.background = 'rgba(255,255,255,0.03)'
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <h4 style={{ fontWeight: 600, color: 'var(--accent)', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                    MAJOR • 4-MATCH
                  </h4>
                  {selectedDrawType === '4match' ? (
                    <span style={{ 
                      background: 'var(--success)', 
                      color: 'white', 
                      fontSize: '0.625rem', 
                      padding: '0.125rem 0.5rem', 
                      borderRadius: '9999px',
                      fontWeight: 800
                    }}>SELECTED</span>
                  ) : (stats?.scores?.length || 0) < 4 && (
                    <span style={{ 
                      background: 'rgba(255,255,255,0.1)', 
                      color: 'var(--gray-400)', 
                      fontSize: '0.625rem', 
                      padding: '0.125rem 0.5rem', 
                      borderRadius: '9999px'
                    }}>NEED 4 SCORES</span>
                  )}
                </div>
                <p style={{ fontSize: '1.5rem', fontWeight: 800 }}>
                  ${stats?.upcomingDraw?.prizePool?.fourMatch?.toFixed(2) || '0.00'}
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginBottom: '0.25rem' }}>Participation Share</p>
                <p style={{ fontWeight: 600, color: 'var(--primary)' }}>35% Pool</p>
              </div>
            </div>

            {/* 3-Match Tier */}
            <div 
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: selectedDrawType === '3match' ? '2px solid white' : '1px solid rgba(255,255,255,0.1)',
                padding: '1.5rem',
                borderRadius: '1.25rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                cursor: (stats?.scores?.length || 0) < 3 ? 'not-allowed' : 'pointer',
                opacity: (stats?.scores?.length || 0) < 3 ? 0.5 : 1,
                transform: selectedDrawType === '3match' ? 'scale(1.02)' : 'scale(1)',
                boxShadow: selectedDrawType === '3match' ? '0 10px 30px rgba(255, 255, 255, 0.1)' : 'none'
              }}
              onClick={() => handleJoinDraw('3match')}
              onMouseEnter={(e) => {
                if (selectedDrawType !== '3match' && (stats?.scores?.length || 0) >= 3) e.currentTarget.style.background = 'rgba(255,255,255,0.06)'
              }}
              onMouseLeave={(e) => {
                if (selectedDrawType !== '3match' && (stats?.scores?.length || 0) >= 3) e.currentTarget.style.background = 'rgba(255,255,255,0.03)'
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <h4 style={{ fontWeight: 600, color: 'var(--gray-400)', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                    STANDARD • 3-MATCH
                  </h4>
                  {selectedDrawType === '3match' ? (
                    <span style={{ 
                      background: 'var(--success)', 
                      color: 'white', 
                      fontSize: '0.625rem', 
                      padding: '0.125rem 0.5rem', 
                      borderRadius: '9999px',
                      fontWeight: 800
                    }}>SELECTED</span>
                  ) : (stats?.scores?.length || 0) < 3 && (
                    <span style={{ 
                      background: 'rgba(255,255,255,0.1)', 
                      color: 'var(--gray-400)', 
                      fontSize: '0.625rem', 
                      padding: '0.125rem 0.5rem', 
                      borderRadius: '9999px'
                    }}>NEED 3 SCORES</span>
                  )}
                </div>
                <p style={{ fontSize: '1.5rem', fontWeight: 800 }}>
                  ${stats?.upcomingDraw?.prizePool?.threeMatch?.toFixed(2) || '0.00'}
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginBottom: '0.25rem' }}>Participation Share</p>
                <p style={{ fontWeight: 600, color: 'white' }}>25% Pool</p>
              </div>
            </div>
            </div>

            <div style={{
              marginTop: '2.5rem',
              textAlign: 'center',
              padding: '1.25rem',
              background: 'var(--gradient-primary)',
              borderRadius: '1rem',
              opacity: stats?.scores?.length > 0 ? 1 : 0.5
            }}>
              <p style={{ fontWeight: 700, fontSize: '1.125rem' }}>
                {stats?.scores?.length > 0 
                  ? "✅ You are officially in the draw!" 
                  : "⚠️ Add scores to activate participation"}
              </p>
              <p style={{ fontSize: '0.875rem', marginTop: '0.25rem', opacity: 0.9 }}>
                {stats?.scores?.length}/5 scores successfully updated for {stats?.upcomingDraw?.month}
              </p>
            </div>

            {stats?.scores?.length === 0 && (
              <button 
                onClick={() => navigate('/scores')}
                className="btn btn-white"
                style={{ width: '100%', marginTop: '1rem', fontWeight: 700 }}
              >
                Add Your First Score Now
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard
