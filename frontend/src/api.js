import axios from 'axios'

const api = axios.create({ baseURL: 'http://localhost:8080/api' })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Expired login: clear it and ask the user to log in again
    if (error.response?.status === 401 && !error.config.url.startsWith('/auth')) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      sessionStorage.setItem('expired', '1')
      window.location.assign('/login')
    }
    return Promise.reject(error)
  },
)

export const errorMessage = (error) =>
  error.response?.data?.message || 'Something went wrong. Please try again.'

export default api