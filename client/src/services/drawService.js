import api from './api'

export const getDraws = () => api.get('/draws')

export const getDraw = (id) => api.get(`/draws/${id}`)

export const getUpcomingDraw = () => api.get('/draws/upcoming')

export const runDraw = (drawType) => api.post('/draws/run', { drawType })

export const simulateDraw = (drawType) => api.post('/draws/simulate', { drawType })
