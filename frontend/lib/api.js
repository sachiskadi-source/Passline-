const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

function getToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("passline_token");
}

export function setToken(token) {
  if (typeof window === "undefined") return;
  if (token) window.localStorage.setItem("passline_token", token);
  else window.localStorage.removeItem("passline_token");
}

async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.message || "Something went wrong.");
    error.status = res.status;
    error.payload = data;
    throw error;
  }
  return data;
}

export const api = {
  // Auth
  signup: (payload) => request("/auth/signup", { method: "POST", body: payload, auth: false }),
  verifyOtp: (payload) => request("/auth/verify-otp", { method: "POST", body: payload, auth: false }),
  resendOtp: (payload) => request("/auth/resend-otp", { method: "POST", body: payload, auth: false }),
  login: (payload) => request("/auth/login", { method: "POST", body: payload, auth: false }),
  googleLogin: (credential) =>
    request("/auth/google", { method: "POST", body: { credential }, auth: false }),
  me: () => request("/auth/me"),

  // Menu
  getMenu: (params = "") => request(`/menu${params}`, { auth: false }),
  createMenuItem: (payload) => request("/menu", { method: "POST", body: payload }),
  updateMenuItem: (id, payload) => request(`/menu/${id}`, { method: "PUT", body: payload }),
  toggleAvailability: (id, isAvailable) =>
    request(`/menu/${id}/availability`, { method: "PATCH", body: { isAvailable } }),
  deleteMenuItem: (id) => request(`/menu/${id}`, { method: "DELETE" }),

  // Tables
  getTables: () => request("/tables"),
  createTable: (payload) => request("/tables", { method: "POST", body: payload }),
  updateTableStatus: (id, status) => request(`/tables/${id}/status`, { method: "PATCH", body: { status } }),

  // Reservations
  createReservation: (payload) => request("/reservations", { method: "POST", body: payload }),
  getReservations: () => request("/reservations"),
  updateReservationStatus: (id, payload) =>
    request(`/reservations/${id}/status`, { method: "PATCH", body: payload }),

  // Orders
  createOrder: (payload) => request("/orders", { method: "POST", body: payload }),
  getOrders: (params = "") => request(`/orders${params}`),
  getOrder: (id) => request(`/orders/${id}`),
  updateOrderStatus: (id, status) => request(`/orders/${id}/status`, { method: "PATCH", body: { status } }),
  updateOrderItemStatus: (id, menuItemId, status) =>
    request(`/orders/${id}/items/${menuItemId}`, { method: "PATCH", body: { status } }),
  billOrder: (id, paymentMethod) => request(`/orders/${id}/bill`, { method: "POST", body: { paymentMethod } }),

  // Inventory
  getInventory: () => request("/inventory"),
  createInventoryItem: (payload) => request("/inventory", { method: "POST", body: payload }),
  updateInventoryItem: (id, payload) => request(`/inventory/${id}`, { method: "PUT", body: payload }),
  restockItem: (id, quantity) => request(`/inventory/${id}/restock`, { method: "POST", body: { quantity } }),
  deleteInventoryItem: (id) => request(`/inventory/${id}`, { method: "DELETE" }),

  // Staff
  getStaff: () => request("/staff"),
  addStaff: (payload) => request("/staff", { method: "POST", body: payload }),
  updateStaff: (id, payload) => request(`/staff/${id}`, { method: "PATCH", body: payload }),
  removeStaff: (id) => request(`/staff/${id}`, { method: "DELETE" }),

  // Analytics
  getSales: (range = "7d") => request(`/analytics/sales?range=${range}`),
  getOperations: (range = "7d") => request(`/analytics/operations?range=${range}`),
  getCustomers: () => request("/analytics/customers"),

  // AI
  getForecast: () => request("/ai/forecast"),
  getStockoutAlerts: () => request("/ai/stockouts"),
  askAssistant: (message, context) =>
    request("/ai/assistant", { method: "POST", body: { message, context } }),

  // Notifications
  getNotifications: () => request("/notifications"),
  markNotificationRead: (id) => request(`/notifications/${id}/read`, { method: "PATCH" }),
};

export { API_URL };
