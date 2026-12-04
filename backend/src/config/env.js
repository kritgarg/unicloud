import "dotenv/config";

export const envConfig = {
  port: Number(process.env.PORT || 4000),
  databaseUrl: process.env.DATABASE_URL,
  kubeconfigPath: process.env.KUBECONFIG_PATH,
  kubeContext: process.env.KUBE_CONTEXT || "default",
  allowedEmailDomain: process.env.ALLOWED_EMAIL_DOMAIN || "adypu.edu.in",
  defaultCpuLimit: process.env.DEFAULT_CPU_LIMIT || "2",
  defaultMemoryLimit: process.env.DEFAULT_MEMORY_LIMIT || "4Gi",
  defaultMaxPods: Number(process.env.DEFAULT_MAX_PODS || 6),
};