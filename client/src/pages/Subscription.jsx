import { useState, useEffect } from 'react'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { useAuth } from '../context/AuthContext'
import { createSubscription, getSubscriptionStatus, cancelSubscription } from '../services/subscriptionService'

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || 'pk_test_placeholder')

const PLANS = {
  monthly: {
    name: 'Monthly',
    price: 9.99,
    period: 'month',
    features: [
      'Enter up to 5 golf scores',
      'Participate in monthly draws',
      'Win prize money',
      'Support your chosen charity',
      'Track your winnings'
    ]
  },
  yearly: {
    name: 'Yearly',
    price: 99.99,
    period: 'year',
    savings: 'Save $19.89',
    features: [
      'Everything in Monthly',
      '2 months free',
      'Priority support',
      'Early access to new features',
      'Special yearly member draws'
    ]
  }
}

function SubscriptionContent() {
  const stripe = useStripe()
  const elements = useElements()
  const { user, checkAuth } = useAuth()
  const [subscription, setSubscription] = useState(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(null)
  const [showCard, setShowCard] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState(null)

  useEffect(() => {
    loadSubscription()
  }, [])

  const loadSubscription = async () => {
    try {
      const { data } = await getSubscriptionStatus()
      setSubscription(data)
    } catch (err) {
      console.error('Failed to load subscription')
    } finally {
      setLoading(false)
    }
  }

  const handleSubscribe = async (event) => {
    event.preventDefault()
    if (!stripe || !elements || !selectedPlan) return

    setProcessing(selectedPlan)
    
    try {
      const { data } = await createSubscription(selectedPlan)
      
      const { error } = await stripe.confirmCardPayment(data.clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
        }
      })

      if (error) {
        alert(error.message)
      } else {
        // Verify subscription on backend immediately
        await verifySubscription(data.subscriptionId)
        await checkAuth()
        await loadSubscription()
        alert('Subscription successful! You are now eligible for the next draw.')
        setShowCard(false)
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create subscription')
    } finally {
      setProcessing(null)
    }
  }

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel your subscription?')) return
    
    try {
      await cancelSubscription()
      await loadSubscription()
      alert('Subscription cancelled. You will retain access until the end of your billing period.')
    } catch (err) {
      alert('Failed to cancel subscription')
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
      <div className="page-header" style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <h1 className="page-title">Choose Your Plan</h1>
        <p className="page-subtitle">Select a subscription to start playing and winning</p>
      </div>

      {subscription?.status === 'active' && (
        <div className="card" style={{ 
          maxWidth: '600px', 
          margin: '0 auto 2rem',
          padding: '1.5rem',
          background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1), rgba(20, 184, 166, 0.1))',
          border: '2px solid var(--success)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h3 style={{ fontWeight: 600, marginBottom: '0.25rem' }}>
                Current Plan: {PLANS[subscription.plan]?.name || subscription.plan}
              </h3>
              <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem' }}>
                {subscription.endDate && `Renews on ${new Date(subscription.endDate).toLocaleDateString()}`}
              </p>
            </div>
            <button onClick={handleCancel} className="btn btn-secondary btn-sm">
              Cancel Subscription
            </button>
          </div>
        </div>
      )}

      {!showCard ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '2rem',
          maxWidth: '800px',
          margin: '0 auto'
        }}>
          {Object.entries(PLANS).map(([key, plan]) => (
            <div 
              key={key}
              className="card"
              style={{
                padding: '2rem',
                position: 'relative',
                border: subscription?.plan === key ? '2px solid var(--primary)' : undefined
              }}
            >
              {key === 'yearly' && (
                <div style={{
                  position: 'absolute',
                  top: '-12px',
                  right: '20px',
                  background: 'var(--gradient-accent)',
                  color: 'white',
                  padding: '0.25rem 0.75rem',
                  borderRadius: '9999px',
                  fontSize: '0.75rem',
                  fontWeight: 600
                }}>
                  BEST VALUE
                </div>
              )}

              <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                {plan.name}
              </h3>

              <div style={{ marginBottom: '1.5rem' }}>
                <span style={{ fontSize: '2.5rem', fontWeight: 800 }}>${plan.price}</span>
                <span style={{ color: 'var(--gray-500)' }}>/ {plan.period}</span>
              </div>

              {plan.savings && (
                <p style={{
                  color: 'var(--success)',
                  fontWeight: 600,
                  marginBottom: '1rem',
                  fontSize: '0.875rem'
                }}>
                  {plan.savings}
                </p>
              )}

              <ul style={{
                listStyle: 'none',
                marginBottom: '2rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem'
              }}>
                {plan.features.map((feature, idx) => (
                  <li key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ color: 'var(--success)' }}>✓</span>
                    <span style={{ fontSize: '0.9375rem', color: 'var(--gray-700)' }}>{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => {
                  setSelectedPlan(key)
                  setShowCard(true)
                }}
                disabled={processing !== null || subscription?.status === 'active'}
                className={`btn ${key === 'yearly' ? 'btn-accent' : 'btn-primary'}`}
                style={{ width: '100%' }}
              >
                {subscription?.plan === key ? 'Current Plan' : 
                 subscription?.status === 'active' ? 'Already Subscribed' :
                 'Select Plan'}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="card" style={{ maxWidth: '500px', margin: '0 auto', padding: '2rem' }}>
          <h3 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
            Pay for {PLANS[selectedPlan].name} Plan
          </h3>
          <form onSubmit={handleSubscribe}>
            <div style={{ 
              padding: '1rem', 
              border: '1px solid var(--gray-300)', 
              borderRadius: '8px',
              marginBottom: '1.5rem'
            }}>
              <CardElement options={{
                style: {
                  base: {
                    fontSize: '16px',
                    color: '#424770',
                    '::placeholder': { color: '#aab7c4' },
                  },
                  invalid: { color: '#9e2146' },
                }
              }} />
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button 
                type="button" 
                onClick={() => setShowCard(false)} 
                className="btn btn-secondary" 
                style={{ flex: 1 }}
                disabled={processing !== null}
              >
                Back
              </button>
              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ flex: 1 }}
                disabled={processing !== null || !stripe}
              >
                {processing ? 'Processing...' : `Pay $${PLANS[selectedPlan].price}`}
              </button>
            </div>
          </form>
        </div>
      )}

      <div style={{
        textAlign: 'center',
        marginTop: '3rem',
        color: 'var(--gray-500)',
        fontSize: '0.875rem'
      }}>
        <p>Secure payment powered by Stripe. Cancel anytime.</p>
        <p>Minimum 10% of your subscription goes to your chosen charity.</p>
      </div>
    </div>
  )
}

function Subscription() {
  return (
    <Elements stripe={stripePromise}>
      <SubscriptionContent />
    </Elements>
  )
}

export default Subscription

