import api from './api'

export const getScores = () => api.get('/scores')

export const addScore = (scoreData) => api.post('/scores', scoreData)

export const updateScore = (id, scoreData) => api.put(`/scores/${id}`, scoreData)

export const deleteScore = (id) => api.delete(`/scores/${id}`)
