import api from "./axios";

export const getReviews = async (productId) => {
  const response = await api.get(`/products/${productId}/reviews`);
  return response.data;
};

export const saveReview = async (productId, values) => {
  const response = await api.post(`/products/${productId}/reviews`, values);
  return response.data?.data;
};

export const deleteReview = async (reviewId) => {
  const response = await api.delete(`/reviews/${reviewId}`);
  return response.data;
};

export const getRatingSummaries = async () => {
  const response = await api.get("/ratings");
  return response.data?.data ?? {};
};