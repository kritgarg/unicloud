import { prisma } from "../config/db.js";

export async function listNodes() {
  return prisma.clusterNode.findMany({
    orderBy: { hostname: "asc" },
  });
}

export async function listAccessRequests(status) {
  return prisma.nodeAccess.findMany({
    where: status ? { status } : undefined,
    orderBy: { updatedAt: "desc" },
    include: {
      user: true,
      node: true,
    },
  });
}

export async function createAccessRequest({ userId, nodeId, reason }) {
  return prisma.nodeAccess.upsert({
    where: {
      userId_nodeId: { userId, nodeId },
    },
    update: {
      status: "PENDING",
      reason: reason || null,
    },
    create: {
      userId,
      nodeId,
      status: "PENDING",
      reason: reason || null,
    },
    include: {
      user: true,
      node: true,
    },
  });
}

export async function decideAccessRequest({ requestId, decision, approvedBy }) {
  const validDecisions = ["APPROVED", "REJECTED", "REVOKED"];
  if (!validDecisions.includes(decision)) {
    const err = new Error(
      "Invalid decision. Use APPROVED, REJECTED, or REVOKED."
    );
    err.statusCode = 400;
    throw err;
  }

  return prisma.nodeAccess.update({
    where: { id: requestId },
    data: {
      status: decision,
      approvedBy: approvedBy || "admin",
    },
    include: {
      user: true,
      node: true,
    },
  });
}
