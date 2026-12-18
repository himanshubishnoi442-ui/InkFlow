import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { type AnalyticsPoint } from "@/data/mockDashboardData";

interface AnalyticsOverviewProps {
  data: AnalyticsPoint[];
}

export function AnalyticsOverview({ data }: AnalyticsOverviewProps) {
  const maxViews = Math.max(...data.map((d) => d.views), 1);
  const totalWeekViews = data.reduce((sum, item) => sum + item.views, 0);
  const totalWeekReads = data.reduce((sum, item) => sum + item.reads, 0);
  const readRatio = Math.round((totalWeekReads / Math.max(totalWeekViews, 1)) * 100);

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between space-y-0">
        <div>
          <CardTitle>Analytics Overview</CardTitle>
          <CardDescription>
            7-day page views &amp; completed reads
          </CardDescription>
        </div>
        <Badge variant="default">{readRatio}% read ratio</Badge>
      </CardHeader>

      <CardContent>
        <div className="mb-5 flex items-baseline gap-6">
          <div>
            <p className="text-xs text-slate-500">Weekly Views</p>
            <p className="text-xl font-bold text-slate-900">
              {totalWeekViews.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Completed Reads</p>
            <p className="text-xl font-bold text-slate-900">
              {totalWeekReads.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-7 items-end gap-2.5 pt-2">
          {data.map((point) => {
            const viewHeight = Math.max(16, Math.round((point.views / maxViews) * 110));
            const readHeight = Math.max(10, Math.round((point.reads / maxViews) * 110));
            return (
              <div
                key={point.day}
                className="flex flex-col items-center gap-2"
                title={`${point.day}: ${point.views.toLocaleString()} views, ${point.reads.toLocaleString()} reads`}
              >
                <div className="flex h-28 w-full items-end justify-center gap-1">
                  <div
                    className="w-2.5 rounded-t-md bg-violet-200 transition-all duration-200 hover:bg-violet-300"
                    style={{ height: `${viewHeight}px` }}
                  />
                  <div
                    className="w-2.5 rounded-t-md bg-violet-600 transition-all duration-200 hover:bg-violet-700"
                    style={{ height: `${readHeight}px` }}
                  />
                </div>
                <span className="text-[11px] font-medium text-slate-500">
                  {point.day}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex items-center gap-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-violet-200" />
            Views
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-violet-600" />
            Completed Reads
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
