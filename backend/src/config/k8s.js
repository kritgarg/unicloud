import * as k8s from "@kubernetes/client-node";
import { envConfig } from "./env.js";

export function createK8sClients() {
  const kc = new k8s.KubeConfig();

  if (envConfig.kubeconfigPath) {
    kc.loadFromFile(envConfig.kubeconfigPath);
  } else {
    kc.loadFromDefault();
  }

  if (envConfig.kubeContext) {
    kc.setCurrentContext(envConfig.kubeContext);
  }

  return {
    kc,
    coreApi: kc.makeApiClient(k8s.CoreV1Api),
    appsApi: kc.makeApiClient(k8s.AppsV1Api),
    batchApi: kc.makeApiClient(k8s.BatchV1Api),
  };
}
