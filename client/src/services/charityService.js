import api from './api'

export const getCharities = (params) => api.get('/charities', { params })

export const getCharity = (id) => api.get(`/charities/${id}`)

export const updateCharity = (id, data) => api.put(`/charities/${id}`, data)

export const createCharity = (data) => api.post('/charities', data)

export const deleteCharity = (id) => api.delete(`/charities/${id}`)
