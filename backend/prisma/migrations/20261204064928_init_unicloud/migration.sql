-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('STUDENT', 'ADMIN');

-- CreateEnum
CREATE TYPE "AccessStatus" AS ENUM ('PENDING', 'APPROVED', 'REVOKED', 'REJECTED');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "slug" TEXT NOT NULL,
    "namespace" TEXT NOT NULL,
    "linuxUsername" TEXT,
    "mustChangePass" BOOLEAN NOT NULL DEFAULT true,
    "sshPublicKey" TEXT,
    "role" "UserRole" NOT NULL DEFAULT 'STUDENT',
    "cpuLimit" TEXT NOT NULL DEFAULT '2',
    "memoryLimit" TEXT NOT NULL DEFAULT '4Gi',
    "maxPods" INTEGER NOT NULL DEFAULT 6,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClusterNode" (
    "id" TEXT NOT NULL,
    "hostname" TEXT NOT NULL,
    "ipAddress" TEXT NOT NULL,
    "sshGroup" TEXT NOT NULL,
    "hasGpu" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClusterNode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NodeAccess" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "nodeId" TEXT NOT NULL,
    "status" "AccessStatus" NOT NULL DEFAULT 'PENDING',
    "reason" TEXT,
    "approvedBy" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NodeAccess_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_slug_key" ON "User"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "User_namespace_key" ON "User"("namespace");

-- CreateIndex
CREATE UNIQUE INDEX "User_linuxUsername_key" ON "User"("linuxUsername");

-- CreateIndex
CREATE UNIQUE INDEX "ClusterNode_hostname_key" ON "ClusterNode"("hostname");

-- CreateIndex
CREATE UNIQUE INDEX "NodeAccess_userId_nodeId_key" ON "NodeAccess"("userId", "nodeId");

-- AddForeignKey
ALTER TABLE "NodeAccess" ADD CONSTRAINT "NodeAccess_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NodeAccess" ADD CONSTRAINT "NodeAccess_nodeId_fkey" FOREIGN KEY ("nodeId") REFERENCES "ClusterNode"("id") ON DELETE CASCADE ON UPDATE CASCADE;
