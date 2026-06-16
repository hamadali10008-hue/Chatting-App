const API_URL = "https://localhost:7089/api";

// 🔐 LOGIN
export const loginUser = (username, password) => {
  return fetch(`${API_URL}/Auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ username, password }),
  });
};

// 📋 GET TASKS
export const getTasks = (token) => {
  return fetch(`${API_URL}/Tasks`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

// ➕ ADD TASK
export const addTask = (task, token) => {
  return fetch(`${API_URL}/Tasks`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(task),
  });
};

// ❌ DELETE TASK
export const deleteTask = (id, token) => {
  return fetch(`${API_URL}/Tasks/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};