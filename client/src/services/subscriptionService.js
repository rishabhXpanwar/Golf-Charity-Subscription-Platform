import api from './api'

export const getSubscriptionStatus = () => api.get('/subscriptions/status')

export const createSubscription = (plan) => api.post('/subscriptions/create', { plan })

export const verifySubscription = (subscriptionId) => api.post('/subscriptions/verify', { subscriptionId })

export const cancelSubscription = () => api.post('/subscriptions/cancel')
