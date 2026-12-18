import { useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { extractApiErrorMessage } from "@/services/authService";
import { updateMyProfile } from "@/services/userService";

export function SettingsPage() {
  const { user, refreshUser } = useAuth();

  const [fullName, setFullName] = useState(user?.full_name ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setSaving(true);

    try {
      await updateMyProfile({
        full_name: fullName.trim() || null,
        bio: bio.trim() || null,
        avatar_url: avatarUrl.trim() || null,
      });
      await refreshUser();
      setSaved(true);
    } catch (err) {
      setError(extractApiErrorMessage(err, "Failed to update your profile."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Settings
          </h2>
          <p className="text-sm text-slate-500">
            Manage your public author profile and account details.
          </p>
        </div>

        {user?.username && (
          <Link to={`/authors/${user.username}`}>
            <Button variant="outline" size="sm">
              View Public Profile
            </Button>
          </Link>
        )}
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Author Profile</CardTitle>
          <CardDescription>
            Signed in as @{user?.username} ({user?.email}).
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            {error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="settings-name"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Full Name
              </label>
              <Input
                id="settings-name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setSaved(false);
                }}
                placeholder="Your display name"
                disabled={saving}
              />
            </div>

            <div>
              <label
                htmlFor="settings-avatar"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Avatar URL <span className="text-slate-400">(optional)</span>
              </label>
              <Input
                id="settings-avatar"
                type="url"
                value={avatarUrl}
                onChange={(e) => {
                  setAvatarUrl(e.target.value);
                  setSaved(false);
                }}
                placeholder="https://example.com/avatar.png"
                disabled={saving}
              />
            </div>

            <div>
              <label
                htmlFor="settings-bio"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Bio <span className="text-slate-400">(optional)</span>
              </label>
              <textarea
                id="settings-bio"
                rows={4}
                value={bio}
                onChange={(e) => {
                  setBio(e.target.value);
                  setSaved(false);
                }}
                placeholder="Tell readers about what you write..."
                disabled={saving}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-violet-400 focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/20"
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Profile
              </Button>
              {saved && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" />
                  Profile updated.
                </span>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
