import { useState } from "react";
import { useListPromptSuggestions, useListWorkflowTemplates } from "@workspace/api-client-react";
import { PageHeader } from "@/components/ui/page-header";
import { Link } from "wouter";

const ROLE_LABELS: Record<string, string> = {
  analyst: "Analyst",
  investment_banker: "Investment Banker",
  private_equity: "Private Equity",
  equity_researcher: "Equity Researcher",
};

const ROLE_COLORS: Record<string, string> = {
  analyst: "text-blue-400 bg-blue-400/10 border-blue-400/20",
  investment_banker: "text-amber-400 bg-amber-400/10 border-amber-400/20",
  private_equity: "text-purple-400 bg-purple-400/10 border-purple-400/20",
  equity_researcher: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
};

export default function Prompts() {
  const [role, setRole] = useState("");
  const [category, setCategory] = useState("");
  const { data: suggestions } = useListPromptSuggestions({ role: role || undefined, category: category || undefined });
  const { data: workflows } = useListWorkflowTemplates();
  const [tab, setTab] = useState<"prompts" | "workflows">("prompts");
  const [expanded, setExpanded] = useState<number | null>(null);

  const roles = ["", "analyst", "investment_banker", "private_equity", "equity_researcher"];
  const categories = [...new Set((suggestions ?? []).map(s => s.category))];

  return (
    <div>
      <PageHeader
        title="Prompt Library"
        description="Reusable AI prompt workflows for analysts, investment bankers, PE professionals, and equity researchers"
      />
      <div className="p-6 space-y-4">
        {/* Tabs */}
        <div className="flex gap-1 border-b border-border pb-0">
          {["prompts", "workflows"].map(t => (
            <button key={t} onClick={() => setTab(t as typeof tab)}
              className={`text-xs px-4 py-2 capitalize tracking-wider transition-colors border-b-2 -mb-px ${tab === t ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
              {t === "workflows" ? "Workflow Templates" : "Prompt Library"}
            </button>
          ))}
        </div>

        {tab === "prompts" && (
          <>
            {/* Filters */}
            <div className="flex flex-wrap gap-2">
              <div className="flex gap-1">
                {roles.map(r => (
                  <button key={r} onClick={() => setRole(r)}
                    className={`text-[10px] px-3 py-1 rounded-sm uppercase tracking-wider transition-colors ${role === r ? "bg-primary text-primary-foreground" : "bg-card border border-border text-muted-foreground hover:text-foreground"}`}>
                    {r ? ROLE_LABELS[r] : "All Roles"}
                  </button>
                ))}
              </div>
            </div>
            {category && (
              <button onClick={() => setCategory("")} className="text-[10px] px-2 py-0.5 bg-secondary rounded-sm text-muted-foreground">
                Clear: {category} ✕
              </button>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {(suggestions ?? []).map(s => (
                <div key={s.id} className={`bg-card border rounded-sm p-4 transition-all ${ROLE_COLORS[s.role] ?? "border-border"} cursor-pointer hover:shadow-sm`}
                  onClick={() => setExpanded(expanded === s.id ? null : s.id)}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[9px] px-1.5 py-0.5 rounded-sm uppercase tracking-wider border ${ROLE_COLORS[s.role]}`}>
                          {ROLE_LABELS[s.role]}
                        </span>
                        <button onClick={(e) => { e.stopPropagation(); setCategory(s.category); }}
                          className="text-[9px] px-1.5 py-0.5 rounded-sm bg-muted text-muted-foreground hover:text-foreground">
                          {s.category}
                        </button>
                      </div>
                      <div className="text-sm font-semibold">{s.title}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{s.description}</div>
                    </div>
                    <Link href="/ai" onClick={(e) => e.stopPropagation()}>
                      <button className="text-[10px] px-2 py-1 bg-primary/10 text-primary border border-primary/20 rounded-sm hover:bg-primary/20 shrink-0">
                        Use
                      </button>
                    </Link>
                  </div>
                  {expanded === s.id && (
                    <div className="mt-3 pt-3 border-t border-border">
                      <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Prompt Template</div>
                      <div className="text-xs font-mono bg-background/50 border border-border rounded-sm p-3 whitespace-pre-wrap leading-relaxed text-muted-foreground">
                        {s.prompt}
                      </div>
                      <div className="flex gap-1 mt-2 flex-wrap">
                        {(s.tags ?? []).map(t => (
                          <span key={t} className="text-[9px] px-1.5 py-0.5 bg-muted rounded-sm text-muted-foreground uppercase tracking-wider">{t}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {tab === "workflows" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {(workflows ?? []).map(w => (
              <div key={w.id} className="bg-card border border-border rounded-sm p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-[9px] px-1.5 py-0.5 rounded-sm uppercase tracking-wider border ${ROLE_COLORS[w.role]}`}>
                    {ROLE_LABELS[w.role]}
                  </span>
                  <span className="text-[10px] text-muted-foreground">{w.estimatedTime}</span>
                </div>
                <div className="text-sm font-semibold">{w.name}</div>
                <div className="text-xs text-muted-foreground mt-0.5 mb-3">{w.description}</div>
                <div className="space-y-2">
                  {w.steps.map(step => (
                    <div key={step.order} className="flex gap-2.5 items-start">
                      <div className="w-5 h-5 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] flex items-center justify-center font-bold shrink-0 mt-0.5">
                        {step.order}
                      </div>
                      <div>
                        <div className="text-xs font-medium">{step.title}</div>
                        <div className="text-[10px] text-muted-foreground">{step.outputType.replace(/_/g, " ")}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <Link href="/ai">
                  <button className="mt-4 w-full text-xs py-1.5 bg-primary/10 text-primary border border-primary/20 rounded-sm hover:bg-primary/20 transition-colors">
                    Start Workflow in AI Assistant
                  </button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
