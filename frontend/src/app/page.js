"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getClusterSummary,
  getNamespaces,
  getNamespaceResources,
} from "@/app/services/clusterApi";
import { fetchUsers } from "@/app/services/userApi";
import { fetchAccessRequests, fetchNodes } from "@/app/services/accessApi";
import ClusterOverview from "@/components/ClusterOverview";
import NamespaceInspector from "@/components/NamespaceInspector";
import OnboardingAccessPanel from "@/components/OnboardingAccessPanel";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState("overview");
  const [summary, setSummary] = useState(null);
  const [namespaces, setNamespaces] = useState(null);
  const [selectedNamespace, setSelectedNamespace] = useState("");
  const [resources, setResources] = useState(null);
  const [users, setUsers] = useState([]);
  const [nodes, setNodes] = useState([]);
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");

  const applyDashboardData = useCallback(
    ({ sumData, nsData, usersData, nodesData, reqData }) => {
      setError("");
      setSummary(sumData);
      setNamespaces(nsData);
      setUsers(usersData.users || []);
      setNodes(nodesData.nodes || []);
      setRequests(reqData.requests || []);
    },
    []
  );

  const fetchInitialData = useCallback(async () => {
    const [sumData, nsData, usersData, nodesData, reqData] = await Promise.all([
      getClusterSummary(),
      getNamespaces(),
      fetchUsers(),
      fetchNodes(),
      fetchAccessRequests(),
    ]);
    return { sumData, nsData, usersData, nodesData, reqData };
  }, []);

  const loadAll = useCallback(async () => {
    try {
      applyDashboardData(await fetchInitialData());
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Failed to load");
    }
  }, [applyDashboardData, fetchInitialData]);

  useEffect(() => {
    let active = true;
    fetchInitialData()
      .then((data) => {
        if (active) applyDashboardData(data);
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.error || err.message || "Failed to load");
        }
      });
    return () => {
      active = false;
    };
  }, [applyDashboardData, fetchInitialData]);

  async function handleSelectNamespace(nsName) {
    setSelectedNamespace(nsName);
    if (!nsName) {
      setResources(null);
      return;
    }
    try {
      const data = await getNamespaceResources(nsName);
      setResources(data);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-8 text-slate-100">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-white">UniCloud Portal</h1>
            <p className="text-sm text-slate-400">
              Cluster overview, namespaces, onboarding & node access control
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("overview")}
              className={`rounded-lg px-3.5 py-2 text-sm ${
                activeTab === "overview"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-900 text-slate-300"
              }`}
            >
              Cluster Overview
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("namespaces")}
              className={`rounded-lg px-3.5 py-2 text-sm ${
                activeTab === "namespaces"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-900 text-slate-300"
              }`}
            >
              Namespaces & Workloads
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("access")}
              className={`rounded-lg px-3.5 py-2 text-sm ${
                activeTab === "access"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-900 text-slate-300"
              }`}
            >
              Onboarding & Access
            </button>
          </div>
        </header>

        {error && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        {activeTab === "overview" && (
          <ClusterOverview summary={summary} namespaces={namespaces} />
        )}

        {activeTab === "namespaces" && (
          <NamespaceInspector
            namespaces={namespaces?.namespaces || []}
            selectedNamespace={selectedNamespace}
            onSelectNamespace={handleSelectNamespace}
            resources={resources}
          />
        )}

        {activeTab === "access" && (
          <OnboardingAccessPanel
            users={users}
            nodes={nodes}
            requests={requests}
            onRefresh={loadAll}
          />
        )}
      </div>
    </main>
  );
}
