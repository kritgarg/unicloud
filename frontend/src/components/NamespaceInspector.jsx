"use client";

export default function NamespaceInspector({
  namespaces = [],
  selectedNamespace,
  onSelectNamespace,
  resources,
}) {
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-white">
          Namespace & Workload Inspector
        </h2>
        <select
          value={selectedNamespace}
          onChange={(e) => onSelectNamespace(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
        >
          <option value="">Select a namespace</option>
          {namespaces.map((ns) => (
            <option key={ns.name} value={ns.name}>
              {ns.name}
            </option>
          ))}
        </select>
      </div>

      {!selectedNamespace ? (
        <p className="text-sm text-slate-400">
          Choose a namespace to inspect pods, deployments, jobs, quotas, and PVCs.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <h3 className="font-medium text-white">
              Pods ({resources?.pods?.length ?? 0})
            </h3>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-300">
              {(resources?.pods || []).map((pod) => (
                <li key={pod.name} className="flex justify-between">
                  <span className="truncate">{pod.name}</span>
                  <span className="text-xs text-slate-400">{pod.phase}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <h3 className="font-medium text-white">
              Deployments ({resources?.deployments?.length ?? 0})
            </h3>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-300">
              {(resources?.deployments || []).map((dep) => (
                <li key={dep.name} className="flex justify-between">
                  <span className="truncate">{dep.name}</span>
                  <span className="text-xs text-slate-400">
                    {dep.readyReplicas}/{dep.replicas}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <h3 className="font-medium text-white">
              PVCs ({resources?.pvcs?.length ?? 0})
            </h3>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-300">
              {(resources?.pvcs || []).map((pvc) => (
                <li key={pvc.name} className="flex justify-between">
                  <span className="truncate">{pvc.name}</span>
                  <span className="text-xs text-slate-400">
                    {pvc.requestedStorage || "-"} ({pvc.phase})
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <h3 className="font-medium text-white">
              ResourceQuotas ({resources?.quotas?.length ?? 0})
            </h3>
            <pre className="mt-2 overflow-x-auto text-xs text-slate-300">
              {JSON.stringify(resources?.quotas || [], null, 2)}
            </pre>
          </div>
        </div>
      )}
    </section>
  );
}
