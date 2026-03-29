import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Home() {
  const navigate = useNavigate()
  const { user } = useAuth()

  return (
    <div className="animate-fade-in">
      <section style={{
        background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #ec4899 100%)',
        padding: '6rem 0',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.05"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
          opacity: 0.3
        }}></div>
        
        <div className="container" style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <h1 style={{
            fontSize: '3.5rem',
            fontWeight: 800,
            color: 'white',
            marginBottom: '1.5rem',
            lineHeight: 1.1
          }}>
            Play Golf.<br />Win Prizes.<br />Support Charity.
          </h1>
          
          <p style={{
            fontSize: '1.25rem',
            color: 'rgba(255, 255, 255, 0.9)',
            maxWidth: '600px',
            margin: '0 auto 2.5rem'
          }}>
            Join thousands of golfers competing in monthly draws while making a real impact. 
            10% of every subscription goes directly to charity.
          </p>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            {user ? (
              <button 
                onClick={() => navigate('/dashboard')}
                className="btn btn-lg"
                style={{
                  background: 'white',
                  color: 'var(--primary)',
                  fontWeight: 700
                }}
              >
                Go to Dashboard
              </button>
            ) : (
              <>
                <button 
                  onClick={() => navigate('/register')}
                  className="btn btn-lg"
                  style={{
                    background: 'white',
                    color: 'var(--primary)',
                    fontWeight: 700
                  }}
                >
                  Start Playing
                </button>
                <button 
                  onClick={() => navigate('/login')}
                  className="btn btn-lg"
                  style={{
                    background: 'rgba(255, 255, 255, 0.2)',
                    color: 'white',
                    border: '2px solid white'
                  }}
                >
                  Login
                </button>
              </>
            )}
          </div>

          <div style={{
            marginTop: '4rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '2rem',
            maxWidth: '800px',
            marginLeft: 'auto',
            marginRight: 'auto'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                fontSize: '2.5rem',
                fontWeight: 800,
                color: 'white'
              }}>10K+</div>
              <div style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '0.875rem' }}>Active Golfers</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                fontSize: '2.5rem',
                fontWeight: 800,
                color: 'white'
              }}>$500K+</div>
              <div style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '0.875rem' }}>Prizes Awarded</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                fontSize: '2.5rem',
                fontWeight: 800,
                color: 'white'
              }}>$150K+</div>
              <div style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '0.875rem' }}>Charity Donated</div>
            </div>
          </div>
        </div>
      </section>

      <section style={{ padding: '5rem 0' }}>
        <div className="container">
          <h2 style={{
            fontSize: '2.25rem',
            fontWeight: 700,
            textAlign: 'center',
            marginBottom: '3rem'
          }}>
            How It Works
          </h2>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '2rem'
          }}>
            <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                background: 'var(--gradient-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem',
                fontSize: '1.5rem'
              }}>1</div>
              <h3 style={{ fontWeight: 600, marginBottom: '0.75rem' }}>Subscribe</h3>
              <p style={{ color: 'var(--gray-600)' }}>
                Choose monthly or yearly plan. Pick your favorite charity to support.
              </p>
            </div>

            <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                background: 'var(--gradient-accent)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem',
                fontSize: '1.5rem'
              }}>2</div>
              <h3 style={{ fontWeight: 600, marginBottom: '0.75rem' }}>Enter Scores</h3>
              <p style={{ color: 'var(--gray-600)' }}>
                Log your last 5 Stableford scores. Each score is your ticket to the draw.
              </p>
            </div>

            <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                background: 'var(--gradient-success)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem',
                fontSize: '1.5rem'
              }}>3</div>
              <h3 style={{ fontWeight: 600, marginBottom: '0.75rem' }}>Win & Give</h3>
              <p style={{ color: 'var(--gray-600)' }}>
                Match numbers in monthly draws. Win prizes while your charity receives donations.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section style={{ padding: '5rem 0', background: 'var(--gray-50)' }}>
        <div className="container">
          <h2 style={{
            fontSize: '2.25rem',
            fontWeight: 700,
            textAlign: 'center',
            marginBottom: '1rem'
          }}>
            Prize Distribution
          </h2>
          <p style={{
            textAlign: 'center',
            color: 'var(--gray-600)',
            marginBottom: '3rem',
            maxWidth: '600px',
            margin: '0 auto 3rem'
          }}>
            The more matches, the bigger the prize. Jackpot rolls over if there's no 5-number match!
          </p>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '1.5rem',
            maxWidth: '900px',
            margin: '0 auto'
          }}>
            <div className="card" style={{
              padding: '2rem',
              textAlign: 'center',
              border: '2px solid var(--accent)'
            }}>
              <h3 style={{ color: 'var(--accent)', fontWeight: 700, fontSize: '1.25rem', marginBottom: '0.5rem' }}>
                3-Number Match
              </h3>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>25%</div>
              <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem' }}>of Prize Pool</p>
            </div>

            <div className="card" style={{
              padding: '2rem',
              textAlign: 'center',
              border: '2px solid var(--secondary)'
            }}>
              <h3 style={{ color: 'var(--secondary)', fontWeight: 700, fontSize: '1.25rem', marginBottom: '0.5rem' }}>
                4-Number Match
              </h3>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>35%</div>
              <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem' }}>of Prize Pool</p>
            </div>

            <div className="card" style={{
              padding: '2rem',
              textAlign: 'center',
              border: '2px solid var(--primary)',
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.05), rgba(139, 92, 246, 0.05))'
            }}>
              <h3 style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '1.25rem', marginBottom: '0.5rem' }}>
                5-Number Match
              </h3>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>40%</div>
              <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem' }}>JACKPOT (Rolls Over!)</p>
            </div>
          </div>
        </div>
      </section>

      <section style={{ padding: '5rem 0' }}>
        <div className="container">
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '4rem'
          }}>
            <div style={{ flex: 1 }}>
              <h2 style={{
                fontSize: '2.25rem',
                fontWeight: 700,
                marginBottom: '1rem'
              }}>
                Your Impact Matters
              </h2>
              <p style={{ color: 'var(--gray-600)', marginBottom: '1.5rem', lineHeight: 1.8 }}>
                At least 10% of your subscription goes directly to your chosen charity. 
                You can even choose to donate more. Track your impact in your dashboard 
                and see the difference you're making.
              </p>
              <ul style={{
                listStyle: 'none',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                marginBottom: '2rem'
              }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span style={{ color: 'var(--success)' }}>✓</span>
                  Choose from verified charities
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span style={{ color: 'var(--success)' }}>✓</span>
                  Track your lifetime donations
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span style={{ color: 'var(--success)' }}>✓</span>
                  Increase your contribution anytime
                </li>
              </ul>
              <button 
                onClick={() => navigate('/charities')}
                className="btn btn-primary"
              >
                View Charities
              </button>
            </div>

            <div style={{
              flex: 1,
              background: 'var(--gradient-accent)',
              borderRadius: '1.5rem',
              padding: '3rem',
              color: 'white'
            }}>
              <div style={{ fontSize: '4rem', fontWeight: 800, marginBottom: '0.5rem' }}>
                $150,000+
              </div>
              <p style={{ opacity: 0.9, marginBottom: '2rem' }}>
                Donated to charities this year
              </p>
              <div style={{ fontSize: '4rem', fontWeight: 800, marginBottom: '0.5rem' }}>
                50+
              </div>
              <p style={{ opacity: 0.9 }}>
                Partner charities
              </p>
            </div>
          </div>
        </div>
      </section>

      <section style={{
        padding: '5rem 0',
        background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
        textAlign: 'center'
      }}>
        <div className="container">
          <h2 style={{
            fontSize: '2.5rem',
            fontWeight: 700,
            color: 'white',
            marginBottom: '1rem'
          }}>
            Ready to Play?
          </h2>
          <p style={{
            color: 'rgba(255, 255, 255, 0.9)',
            fontSize: '1.125rem',
            marginBottom: '2rem',
            maxWidth: '500px',
            margin: '0 auto 2rem'
          }}>
            Join today and start making every round count.
          </p>
          <button 
            onClick={() => navigate(user ? '/subscription' : '/register')}
            className="btn btn-lg"
            style={{
              background: 'white',
              color: 'var(--primary)',
              fontWeight: 700
            }}
          >
            {user ? 'Subscribe Now' : 'Get Started Free'}
          </button>
        </div>
      </section>
    </div>
  )
}

export default Home
