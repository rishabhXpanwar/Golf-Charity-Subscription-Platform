import api from './api'

export const getUsers = (params) => api.get('/admin/users', { params })

export const getUser = (id) => api.get(`/admin/users/${id}`)

export const editUser = (id, data) => api.put(`/admin/users/${id}`, data)

export const editUserScores = (userId, scores) => api.put(`/admin/users/${userId}/scores`, { scores })

export const getReports = () => api.get('/admin/reports')

export const getAnalytics = () => api.get('/admin/analytics')
