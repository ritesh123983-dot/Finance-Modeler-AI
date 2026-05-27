import { useState } from "react";
import { useListAuditLogs } from "@workspace/api-client-react";
import { PageHeader } from "@/components/ui/page-header";

const ACTION_COLORS: Record<string, string> = {
  created: "text-emerald-400 bg-emerald-400/10",
  updated: "text-blue-400 bg-blue-400/10",
  deleted: "text-red-400 bg-red-400/10",
  viewed: "text-muted-foreground bg-muted",
  exported: "text-purple-400 bg-purple-400/10",
};

export default function Audit() {
  const [entityType, setEntityType] = useState("");
  const { data: logs } = useListAuditLogs({ entityType: entityType || undefined });

  const entityTypes = [...new Set((logs ?? []).map(l => l.entityType))];

  return (
    <div>
      <PageHeader title="Audit Trail" description="Complete action history across all platform entities" />
      <div className="p-6 space-y-4">
        {/* Filters */}
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setEntityType("")}
            className={`text-[10px] px-3 py-1 rounded-sm uppercase tracking-wider ${!entityType ? "bg-primary text-primary-foreground" : "bg-card border border-border text-muted-foreground hover:text-foreground"}`}>
            All
          </button>
          {entityTypes.map(t => (
            <button key={t} onClick={() => setEntityType(t)}
              className={`text-[10px] px-3 py-1 rounded-sm uppercase tracking-wider ${entityType === t ? "bg-primary text-primary-foreground" : "bg-card border border-border text-muted-foreground hover:text-foreground"}`}>
              {t}
            </button>
          ))}
        </div>

        <div className="bg-card border border-border rounded-sm">
          <div className="px-4 py-2 border-b border-border flex justify-between items-center">
            <span className="text-[10px] tracking-widest uppercase text-muted-foreground">Audit Logs</span>
            <span className="text-[10px] text-muted-foreground">{(logs ?? []).length} entries</span>
          </div>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                {["Time", "Action", "Entity", "ID", "Actor", "Details"].map(h => (
                  <th key={h} className="text-left px-4 py-2 text-muted-foreground font-normal tracking-wider text-[10px] uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(logs ?? []).map(log => (
                <tr key={log.id} className="border-b border-border/50 hover:bg-muted/20">
                  <td className="px-4 py-2 font-mono text-muted-foreground whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-2">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-sm uppercase tracking-wider ${ACTION_COLORS[log.action] ?? "text-muted-foreground bg-muted"}`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="px-4 py-2 capitalize text-muted-foreground">{log.entityType}</td>
                  <td className="px-4 py-2 font-mono text-muted-foreground">{log.entityId}</td>
                  <td className="px-4 py-2 text-foreground">{log.actor}</td>
                  <td className="px-4 py-2 text-muted-foreground font-mono text-[10px]">
                    {log.details ? JSON.stringify(log.details).slice(0, 60) : "—"}
                  </td>
                </tr>
              ))}
              {(logs ?? []).length === 0 && (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground/50">No audit logs</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
