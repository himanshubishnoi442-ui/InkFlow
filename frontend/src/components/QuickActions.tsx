import { ArrowRight, BarChart3, FileText, PenSquare, Settings } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const ACTIONS = [
  {
    title: "Write a New Blog",
    description: "Open the editor and start a fresh draft",
    to: "/write",
    icon: PenSquare,
    primary: true,
  },
  {
    title: "Review Drafts",
    description: "Continue editing 12 unpublished posts",
    to: "/blogs",
    icon: FileText,
    primary: false,
  },
  {
    title: "View Analytics",
    description: "Inspect weekly traffic and reader retention",
    to: "/analytics",
    icon: BarChart3,
    primary: false,
  },
  {
    title: "Publication Settings",
    description: "Configure domain, profile, and preferences",
    to: "/settings",
    icon: Settings,
    primary: false,
  },
];

export function QuickActions() {
  const navigate = useNavigate();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
        <CardDescription>Common publishing workflows</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2.5">
        {ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.title}
              type="button"
              onClick={() => navigate(action.to)}
              className="group flex w-full items-center justify-between rounded-xl border border-slate-200/80 bg-white p-3 text-left transition-all hover:border-violet-200 hover:bg-violet-50/40"
            >
              <div className="flex items-center gap-3">
                <div
                  className={
                    action.primary
                      ? "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-600 text-white"
                      : "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 group-hover:bg-violet-100 group-hover:text-violet-700"
                  }
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {action.title}
                  </p>
                  <p className="text-xs text-slate-500">{action.description}</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-violet-600" />
            </button>
          );
        })}
      </CardContent>
    </Card>
  );
}
