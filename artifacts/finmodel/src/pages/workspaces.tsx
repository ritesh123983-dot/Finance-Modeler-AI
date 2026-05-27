import { useState } from "react";
import { useListWorkspaces, useCreateWorkspace, useListWorkspaceMembers, useAddWorkspaceMember } from "@workspace/api-client-react";
import { PageHeader } from "@/components/ui/page-header";

const ROLE_COLORS: Record<string, string> = {
  owner: "text-amber-400 bg-amber-400/10",
  admin: "text-blue-400 bg-blue-400/10",
  analyst: "text-emerald-400 bg-emerald-400/10",
  viewer: "text-muted-foreground bg-muted",
};

function WorkspaceMembers({ id }: { id: number }) {
  const { data: members } = useListWorkspaceMembers(id);
  const addMember = useAddWorkspaceMember();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", role: "analyst" });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addMember.mutate({
      id,
      data: {
        name: form.name,
        email: form.email,
        role: form.role as "owner" | "admin" | "analyst" | "viewer",
      }
    });
    setShowAdd(false);
    setForm({ name: "", email: "", role: "analyst" });
  };

  return (
    <div className="mt-4 border-t border-border pt-4">
      <div className="flex justify-between items-center mb-3">
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Members ({(members ?? []).length})</span>
        <button onClick={() => setShowAdd(!showAdd)} className="text-[10px] px-2 py-1 bg-secondary rounded-sm hover:bg-secondary/80">+ Invite</button>
      </div>
      {showAdd && (
        <form onSubmit={handleAdd} className="flex gap-2 mb-3">
          <input required placeholder="Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            className="flex-1 bg-background border border-border rounded-sm px-2 py-1.5 text-xs outline-none focus:border-primary" />
          <input required type="email" placeholder="Email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            className="flex-1 bg-background border border-border rounded-sm px-2 py-1.5 text-xs outline-none focus:border-primary" />
          <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
            className="bg-background border border-border rounded-sm px-2 py-1.5 text-xs outline-none focus:border-primary">
            {["owner", "admin", "analyst", "viewer"].map(r => <option key={r}>{r}</option>)}
          </select>
          <button type="submit" className="text-xs px-3 py-1.5 bg-primary text-primary-foreground rounded-sm">Add</button>
        </form>
      )}
      <div className="space-y-1">
        {(members ?? []).map(m => (
          <div key={m.id} className="flex items-center justify-between py-1.5 px-2 rounded-sm hover:bg-muted/20">
            <div>
              <span className="text-xs font-medium">{m.name}</span>
              <span className="text-[10px] text-muted-foreground ml-2">{m.email}</span>
            </div>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-sm uppercase tracking-wider ${ROLE_COLORS[m.role] ?? "text-muted-foreground bg-muted"}`}>{m.role}</span>
          </div>
        ))}
        {(members ?? []).length === 0 && <div className="text-xs text-muted-foreground/50 text-center py-4">No members yet</div>}
      </div>
    </div>
  );
}

export default function Workspaces() {
  const { data: workspaces } = useListWorkspaces();
  const createWorkspace = useCreateWorkspace();
  const [selected, setSelected] = useState<number | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ name: "", description: "" });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createWorkspace.mutate({ data: form }, { onSuccess: (w) => { setShowNew(false); setSelected(w.id); } });
    setForm({ name: "", description: "" });
  };

  return (
    <div>
      <PageHeader
        title="Team Workspaces"
        description="Collaborative environments with role-based access control"
        actions={
          <button onClick={() => setShowNew(true)} className="text-xs px-3 py-1.5 bg-primary text-primary-foreground rounded-sm hover:bg-primary/90">
            + New Workspace
          </button>
        }
      />
      <div className="p-6 space-y-4">
        {showNew && (
          <form onSubmit={handleCreate} className="bg-card border border-primary/30 rounded-sm p-4 flex gap-3">
            <input required placeholder="Workspace Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="flex-1 bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
            <input placeholder="Description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              className="flex-1 bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
            <button type="submit" className="text-xs px-4 py-2 bg-primary text-primary-foreground rounded-sm">Create</button>
            <button type="button" onClick={() => setShowNew(false)} className="text-xs px-4 py-2 bg-secondary rounded-sm">Cancel</button>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(workspaces ?? []).map(ws => (
            <div key={ws.id} className={`bg-card border rounded-sm p-4 cursor-pointer transition-colors ${selected === ws.id ? "border-primary" : "border-border hover:border-primary/50"}`}
              onClick={() => setSelected(selected === ws.id ? null : ws.id)}>
              <div className="text-sm font-semibold">{ws.name}</div>
              {ws.description && <div className="text-xs text-muted-foreground mt-0.5">{ws.description}</div>}
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Members</div>
                  <div className="text-lg font-bold font-mono mt-0.5">{ws.memberCount}</div>
                </div>
                <div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Created</div>
                  <div className="text-xs font-mono mt-1 text-muted-foreground">{new Date(ws.createdAt).toLocaleDateString()}</div>
                </div>
              </div>
              {selected === ws.id && <WorkspaceMembers id={ws.id} />}
            </div>
          ))}
          {(workspaces ?? []).length === 0 && (
            <div className="col-span-3 text-xs text-muted-foreground/50 text-center py-12">No workspaces yet. Create one for your team.</div>
          )}
        </div>
      </div>
    </div>
  );
}
