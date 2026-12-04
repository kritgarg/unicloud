import * as clusterService from "../services/cluster.service.js";

export function healthCheck(_req, res) {
  const { currentContext } = clusterService.getClusterContextInfo();
  res.json({
    status: "ok",
    mode: "read-only-cluster",
    currentContext,
  });
}

export async function getClusterSummary(_req, res, next) {
  try {
    const summary = await clusterService.getClusterSummary();
    res.json(summary);
  } catch (err) {
    next(err);
  }
}

export async function getNamespaces(_req, res, next) {
  try {
    const data = await clusterService.getNamespaces();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getNamespaceResources(req, res, next) {
  try {
    const { namespace } = req.params;
    const data = await clusterService.getNamespaceResources(namespace);
    res.json(data);
  } catch (err) {
    next(err);
  }
}
