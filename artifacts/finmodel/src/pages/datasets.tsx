import { useState } from "react";
import { useListDatasets, useCreateDataset, useDeleteDataset, useGetDataset } from "@workspace/api-client-react";
import { PageHeader } from "@/components/ui/page-header";

function DatasetEditor({ id }: { id: number }) {
  const { data: dataset } = useGetDataset(id);
  if (!dataset) return null;
  const rows = dataset.rows as Record<string, unknown>[];
  const cols = dataset.columns as string[];
  return (
    <div className="overflow-auto max-h-[500px]">
      <table className="w-full text-xs border-collapse">
        <thead className="sticky top-0">
          <tr className="bg-card border-b border-border">
            <th className="px-2 py-1.5 text-[10px] font-normal text-muted-foreground text-right w-8">#</th>
            {cols.map(col => (
              <th key={col} className="px-3 py-1.5 text-[10px] font-normal text-muted-foreground text-left border-l border-border whitespace-nowrap">{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className={`border-b border-border/30 ${i % 2 === 0 ? "bg-card" : "bg-muted/10"} hover:bg-primary/5`}>
              <td className="px-2 py-1 text-[10px] text-muted-foreground/50 text-right font-mono">{i + 1}</td>
              {cols.map(col => (
                <td key={col} className="px-3 py-1 border-l border-border/30 font-mono whitespace-nowrap">
                  {String(row[col] ?? "")}
                </td>
              ))}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr><td colSpan={cols.length + 1} className="text-center py-8 text-muted-foreground/50">No data</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default function Datasets() {
  const { data: datasets } = useListDatasets();
  const createDataset = useCreateDataset();
  const deleteDataset = useDeleteDataset();
  const [selected, setSelected] = useState<number | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", rawData: "" });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = form.rawData.trim().split("\n");
    const headers = (lines[0] ?? "").split(",").map(h => h.trim());
    const rows = lines.slice(1).map(line => {
      const values = line.split(",");
      return headers.reduce((obj, h, i) => ({ ...obj, [h]: values[i]?.trim() ?? "" }), {} as Record<string, string>);
    });
    createDataset.mutate({
      data: {
        name: form.name,
        description: form.description,
        columns: headers,
        rows,
        source: "manual",
      }
    }, { onSuccess: (d) => { setShowNew(false); setSelected(d.id); } });
  };

  return (
    <div>
      <PageHeader
        title="Data Editor"
        description="Import and manage datasets for financial modeling"
        actions={
          <button onClick={() => setShowNew(true)} className="text-xs px-3 py-1.5 bg-primary text-primary-foreground rounded-sm hover:bg-primary/90">
            + New Dataset
          </button>
        }
      />
      <div className="p-6 space-y-4">
        {showNew && (
          <form onSubmit={handleCreate} className="bg-card border border-primary/30 rounded-sm p-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input required placeholder="Dataset Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
              <input placeholder="Description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
            </div>
            <div>
              <label className="text-[10px] text-muted-foreground uppercase tracking-wider">CSV Data (first row = headers)</label>
              <textarea
                placeholder={`Year,Revenue,EBITDA,Net Income\n2020,100,25,15\n2021,120,30,18`}
                value={form.rawData}
                onChange={e => setForm(f => ({ ...f, rawData: e.target.value }))}
                className="mt-1 w-full bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary h-24 resize-none font-mono"
              />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="text-xs px-4 py-2 bg-primary text-primary-foreground rounded-sm">Import</button>
              <button type="button" onClick={() => setShowNew(false)} className="text-xs px-4 py-2 bg-secondary rounded-sm">Cancel</button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-1 bg-card border border-border rounded-sm">
            <div className="px-4 py-2 border-b border-border text-[10px] tracking-widest uppercase text-muted-foreground">Datasets</div>
            <div className="divide-y divide-border">
              {(datasets ?? []).map(d => (
                <div key={d.id} onClick={() => setSelected(d.id)}
                  className={`p-3 cursor-pointer transition-colors ${selected === d.id ? "bg-primary/5 border-l-2 border-primary" : "hover:bg-muted/20 border-l-2 border-transparent"}`}>
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-medium">{d.name}</div>
                    <button onClick={(e) => { e.stopPropagation(); deleteDataset.mutate({ id: d.id }); }}
                      className="text-[10px] text-red-400/30 hover:text-red-400">✕</button>
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">{(d.columns as string[]).length} cols · {(d.rows as unknown[]).length} rows</div>
                  <div className="text-[10px] text-muted-foreground/50 capitalize mt-0.5">{d.source}</div>
                </div>
              ))}
              {(datasets ?? []).length === 0 && <div className="text-xs text-muted-foreground/50 text-center py-6">No datasets</div>}
            </div>
          </div>
          <div className="lg:col-span-3 bg-card border border-border rounded-sm">
            <div className="px-4 py-2 border-b border-border text-[10px] tracking-widest uppercase text-muted-foreground">
              {selected ? `Dataset #${selected}` : "Select a dataset"}
            </div>
            {selected ? <DatasetEditor id={selected} /> : (
              <div className="flex items-center justify-center h-48 text-xs text-muted-foreground/50">Select a dataset to view its data</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
