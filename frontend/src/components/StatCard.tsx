import { type LucideIcon, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  change: string;
  trend: "up" | "down" | "neutral";
  helperText: string;
  icon: LucideIcon;
}

export function StatCard({
  label,
  value,
  change,
  trend,
  helperText,
  icon: Icon,
}: StatCardProps) {
  return (
    <Card className="transition-all duration-150 hover:border-slate-300/90 hover:shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">{label}</p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
              {value}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <Icon className="h-5 w-5" />
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium",
              trend === "up" && "bg-emerald-50 text-emerald-700",
              trend === "down" && "bg-rose-50 text-rose-700",
              trend === "neutral" && "bg-slate-100 text-slate-600"
            )}
          >
            {trend === "up" && <TrendingUp className="h-3 w-3" />}
            {change}
          </span>
          <span className="text-slate-400">{helperText}</span>
        </div>
      </CardContent>
    </Card>
  );
}
