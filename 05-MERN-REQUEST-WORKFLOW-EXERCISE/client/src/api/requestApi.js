import client from "./axiosClient.js";

export const createRequest = (details) => client.post("/requests", details);
export const getMyRequests = () => client.get("/requests/my");
export const getAllRequests = () => client.get("/requests");
export const getRequest = (id, config) =>
  client.get(`/requests/${encodeURIComponent(id)}`, config);
export const updateDraft = (id, fields) =>
  client.patch(`/requests/${encodeURIComponent(id)}`, fields);
export const submitRequest = (id) =>
  client.patch(`/requests/${encodeURIComponent(id)}/submit`);
export const discardRequest = (id) =>
  client.delete(`/requests/${encodeURIComponent(id)}`);
export const cancelRequest = (id) =>
  client.patch(`/requests/${encodeURIComponent(id)}/cancel`);
export const decideRequest = (id, decision) =>
  client.patch(`/requests/${encodeURIComponent(id)}/status`, decision);
