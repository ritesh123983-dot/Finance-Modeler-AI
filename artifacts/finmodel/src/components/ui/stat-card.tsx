import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  trend?: "up" | "down" | "flat";
  className?: string;
}

export function StatCard({ label, value, sub, trend, className }: StatCardProps) {
  return (
    <div className={cn("bg-card border border-border rounded-sm p-3", className)}>
      <div className="text-[10px] text-muted-foreground tracking-widest uppercase mb-1">{label}</div>
      <div className="text-2xl font-bold font-mono text-foreground tabular-nums">{value}</div>
      {sub && (
        <div className={cn(
          "text-xs mt-0.5 font-mono",
          trend === "up" ? "text-emerald-400" : trend === "down" ? "text-red-400" : "text-muted-foreground"
        )}>
          {trend === "up" ? "+" : trend === "down" ? "" : ""}{sub}
        </div>
      )}
    </div>
  );
}
