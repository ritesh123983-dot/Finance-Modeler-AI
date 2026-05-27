import { useState } from "react";
import { useListModels, useCreateModel, useDeleteModel, useListTemplates, useGetModelsSummary } from "@workspace/api-client-react";
import { PageHeader } from "@/components/ui/page-header";
import { Link } from "wouter";

const TYPE_COLORS: Record<string, string> = {
  dcf: "text-blue-400 bg-blue-400/10",
  lbo: "text-purple-400 bg-purple-400/10",
  ma: "text-amber-400 bg-amber-400/10",
  comps: "text-emerald-400 bg-emerald-400/10",
  precedents: "text-red-400 bg-red-400/10",
  custom: "text-muted-foreground bg-muted",
};

export default function Models() {
  const { data: models, isLoading } = useListModels();
  const { data: summary } = useGetModelsSummary();
  const { data: templates } = useListTemplates();
  const createModel = useCreateModel();
  const deleteModel = useDeleteModel();

  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ name: "", type: "dcf", description: "" });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await createModel.mutateAsync({ data: { name: form.name, type: form.type as "dcf" | "lbo" | "ma" | "comps" | "precedents" | "custom", description: form.description } });
    setShowNew(false);
    setForm({ name: "", type: "dcf", description: "" });
  };

  return (
    <div>
      <PageHeader
        title="Financial Models"
        description="DCF, LBO, M&A, Comps, Precedent Transactions"
        actions={
          <button onClick={() => setShowNew(true)} className="text-xs px-3 py-1.5 bg-primary text-primary-foreground rounded-sm hover:bg-primary/90">
            + New Model
          </button>
        }
      />
      <div className="p-6 space-y-4">
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
          <div className="bg-card border border-border rounded-sm p-3 text-center">
            <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Total</div>
            <div className="text-2xl font-bold font-mono">{summary?.total ?? 0}</div>
          </div>
          {["dcf", "lbo", "ma", "comps", "precedents"].map(t => (
            <div key={t} className="bg-card border border-border rounded-sm p-3 text-center">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{t.toUpperCase()}</div>
              <div className="text-2xl font-bold font-mono">{(summary?.byType as Record<string, number>)?.[t] ?? 0}</div>
            </div>
          ))}
        </div>

        {showNew && (
          <div className="bg-card border border-primary/30 rounded-sm p-4">
            <div className="text-xs font-bold tracking-wider uppercase mb-3">New Financial Model</div>
            <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input required placeholder="Model Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
              <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary">
                {["dcf", "lbo", "ma", "comps", "precedents", "custom"].map(t => (
                  <option key={t} value={t}>{t.toUpperCase()}</option>
                ))}
              </select>
              <input placeholder="Description (optional)" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
              <div className="md:col-span-3 flex gap-2">
                <button type="submit" disabled={createModel.isPending} className="text-xs px-4 py-2 bg-primary text-primary-foreground rounded-sm hover:bg-primary/90">
                  Create Model
                </button>
                <button type="button" onClick={() => setShowNew(false)} className="text-xs px-4 py-2 bg-secondary text-secondary-foreground rounded-sm hover:bg-secondary/80">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {templates && templates.length > 0 && (
          <div className="bg-card border border-border rounded-sm">
            <div className="px-4 py-2 border-b border-border text-[10px] tracking-widest uppercase text-muted-foreground">
              Templates
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 p-3">
              {templates.map(t => (
                <div key={t.id} className="border border-border rounded-sm p-3 hover:border-primary/50 cursor-pointer transition-colors"
                  onClick={() => {
                    setForm({ name: t.name, type: t.type, description: t.description });
                    setShowNew(true);
                  }}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-sm uppercase tracking-wider ${TYPE_COLORS[t.type] ?? "text-muted-foreground bg-muted"}`}>{t.type}</span>
                    <span className="text-[10px] text-muted-foreground">{t.category}</span>
                  </div>
                  <div className="text-xs font-medium">{t.name}</div>
                  <div className="text-[10px] text-muted-foreground mt-1 leading-relaxed">{t.description}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-card border border-border rounded-sm">
          <div className="px-4 py-2 border-b border-border text-[10px] tracking-widest uppercase text-muted-foreground">
            Your Models
          </div>
          {isLoading ? (
            <div className="text-xs text-muted-foreground text-center py-8">Loading...</div>
          ) : (models ?? []).length === 0 ? (
            <div className="text-xs text-muted-foreground/50 text-center py-12">
              No models yet. Create one above or start from a template.
            </div>
          ) : (
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-4 py-2 text-muted-foreground font-normal tracking-wider">NAME</th>
                  <th className="text-left px-4 py-2 text-muted-foreground font-normal tracking-wider">TYPE</th>
                  <th className="text-left px-4 py-2 text-muted-foreground font-normal tracking-wider">DESCRIPTION</th>
                  <th className="text-right px-4 py-2 text-muted-foreground font-normal tracking-wider">CREATED</th>
                  <th className="text-right px-4 py-2 text-muted-foreground font-normal tracking-wider">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {(models ?? []).map(m => (
                  <tr key={m.id} className="border-b border-border/50 hover:bg-muted/20">
                    <td className="px-4 py-2 font-medium">{m.name}</td>
                    <td className="px-4 py-2">
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-sm uppercase tracking-wider ${TYPE_COLORS[m.type] ?? "text-muted-foreground bg-muted"}`}>{m.type}</span>
                    </td>
                    <td className="px-4 py-2 text-muted-foreground">{m.description ?? "—"}</td>
                    <td className="px-4 py-2 text-right font-mono text-muted-foreground">
                      {new Date(m.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-2 text-right">
                      <Link href={`/scenarios?modelId=${m.id}`}>
                        <button className="text-[10px] px-2 py-1 bg-secondary rounded-sm hover:bg-secondary/80 mr-1">Scenarios</button>
                      </Link>
                      <button onClick={() => deleteModel.mutate({ id: m.id })}
                        className="text-[10px] px-2 py-1 bg-red-500/10 text-red-400 rounded-sm hover:bg-red-500/20">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
