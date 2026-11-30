import axios from 'axios';

// Instancia base de Axios apuntando al dominio de DummyJSON
const apiClient = axios.create({
  baseURL: 'https://dummyjson.com',
  headers: {
    'Content-Type': 'application/json'
  }
});

export default {
  // Obtiene los usuarios con paginación usando limit y skip
  getUsers(limit = 10, skip = 0) {
    return apiClient.get(`/users?limit=${limit}&skip=${skip}`);
  },

  // Simula la creación de un nuevo usuario enviando un POST
  createUser(userData) {
    return apiClient.post('/users/add', userData);
  }
};