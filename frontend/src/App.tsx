import { lazy, Suspense } from "react";
import { Loader2 } from "lucide-react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AuthProvider } from "@/context/AuthContext";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { PublicLayout } from "@/layouts/PublicLayout";

const LoginPage = lazy(() =>
  import("@/pages/LoginPage").then((m) => ({ default: m.LoginPage }))
);
const SignupPage = lazy(() =>
  import("@/pages/SignupPage").then((m) => ({ default: m.SignupPage }))
);
const ExplorePage = lazy(() =>
  import("@/pages/ExplorePage").then((m) => ({ default: m.ExplorePage }))
);
const PublicBlogDetailPage = lazy(() =>
  import("@/pages/PublicBlogDetailPage").then((m) => ({
    default: m.PublicBlogDetailPage,
  }))
);
const AuthorProfilePage = lazy(() =>
  import("@/pages/AuthorProfilePage").then((m) => ({
    default: m.AuthorProfilePage,
  }))
);
const OverviewPage = lazy(() =>
  import("@/pages/OverviewPage").then((m) => ({ default: m.OverviewPage }))
);
const MyBlogsPage = lazy(() =>
  import("@/pages/MyBlogsPage").then((m) => ({ default: m.MyBlogsPage }))
);
const BlogDetailPage = lazy(() =>
  import("@/pages/BlogDetailPage").then((m) => ({ default: m.BlogDetailPage }))
);
const EditBlogPage = lazy(() =>
  import("@/pages/EditBlogPage").then((m) => ({ default: m.EditBlogPage }))
);
const WriteBlogPage = lazy(() =>
  import("@/pages/WriteBlogPage").then((m) => ({ default: m.WriteBlogPage }))
);
const AnalyticsPage = lazy(() =>
  import("@/pages/AnalyticsPage").then((m) => ({ default: m.AnalyticsPage }))
);
const SettingsPage = lazy(() =>
  import("@/pages/SettingsPage").then((m) => ({ default: m.SettingsPage }))
);

function RouteFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center gap-2.5 text-sm text-slate-500">
      <Loader2 className="h-5 w-5 animate-spin text-violet-600" />
      <span>Loading...</span>
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            <Route element={<PublicLayout />}>
              <Route path="/explore" element={<ExplorePage />} />
              <Route path="/explore/:slug" element={<PublicBlogDetailPage />} />
              <Route
                path="/authors/:username"
                element={<AuthorProfilePage />}
              />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route path="/" element={<OverviewPage />} />
                <Route path="/blogs" element={<MyBlogsPage />} />
                <Route path="/blogs/:blogId" element={<BlogDetailPage />} />
                <Route path="/blogs/:blogId/edit" element={<EditBlogPage />} />
                <Route path="/write" element={<WriteBlogPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/explore" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
