import axios from 'axios'

const API = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
})

// Crops
export const getCrops = () => API.get('/crops/')
export const getMarkets = () => API.get('/markets/')

// Prices
export const getPrices = (cropId, marketId) => {
  let url = '/prices/?'
  if (cropId) url += `crop=${cropId}&`
  if (marketId) url += `market=${marketId}&`
  return API.get(url)
}

// Predictions
export const getPredictions = (crop, market, weeks = 12) =>
  API.get(`/predict/?crop=${crop}&market=${market}&weeks=${weeks}`)

// Auth
export const registerUser = (data) => API.post('/auth/register/', data)
export const loginUser = (data) => API.post('/auth/login/', data)

// Admin - Prices
export const addPriceRecord = (data) => API.post('/prices/', data)
export const deletePriceRecord = (id) => API.delete(`/prices/${id}/`)
export const updatePriceRecord = (id, data) => API.patch(`/prices/${id}/`, data)

// Admin - Users
export const getUsers = () => API.get('/users/')
export const deleteUser = (id) => API.delete(`/users/${id}/`)
export const updateUser = (id, data) => API.patch(`/users/${id}/`, data)
export const createUser = (data) => API.post('/users/create/', data)
export const resetUserPassword = (id, data) => API.post(`/users/${id}/reset-password/`, data)

// Password Reset Requests
export const requestPasswordReset = (data) => API.post('/request-password-reset/', data)
export const getPasswordResetRequests = () => API.get('/password-reset-requests/')
export const completePasswordReset = (id, data) => API.post(`/password-reset-requests/${id}/complete/`, data)
export const checkPasswordResetNotification = (userId) => API.get(`/users/${userId}/check-notification/`)
export const dismissPasswordResetNotification = (resetId) => API.post(`/password-reset-requests/${resetId}/dismiss/`)