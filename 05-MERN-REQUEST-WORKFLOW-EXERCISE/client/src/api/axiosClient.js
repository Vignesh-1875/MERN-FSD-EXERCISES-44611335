import axios from "axios";

const client = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

const ignoredUnauthorizedPaths = new Set([
  "/auth/login",
  "/auth/register",
]);

let unauthorizedHandler;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

client.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestPath = error.config?.url?.split("?")[0];
    if (
      error.response?.status === 401 &&
      !error.config?.skipUnauthorizedHandler &&
      !ignoredUnauthorizedPaths.has(requestPath)
    ) {
      unauthorizedHandler?.();
    }
    return Promise.reject(error);
  },
);

export default client;
