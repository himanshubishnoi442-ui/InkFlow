import { CheckCircle2, FileEdit, Heart, MessageSquare } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { type RealActivityItem } from "@/services/analyticsService";

interface RecentActivityProps {
  activities: RealActivityItem[];
}

const ACTIVITY_ICON_MAP = {
  publish: {
    icon: CheckCircle2,
    classes: "bg-emerald-50 text-emerald-600",
  },
  like: {
    icon: Heart,
    classes: "bg-rose-50 text-rose-600",
  },
  create: {
    icon: FileEdit,
    classes: "bg-slate-100 text-slate-600",
  },
  comment: {
    icon: MessageSquare,
    classes: "bg-violet-50 text-violet-600",
  },
};

export function RecentActivity({ activities }: RecentActivityProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Latest updates across your workspace</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {activities.length === 0 ? (
          <p className="py-4 text-center text-sm text-slate-500">
            No recent activity yet. Create or publish a blog to get started.
          </p>
        ) : (
          activities.map((item) => {
            const config = ACTIVITY_ICON_MAP[item.type];
            const Icon = config.icon;
            return (
              <div key={item.id} className="flex items-start gap-3">
                <div
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${config.classes}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-slate-700">
                    {item.action}{" "}
                    <span className="font-medium text-slate-900">
                      {item.target}
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {new Date(item.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
