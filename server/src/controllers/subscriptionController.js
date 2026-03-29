import stripe from 'stripe'
import User from '../models/User.js'
import Subscription from '../models/Subscription.js'

const stripeClient = stripe(process.env.STRIPE_SECRET_KEY)

const PLAN_PRICES = {
  monthly: {
    price: 999,
    name: 'Monthly Plan'
  },
  yearly: {
    price: 9999,
    name: 'Yearly Plan'
  }
}

export const createSubscription = async (req, res) => {
  try {
    const { plan } = req.body
    
    if (!['monthly', 'yearly'].includes(plan)) {
      return res.status(400).json({ message: 'Invalid plan type' })
    }
    
    const user = await User.findById(req.user._id)
    
    if (user.subscriptionStatus === 'active') {
      return res.status(400).json({ message: 'User already has an active subscription' })
    }
    
    let customerId = user.stripeCustomerId
    
    if (!customerId) {
      const customer = await stripeClient.customers.create({
        email: user.email,
        metadata: {
          userId: user._id.toString()
        }
      })
      customerId = customer.id
      user.stripeCustomerId = customerId
      await user.save()
    }
    
    const subscription = await stripeClient.subscriptions.create({
      customer: customerId,
      items: [{
        price_data: {
          currency: 'usd',
          product_data: {
            name: PLAN_PRICES[plan].name
          },
          unit_amount: PLAN_PRICES[plan].price,
          recurring: {
            interval: plan === 'monthly' ? 'month' : 'year'
          }
        }
      }],
      payment_behavior: 'default_incomplete',
      payment_settings: {
        save_default_payment_method: 'on_subscription'
      },
      expand: ['latest_invoice.payment_intent'],
      metadata: {
        userId: user._id.toString(),
        plan
      }
    })
    
    const invoice = subscription.latest_invoice
    const paymentIntent = invoice.payment_intent
    
    res.json({
      subscriptionId: subscription.id,
      clientSecret: paymentIntent.client_secret,
      customerId
    })
  } catch (error) {
    console.error('Create subscription error:', error)
    res.status(500).json({ message: error.message || 'Failed to create subscription' })
  }
}

export const handleWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature']
  
  let event
  
  try {
    event = stripeClient.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    )
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message)
    return res.status(400).send(`Webhook Error: ${err.message}`)
  }
  
  try {
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object
        const userId = subscription.metadata.userId
        
        const user = await User.findById(userId)
        if (!user) break
        
        user.stripeSubscriptionId = subscription.id
        user.subscriptionPlan = subscription.metadata.plan
        user.subscriptionStatus = subscription.status === 'active' ? 'active' : 'inactive'
        
        const periodEnd = new Date(subscription.current_period_end * 1000)
        user.subscriptionEndDate = periodEnd
        
        await user.save()
        
        await Subscription.findOneAndUpdate(
          { stripeSubscriptionId: subscription.id },
          {
            userId,
            plan: subscription.metadata.plan,
            status: subscription.status,
            stripeSubscriptionId: subscription.id,
            stripeCustomerId: subscription.customer,
            currentPeriodStart: new Date(subscription.current_period_start * 1000),
            currentPeriodEnd: periodEnd,
            amount: subscription.items.data[0]?.price?.unit_amount || 0
          },
          { upsert: true, new: true }
        )
        break
      }
      
      case 'customer.subscription.deleted': {
        const subscription = event.data.object
        const userId = subscription.metadata.userId
        
        await User.findByIdAndUpdate(userId, {
          subscriptionStatus: 'cancelled',
          subscriptionPlan: 'none'
        })
        
        await Subscription.findOneAndUpdate(
          { stripeSubscriptionId: subscription.id },
          { status: 'cancelled' }
        )
        break
      }
      
      case 'invoice.payment_failed': {
        const invoice = event.data.object
        const subscriptionId = invoice.subscription
        
        if (subscriptionId) {
          await Subscription.findOneAndUpdate(
            { stripeSubscriptionId: subscriptionId },
            { status: 'past_due' }
          )
          
          const sub = await Subscription.findOne({ stripeSubscriptionId: subscriptionId })
          if (sub) {
            await User.findByIdAndUpdate(sub.userId, {
              subscriptionStatus: 'inactive'
            })
          }
        }
        break
      }
      
      default:
        console.log(`Unhandled event type: ${event.type}`)
    }
    
    res.json({ received: true })
  } catch (error) {
    console.error('Webhook handler error:', error)
    res.status(500).json({ message: 'Webhook handler failed' })
  }
}

export const getSubscriptionStatus = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
    
    let subscription = null
    if (user.stripeSubscriptionId) {
      subscription = await Subscription.findOne({ 
        stripeSubscriptionId: user.stripeSubscriptionId 
      })
    }
    
    res.json({
      status: user.subscriptionStatus,
      plan: user.subscriptionPlan,
      endDate: user.subscriptionEndDate,
      stripeSubscriptionId: user.stripeSubscriptionId,
      subscription
    })
  } catch (error) {
    console.error('Get subscription status error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const cancelSubscription = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
    
    if (!user.stripeSubscriptionId) {
      return res.status(400).json({ message: 'No active subscription to cancel' })
    }
    
    await stripeClient.subscriptions.update(user.stripeSubscriptionId, {
      cancel_at_period_end: true
    })
    
    await Subscription.findOneAndUpdate(
      { stripeSubscriptionId: user.stripeSubscriptionId },
      { cancelAtPeriodEnd: true }
    )
    
    res.json({ message: 'Subscription will be cancelled at the end of the current period' })
  } catch (error) {
    console.error('Cancel subscription error:', error)
    res.status(500).json({ message: 'Failed to cancel subscription' })
  }
}

export const verifySubscription = async (req, res) => {
  try {
    const { subscriptionId } = req.body
    
    if (!subscriptionId) {
      return res.status(400).json({ message: 'Subscription ID is required' })
    }
    
    const subscription = await stripeClient.subscriptions.retrieve(subscriptionId)
    
    if (subscription.status === 'active') {
      const user = await User.findById(req.user._id)
      
      user.stripeSubscriptionId = subscription.id
      user.subscriptionStatus = 'active'
      user.subscriptionPlan = subscription.metadata.plan || (subscription.items.data[0].price.recurring.interval === 'month' ? 'monthly' : 'yearly')
      user.subscriptionEndDate = new Date(subscription.current_period_end * 1000)
      
      await user.save()
      
      await Subscription.findOneAndUpdate(
        { stripeSubscriptionId: subscription.id },
        {
          userId: user._id,
          plan: user.subscriptionPlan,
          status: 'active',
          stripeSubscriptionId: subscription.id,
          stripeCustomerId: subscription.customer,
          currentPeriodStart: new Date(subscription.current_period_start * 1000),
          currentPeriodEnd: user.subscriptionEndDate,
          amount: subscription.items.data[0]?.price?.unit_amount || 0
        },
        { upsert: true, new: true }
      )
      
      return res.json({ status: 'active', user })
    }
    
    res.json({ status: subscription.status })
  } catch (error) {
    console.error('Verify subscription error:', error)
    res.status(500).json({ message: 'Failed to verify subscription' })
  }
}
