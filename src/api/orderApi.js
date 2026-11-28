import api from "./axios";

export const getOrders = async () => (await api.get("/orders")).data;

export const createOrder = async (data) => (await api.post("/orders", data)).data;

export const updateOrderStatus = async (id, status) =>
  (await api.patch(`/orders/${id}/status`, { status })).data;

export const cancelOrder = async (id) => (await api.patch(`/orders/${id}/cancel`)).data;