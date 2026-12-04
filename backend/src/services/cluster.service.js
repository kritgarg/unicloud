import { createK8sClients } from "../config/k8s.js";

const { kc, coreApi, appsApi, batchApi } = createK8sClients();

export function getClusterContextInfo() {
  return {
    currentContext: kc.getCurrentContext(),
  };
}

export async function getClusterSummary() {
  const [nsRes, nodesRes, podsRes] = await Promise.all([
    coreApi.listNamespace(),
    coreApi.listNode(),
    coreApi.listPodForAllNamespaces(),
  ]);

  const nodes = (nodesRes.items || []).map((node) => {
    const conditions = node.status?.conditions || [];
    const readyCond = conditions.find((c) => c.type === "Ready");
    const allocatable = node.status?.allocatable || {};
    const addresses = node.status?.addresses || [];
    const internalIp =
      addresses.find((a) => a.type === "InternalIP")?.address || null;

    return {
      name: node.metadata?.name,
      internalIp,
      ready: readyCond?.status === "True",
      labels: node.metadata?.labels || {},
      taints: node.spec?.taints || [],
      kubeletVersion: node.status?.nodeInfo?.kubeletVersion,
      cpuAllocatable: allocatable.cpu,
      memoryAllocatable: allocatable.memory,
      gpuAllocatable: allocatable["nvidia.com/gpu"] || "0",
    };
  });

  return {
    context: kc.getCurrentContext(),
    namespaceCount: (nsRes.items || []).length,
    podCount: (podsRes.items || []).length,
    nodes,
  };
}

export async function getNamespaces() {
  const nsRes = await coreApi.listNamespace();
  const namespaces = (nsRes.items || []).map((ns) => ({
    name: ns.metadata?.name,
    phase: ns.status?.phase,
    labels: ns.metadata?.labels || {},
    createdAt: ns.metadata?.creationTimestamp,
  }));

  return {
    count: namespaces.length,
    namespaces,
  };
}

export async function getNamespaceResources(namespace) {
  const [podsRes, deploymentsRes, jobsRes, quotasRes, pvcsRes] =
    await Promise.all([
      coreApi.listNamespacedPod({ namespace }),
      appsApi.listNamespacedDeployment({ namespace }),
      batchApi.listNamespacedJob({ namespace }),
      coreApi.listNamespacedResourceQuota({ namespace }),
      coreApi.listNamespacedPersistentVolumeClaim({ namespace }),
    ]);

  return {
    namespace,
    pods: (podsRes.items || []).map((p) => ({
      name: p.metadata?.name,
      phase: p.status?.phase,
      nodeName: p.spec?.nodeName || null,
    })),
    deployments: (deploymentsRes.items || []).map((d) => ({
      name: d.metadata?.name,
      replicas: d.spec?.replicas ?? 0,
      readyReplicas: d.status?.readyReplicas ?? 0,
    })),
    jobs: (jobsRes.items || []).map((j) => ({
      name: j.metadata?.name,
      activeDeadlineSeconds: j.spec?.activeDeadlineSeconds ?? null,
      succeeded: j.status?.succeeded ?? 0,
      failed: j.status?.failed ?? 0,
    })),
    quotas: (quotasRes.items || []).map((q) => ({
      name: q.metadata?.name,
      hard: q.status?.hard || {},
      used: q.status?.used || {},
    })),
    pvcs: (pvcsRes.items || []).map((v) => ({
      name: v.metadata?.name,
      phase: v.status?.phase,
      storageClassName: v.spec?.storageClassName || null,
      requestedStorage: v.spec?.resources?.requests?.storage || null,
    })),
  };
}
