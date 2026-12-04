import crypto from "node:crypto";
import { prisma } from "../config/db.js";
import { envConfig } from "../config/env.js";

const RESERVED_USERNAMES = new Set([
  "root",
  "admin",
  "sudo",
  "ubuntu",
  "debian",
  "k3s",
  "kube",
  "nobody",
  "sshd",
  "systemd",
]);

export function toSlug(email) {
  const base = email
    .split("@")[0]
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "-")
    .replace(/^-+|-+$/g, "");
  return (base || "student").slice(0, 24);
}

export function validateLinuxUsername(username) {
  if (!username || typeof username !== "string") {
    return { valid: false, reason: "Username is required" };
  }
  const normalized = username.trim().toLowerCase();
  if (!/^[a-z_][a-z0-9_-]{2,31}$/.test(normalized)) {
    return {
      valid: false,
      reason:
        "Use 3-32 lowercase letters, numbers, underscores, or hyphens, starting with a letter or underscore",
    };
  }
  if (RESERVED_USERNAMES.has(normalized)) {
    return { valid: false, reason: "Username is reserved" };
  }
  return { valid: true, normalized };
}

export async function checkUsernameAvailability(username) {
  const check = validateLinuxUsername(username);
  if (!check.valid) {
    return { available: false, reason: check.reason };
  }

  const existing = await prisma.user.findUnique({
    where: { linuxUsername: check.normalized },
    select: { id: true },
  });

  if (existing) {
    return { available: false, reason: "Username is already taken" };
  }

  return { available: true, username: check.normalized };
}

export async function listUsers() {
  return prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      nodeAccess: {
        include: { node: true },
      },
    },
  });
}

export async function onboardUser({
  email,
  name,
  linuxUsername,
  sshPublicKey,
  role = "STUDENT",
}) {
  const normalizedEmail = email.trim().toLowerCase();
  const slug = toSlug(normalizedEmail);
  const namespace = `stu-${slug}`;

  const chosenUsername = linuxUsername
    ? linuxUsername.trim().toLowerCase()
    : `stu_${slug.replace(/-/g, "_")}`;

  const usernameCheck = validateLinuxUsername(chosenUsername);
  if (!usernameCheck.valid) {
    const err = new Error(usernameCheck.reason);
    err.statusCode = 400;
    throw err;
  }

  const tempPassword = crypto.randomBytes(12).toString("base64url");

  const user = await prisma.user.upsert({
    where: { email: normalizedEmail },
    update: {
      name: name ?? undefined,
      linuxUsername: usernameCheck.normalized,
      sshPublicKey: sshPublicKey ?? undefined,
    },
    create: {
      email: normalizedEmail,
      name: name || null,
      slug,
      namespace,
      linuxUsername: usernameCheck.normalized,
      mustChangePass: true,
      sshPublicKey: sshPublicKey || null,
      role,
      cpuLimit: envConfig.defaultCpuLimit,
      memoryLimit: envConfig.defaultMemoryLimit,
      maxPods: envConfig.defaultMaxPods,
    },
  });

  return {
    user,
    initialGatewayCredentials: {
      gatewayHost: "nst-n1.nstsdc.org",
      linuxUsername: user.linuxUsername,
      temporaryPassword: tempPassword,
      mustChangePasswordOnFirstLogin: user.mustChangePass,
    },
  };
}
