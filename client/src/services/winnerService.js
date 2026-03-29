import api from './api'

export const getWinners = (params) => api.get('/winners', { params })

export const getUserWinnings = () => api.get('/winners/my-winnings')

export const getWinner = (id) => api.get(`/winners/${id}`)

export const uploadProof = (id, formData) => api.post(`/winners/${id}/proof`, formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
})

export const verifyWinner = (id, data) => api.put(`/winners/${id}/verify`, data)

export const markAsPaid = (id, payoutReference) => api.put(`/winners/${id}/paid`, { payoutReference })
