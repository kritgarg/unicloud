import { apiClient } from "./apiClient";

export async function fetchNodes() {
  const { data } = await apiClient.get("/api/v1/access/nodes");
  return data;
}

export async function fetchAccessRequests(status) {
  const { data } = await apiClient.get("/api/v1/access/requests", {
    params: status ? { status } : undefined,
  });
  return data;
}

export async function createAccessRequest(payload) {
  const { data } = await apiClient.post("/api/v1/access/requests", payload);
  return data;
}

export async function decideAccessRequest(requestId, payload) {
  const { data } = await apiClient.patch(
    `/api/v1/access/requests/${encodeURIComponent(requestId)}/decision`,
    payload
  );
  return data;
}