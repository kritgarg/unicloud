"use client";

import { useState } from "react";
import { checkLinuxUsername, onboardUser } from "@/app/services/userApi";
import {
  createAccessRequest,
  decideAccessRequest,
} from "@/app/services/accessApi";

export default function OnboardingAccessPanel({
  users = [],
  nodes = [],
  requests = [],
  onRefresh,
}) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [linuxUsername, setLinuxUsername] = useState("");
  const [usernameStatus, setUsernameStatus] = useState(null);
  const [onboardingResult, setOnboardingResult] = useState(null);

  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedNodeId, setSelectedNodeId] = useState("");
  const [reason, setReason] = useState("");

  async function handleCheckUsername(value) {
    setLinuxUsername(value);
    if (!value.trim()) {
      setUsernameStatus(null);
      return;
    }
    try {
      const res = await checkLinuxUsername(value.trim());
      setUsernameStatus(res);
    } catch (err) {
      setUsernameStatus({ available: false, reason: err.message });
    }
  }

  async function handleOnboardSubmit(e) {
    e.preventDefault();
    const res = await onboardUser({
      email,
      name,
      linuxUsername: linuxUsername || undefined,
    });
    setOnboardingResult(res);
    setEmail("");
    setName("");
    setLinuxUsername("");
    setUsernameStatus(null);
    await onRefresh();
  }

  async function handleRequestSubmit(e) {
    e.preventDefault();
    if (!selectedUserId || !selectedNodeId) return;
    await createAccessRequest({
      userId: selectedUserId,
      nodeId: selectedNodeId,
      reason,
    });
    setReason("");
    await onRefresh();
  }

  async function handleDecision(requestId, decision) {
    await decideAccessRequest(requestId, {
      decision,
      approvedBy: "admin",
    });
    await onRefresh();
  }

  return (
    <section className="space-y-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleOnboardSubmit}
          className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-5"
        >
          <h2 className="text-lg font-semibold text-white">
            Student Onboarding (Live Linux Username)
          </h2>

          <div>
            <label className="block text-xs text-slate-400">College Email</label>
            <input
              type="email"
              required
              placeholder="student@adypu.edu.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400">Full Name</label>
            <input
              type="text"
              placeholder="Student Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400">
              Preferred Linux Username (Editable)
            </label>
            <input
              type="text"
              placeholder="e.g. aarav_k"
              value={linuxUsername}
              onChange={(e) => handleCheckUsername(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
            {usernameStatus && (
              <p
                className={`mt-1 text-xs ${
                  usernameStatus.available ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {usernameStatus.available
                  ? `Available: ${usernameStatus.username}`
                  : usernameStatus.reason}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
          >
            Create Student Record & Temp Gateway Creds
          </button>

          {onboardingResult?.initialGatewayCredentials && (
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/30 p-3 text-xs text-emerald-200">
              <p className="font-semibold">
                Gateway: {onboardingResult.initialGatewayCredentials.gatewayHost}
              </p>
              <p>
                Linux User:{" "}
                {onboardingResult.initialGatewayCredentials.linuxUsername}
              </p>
              <p>
                Initial Temp Password:{" "}
                <code>
                  {onboardingResult.initialGatewayCredentials.temporaryPassword}
                </code>{" "}
                (change on first login)
              </p>
            </div>
          )}
        </form>

        <form
          onSubmit={handleRequestSubmit}
          className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-5"
        >
          <h2 className="text-lg font-semibold text-white">
            Request Node Access (Via nst-n1)
          </h2>

          <div>
            <label className="block text-xs text-slate-400">Student</label>
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            >
              <option value="">Select onboarded user</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.email} ({u.linuxUsername})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400">Target Node</label>
            <select
              value={selectedNodeId}
              onChange={(e) => setSelectedNodeId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            >
              <option value="">Select node</option>
              {nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.hostname} ({n.ipAddress}) {n.hasGpu ? "[GPU]" : ""}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400">Reason</label>
            <input
              type="text"
              placeholder="e.g. Training model on GPU node"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>

          <button
            type="submit"
            className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
          >
            Submit Access Request
          </button>
        </form>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <h2 className="text-lg font-semibold text-white">
          Admin Access Requests & Group Approval Queue
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
              <tr>
                <th className="py-2 pr-4">User</th>
                <th className="py-2 pr-4">Node / Group</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 pr-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {requests.map((req) => (
                <tr key={req.id}>
                  <td className="py-2.5 pr-4">
                    {req.user?.linuxUsername} ({req.user?.email})
                  </td>
                  <td className="py-2.5 pr-4">
                    {req.node?.hostname} / {req.node?.sshGroup}
                  </td>
                  <td className="py-2.5 pr-4">{req.status}</td>
                  <td className="space-x-2 py-2.5 pr-4">
                    <button
                      type="button"
                      onClick={() => handleDecision(req.id, "APPROVED")}
                      className="rounded bg-emerald-600/20 px-2.5 py-1 text-xs text-emerald-300 hover:bg-emerald-600/30"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDecision(req.id, "REJECTED")}
                      className="rounded bg-rose-600/20 px-2.5 py-1 text-xs text-rose-300 hover:bg-rose-600/30"
                    >
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDecision(req.id, "REVOKED")}
                      className="rounded bg-amber-600/20 px-2.5 py-1 text-xs text-amber-300 hover:bg-amber-600/30"
                    >
                      Revoke
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
