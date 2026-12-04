import { apiClient } from "./apiClient";

export async function checkLinuxUsername(username) {
  const { data } = await apiClient.get("/api/v1/users/check-username", {
    params: { username },
  });
  return data;
}

export async function fetchUsers() {
  const { data } = await apiClient.get("/api/v1/users");
  return data;
}

export async function onboardUser(payload) {
  const { data } = await apiClient.post("/api/v1/users/onboard", payload);
  return data;
}