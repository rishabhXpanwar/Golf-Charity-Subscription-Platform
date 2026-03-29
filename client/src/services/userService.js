import api from './api'

export const getProfile = () => api.get('/users/profile')

export const updateProfile = (profileData) => api.put('/users/profile', profileData)

export const updateCharity = (charityData) => api.put('/users/charity', charityData)

export const getUserStats = () => api.get('/users/stats')

export const joinDraw = (drawType) => api.post('/users/join-draw', { drawType })
