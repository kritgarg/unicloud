"use client";

const MEMORY_MULTIPLIERS = {
  Ki: 1024,
  Mi: 1024 ** 2,
  Gi: 1024 ** 3,
  Ti: 1024 ** 4,
  Pi: 1024 ** 5,
  Ei: 1024 ** 6,
  k: 1e3,
  K: 1e3,
  M: 1e6,
  G: 1e9,
  T: 1e12,
  P: 1e15,
  E: 1e18,
};

function formatMemoryGB(value) {
  if (!value) return "-";
  const match = String(value).trim().match(/^(\d+(?:\.\d+)?)\s*([a-zA-Z]*)$/);
  if (!match) return value;

  const num = Number(match[1]);
  const unit = match[2];
  const multiplier = unit ? MEMORY_MULTIPLIERS[unit] : 1;
  if (!multiplier) return value;

  const gb = (num * multiplier) / 1024 ** 3;
  return `${gb.toFixed(1)} GB`;
}

export default function ClusterOverview({ summary, namespaces }) {
  const nodes = summary?.nodes || [];
  const nsList = namespaces?.namespaces || [];

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="text-xs uppercase tracking-wider text-slate-400">
            Context
          </p>
          <p className="mt-1 text-xl font-semibold text-white">
            {summary?.context || "-"}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="text-xs uppercase tracking-wider text-slate-400">
            Nodes / Pods
          </p>
          <p className="mt-1 text-xl font-semibold text-white">
            {nodes.length} nodes / {summary?.podCount ?? 0} pods
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="text-xs uppercase tracking-wider text-slate-400">
            Namespaces
          </p>
          <p className="mt-1 text-xl font-semibold text-white">
            {nsList.length}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/70">
        <table className="w-full text-left text-sm text-slate-300">
          <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3">Node</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Internal IP</th>
              <th className="px-4 py-3">CPU</th>
              <th className="px-4 py-3">Memory</th>
              <th className="px-4 py-3">GPU</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {nodes.map((node) => (
              <tr key={node.name}>
                <td className="px-4 py-3 font-medium text-white">{node.name}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs ${
                      node.ready
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-amber-500/15 text-amber-300"
                    }`}
                  >
                    {node.ready ? "Ready" : "NotReady"}
                  </span>
                </td>
                <td className="px-4 py-3">{node.internalIp || "-"}</td>
                <td className="px-4 py-3">{node.cpuAllocatable || "-"}</td>
                <td className="px-4 py-3">{formatMemoryGB(node.memoryAllocatable)}</td>
                <td className="px-4 py-3">{node.gpuAllocatable || "0"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
