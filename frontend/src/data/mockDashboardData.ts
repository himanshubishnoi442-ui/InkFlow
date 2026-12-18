/**
 * Mock dashboard data for the initial InkFlow UI.
 * Kept strictly separate from backend API services (`src/services/*`)
 * so Phase 2 API endpoints can replace each dataset cleanly.
 */

export type BlogStatus = "published" | "draft" | "scheduled";

export interface BlogPostSummary {
  id: string;
  title: string;
  category: string;
  status: BlogStatus;
  views: number;
  readTime: string;
  updatedAt: string;
}

export interface DashboardStat {
  id: string;
  label: string;
  value: string;
  change: string;
  trend: "up" | "down" | "neutral";
  helperText: string;
}

export interface ActivityItem {
  id: string;
  action: string;
  target: string;
  timestamp: string;
  type: "publish" | "draft" | "milestone" | "comment";
}

export interface AnalyticsPoint {
  day: string;
  views: number;
  reads: number;
}

export const MOCK_USER = {
  name: "Aarav Mehta",
  role: "Lead Editor",
  email: "aarav@inkflow.io",
  initials: "AM",
};

export const MOCK_STATS: DashboardStat[] = [
  {
    id: "total-posts",
    label: "Total Posts",
    value: "48",
    change: "+12%",
    trend: "up",
    helperText: "vs. last 30 days",
  },
  {
    id: "published-posts",
    label: "Published Posts",
    value: "36",
    change: "+4",
    trend: "up",
    helperText: "this month",
  },
  {
    id: "drafts",
    label: "Drafts",
    value: "12",
    change: "3 ready",
    trend: "neutral",
    helperText: "pending review",
  },
  {
    id: "total-views",
    label: "Total Views",
    value: "128.4K",
    change: "+18.6%",
    trend: "up",
    helperText: "vs. last 30 days",
  },
];

export const MOCK_RECENT_BLOGS: BlogPostSummary[] = [
  {
    id: "post-101",
    title: "Designing Resilient APIs with FastAPI and SQLAlchemy 2.0",
    category: "Engineering",
    status: "published",
    views: 14820,
    readTime: "7 min read",
    updatedAt: "2 hours ago",
  },
  {
    id: "post-102",
    title: "Why Minimalist Typography Improves Long-Form Reader Retention",
    category: "Design",
    status: "published",
    views: 9340,
    readTime: "5 min read",
    updatedAt: "Yesterday",
  },
  {
    id: "post-103",
    title: "Migrating from Monolithic CMS to Headless React Architecture",
    category: "Architecture",
    status: "draft",
    views: 0,
    readTime: "9 min read",
    updatedAt: "2 days ago",
  },
  {
    id: "post-104",
    title: "MySQL 8 Indexing Patterns for High-Traffic Content Platforms",
    category: "Database",
    status: "scheduled",
    views: 0,
    readTime: "6 min read",
    updatedAt: "Dec 9, 2026",
  },
  {
    id: "post-105",
    title: "Building Accessible SaaS Dashboards with Tailwind and Shadcn/UI",
    category: "Frontend",
    status: "published",
    views: 11290,
    readTime: "8 min read",
    updatedAt: "Dec 4, 2026",
  },
];

export const MOCK_RECENT_ACTIVITY: ActivityItem[] = [
  {
    id: "act-1",
    action: "Published article",
    target: "Designing Resilient APIs with FastAPI",
    timestamp: "2 hours ago",
    type: "publish",
  },
  {
    id: "act-2",
    action: "Reached 10K views on",
    target: "Building Accessible SaaS Dashboards",
    timestamp: "6 hours ago",
    type: "milestone",
  },
  {
    id: "act-3",
    action: "Saved draft",
    target: "Migrating from Monolithic CMS",
    timestamp: "Yesterday",
    type: "draft",
  },
  {
    id: "act-4",
    action: "New reader feedback on",
    target: "Why Minimalist Typography Improves Retention",
    timestamp: "2 days ago",
    type: "comment",
  },
];

export const MOCK_ANALYTICS_WEEK: AnalyticsPoint[] = [
  { day: "Mon", views: 3200, reads: 2150 },
  { day: "Tue", views: 4100, reads: 2890 },
  { day: "Wed", views: 3850, reads: 2640 },
  { day: "Thu", views: 5400, reads: 3920 },
  { day: "Fri", views: 4950, reads: 3480 },
  { day: "Sat", views: 3600, reads: 2510 },
  { day: "Sun", views: 4450, reads: 3180 },
];
