import { apiClient } from "./apiClient";

export async function getHealth() {
  const { data } = await apiClient.get("/health");
  return data;
}

export async function getClusterSummary() {
  const { data } = await apiClient.get("/api/v1/cluster/summary");
  return data;
}

export async function getNamespaces() {
  const { data } = await apiClient.get("/api/v1/cluster/namespaces");
  return data;
}

export async function getNamespaceResources(namespace) {
  const { data } = await apiClient.get(
    `/api/v1/cluster/namespaces/${encodeURIComponent(namespace)}/resources`
  );
  return data;
}