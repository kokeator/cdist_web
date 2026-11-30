<template>
  <main class="container">
    <header>
      <h1>Ejercicio 1: Consumo de API Externa (DummyJSON)</h1>
      <p class="subtitle">Práctica 1C - Computación Distribuida</p>
    </header>

    <!-- Formulario para simular creación de usuario -->
    <section class="card form-section">
      <h2>Añadir Nuevo Usuario</h2>
      <form @submit.prevent="handleCreateUser" class="user-form">
        <div class="form-group">
          <label for="firstName">Nombre:</label>
          <input 
            id="firstName" 
            v-model.trim="newUser.firstName" 
            type="text" 
            placeholder="Ej. Carlos" 
            required 
          />
        </div>

        <div class="form-group">
          <label for="lastName">Apellido:</label>
          <input 
            id="lastName" 
            v-model.trim="newUser.lastName" 
            type="text" 
            placeholder="Ej. Gómez" 
            required 
          />
        </div>

        <div class="form-group">
          <label for="email">Correo Electrónico:</label>
          <input 
            id="email" 
            v-model.trim="newUser.email" 
            type="email" 
            placeholder="carlos@example.com" 
            required 
          />
        </div>

        <div class="form-group">
          <label for="age">Edad:</label>
          <input 
            id="age" 
            v-model.number="newUser.age" 
            type="number" 
            min="1" 
            max="120" 
            placeholder="25" 
            required 
          />
        </div>

        <button type="submit" class="btn-submit" :disabled="submitting">
          {{ submitting ? 'Guardando...' : 'Crear Usuario' }}
        </button>
      </form>

      <!-- Mensajes de feedback -->
      <div v-if="successMsg" class="alert success">{{ successMsg }}</div>
      <div v-if="errorMsg" class="alert error">{{ errorMsg }}</div>
    </section>

    <!-- Lista y navegación dinámica -->
    <section class="card table-section">
      <div class="table-header">
        <h2>Catálogo de Usuarios</h2>
        <span class="badge" v-if="total > 0">Total registrados: {{ total }}</span>
      </div>

      <div v-if="loading" class="state-msg">
        <p>Cargando datos desde DummyJSON...</p>
      </div>

      <div v-else-if="users.length === 0" class="state-msg">
        <p>No se encontraron registros de usuarios.</p>
      </div>

      <div v-else class="table-wrapper">
        <table class="user-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Avatar</th>
              <th>Nombre Completo</th>
              <th>Email</th>
              <th>Edad</th>
              <th>Ciudad</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in users" :key="user.id">
              <td><strong>#{{ user.id }}</strong></td>
              <td>
                <img 
                  :src="user.image || 'https://dummyimage.com/40x40/ccc/fff&text=U'" 
                  :alt="user.firstName" 
                  class="avatar"
                />
              </td>
              <td>{{ user.firstName }} {{ user.lastName }}</td>
              <td>{{ user.email }}</td>
              <td>{{ user.age }} años</td>
              <td>{{ user.address ? user.address.city : 'N/A' }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Controles de navegación y paginación -->
      <nav class="pagination" aria-label="Navegación de páginas">
        <button 
          class="btn-page" 
          @click="changePage(-1)" 
          :disabled="skip === 0 || loading"
        >
          &larr; Anterior
        </button>

        <span class="page-indicator">
          Página <strong>{{ currentPage }}</strong> de <strong>{{ totalPages }}</strong>
        </span>

        <button 
          class="btn-page" 
          @click="changePage(1)" 
          :disabled="skip + limit >= total || loading"
        >
          Siguiente &rarr;
        </button>
      </nav>
    </section>
  </main>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import dummyJsonService from './services/dummyJsonService';

// Estado de la tabla y paginación
const users = ref([]);
const total = ref(0);
const limit = 10;
const skip = ref(0);
const loading = ref(false);

// Estado del formulario
const submitting = ref(false);
const successMsg = ref('');
const errorMsg = ref('');

const newUser = ref({
  firstName: '',
  lastName: '',
  email: '',
  age: null
});

// Cálculos reactivos de la paginación
const currentPage = computed(() => Math.floor(skip.value / limit) + 1);
const totalPages = computed(() => Math.ceil(total.value / limit) || 1);

// Carga de usuarios desde la API
const fetchUsers = async () => {
  loading.value = true;
  errorMsg.value = '';
  try {
    const response = await dummyJsonService.getUsers(limit, skip.value);
    users.value = response.data.users;
    total.value = response.data.total;
  } catch (err) {
    console.error('Error al recuperar usuarios:', err);
    errorMsg.value = 'No se pudo conectar con la API de DummyJSON.';
  } finally {
    loading.value = false;
  }
};

// Navegación entre páginas
const changePage = (step) => {
  const newSkip = skip.value + step * limit;
  if (newSkip >= 0 && newSkip < total.value) {
    skip.value = newSkip;
    fetchUsers();
  }
};

// Envío del formulario
const handleCreateUser = async () => {
  submitting.value = true;
  successMsg.value = '';
  errorMsg.value = '';

  try {
    const payload = { ...newUser.value };
    const response = await dummyJsonService.createUser(payload);

    // DummyJSON responde con el objeto enviado y un ID asignado (simulación)
    users.value.unshift(response.data);
    successMsg.value = `Usuario "${response.data.firstName} ${response.data.lastName}" creado con éxito (ID generado: ${response.data.id}).`;

    // Resetear formulario
    newUser.value = { firstName: '', lastName: '', email: '', age: null };
  } catch (err) {
    console.error('Error al crear usuario:', err);
    errorMsg.value = 'Ocurrió un error al enviar el usuario a la API.';
  } finally {
    submitting.value = false;
  }
};

// Carga inicial al montar el componente
onMounted(() => {
  fetchUsers();
});
</script>

<style scoped>
.container {
  max-width: 900px;
  margin: 0 auto;
  padding: 32px 16px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  color: #1e293b;
}

header {
  margin-bottom: 24px;
}

h1 {
  font-size: 1.6rem;
  margin-bottom: 4px;
}

.subtitle {
  color: #64748b;
  font-size: 0.95rem;
}

.card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
}

h2 {
  font-size: 1.2rem;
  margin-top: 0;
  margin-bottom: 16px;
  border-bottom: 1px solid #f1f5f9;
  padding-bottom: 8px;
}

.user-form {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
  align-items: flex-end;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #475569;
}

.form-group input {
  padding: 8px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 0.9rem;
}

.form-group input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.15);
}

.btn-submit {
  padding: 9px 16px;
  background-color: #2563eb;
  color: #ffffff;
  font-weight: 500;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-submit:hover:not(:disabled) {
  background-color: #1d4ed8;
}

.btn-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.alert {
  margin-top: 16px;
  padding: 10px 14px;
  border-radius: 6px;
  font-size: 0.9rem;
}

.alert.success {
  background-color: #f0fdf4;
  color: #166534;
  border: 1px solid #bbf7d0;
}

.alert.error {
  background-color: #fef2f2;
  color: #991b1b;
  border: 1px solid #fecaca;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.badge {
  background: #f1f5f9;
  color: #475569;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 600;
}

.table-wrapper {
  overflow-x: auto;
}

.user-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  font-size: 0.9rem;
}

.user-table th {
  background-color: #f8fafc;
  color: #475569;
  font-weight: 600;
  padding: 12px 10px;
  border-bottom: 2px solid #e2e8f0;
}

.user-table td {
  padding: 10px;
  border-bottom: 1px solid #f1f5f9;
}

.avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
  background-color: #e2e8f0;
}

.state-msg {
  text-align: center;
  padding: 30px;
  color: #64748b;
}

.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
  padding-top: 14px;
  border-top: 1px solid #f1f5f9;
}

.btn-page {
  padding: 6px 14px;
  background-color: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 0.85rem;
  cursor: pointer;
}

.btn-page:hover:not(:disabled) {
  background-color: #f8fafc;
  border-color: #94a3b8;
}

.btn-page:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.page-indicator {
  font-size: 0.85rem;
  color: #64748b;
}
</style>