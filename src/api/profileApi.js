import api from "./axios";

const unwrap = (response) => response.data?.data ?? response.data;

export const getProfile = async () => unwrap(await api.get("/profile"));

export const updateProfile = async (values) =>
  unwrap(await api.put("/profile", values));

export const updatePassword = async (values) => {
  const response = await api.put("/profile/password", values);
  return response.data;
};