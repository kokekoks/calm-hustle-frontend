import api from "./axios";

export const getProducts = async () => (await api.get("/products")).data;
export const getProduct = async (id) => (await api.get(`/products/${id}`)).data;

export const createProduct = async (data) =>
  (await api.post("/products", data)).data;

export const updateProduct = async (id, data) => {
  if (data instanceof FormData) {
    data.append("_method", "PUT");
    return (await api.post(`/products/${id}`, data)).data;
  }
  return (await api.put(`/products/${id}`, data)).data;
};

export const deleteProduct = async (id) => (await api.delete(`/products/${id}`)).data;