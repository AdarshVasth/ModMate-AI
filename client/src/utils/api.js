import axios from 'axios'

const api = axios.create({
  baseURL: 'https://modmate-backend-h3n7.onrender.com',
  timeout: 10000,
})

export const getPosts = (status) =>
  api.get('/posts', { params: status ? { status } : {} }).then(r => r.data)

export const getPost = (id) =>
  api.get(`/posts/${id}`).then(r => r.data)

export const createPost = (data) =>
  api.post('/posts', data).then(r => r.data)

export const updatePost = (id, data) =>
  api.patch(`/posts/${id}`, data).then(r => r.data)

export const deletePost = (id) =>
  api.delete(`/posts/${id}`).then(r => r.data)

export const getAnalytics = () =>
  api.get('/analytics').then(r => r.data)

export const bulkModerate = (ids, action) =>
  api.post('/posts/bulk', { ids, action }).then(r => r.data)

export const seedDatabase = () =>
  api.get('/seed').then(r => r.data)

export default api