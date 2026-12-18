import client from "./axiosClient.js";

export const register = (details) => client.post("/auth/register", details);
export const login = (credentials) => client.post("/auth/login", credentials);
export const logout = () => client.post("/auth/logout");
export const getCurrentUser = (config) => client.get("/auth/me", config);
