import { useEffect, useState } from "react";
import { Database, RefreshCw, Server } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  fetchApiHealth,
  fetchDatabaseHealth,
  type ApiHealthResponse,
  type DatabaseHealthResponse,
} from "@/services/healthService";

export function SystemStatusBanner() {
  const [apiHealth, setApiHealth] = useState<ApiHealthResponse | null>(null);
  const [dbHealth, setDbHealth] = useState<DatabaseHealthResponse | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const checkHealth = async () => {
    setLoading(true);
    setApiError(null);

    try {
      const api = await fetchApiHealth();
      setApiHealth(api);
    } catch {
      setApiHealth(null);
      setApiError("Backend API unreachable");
    }

    try {
      const db = await fetchDatabaseHealth();
      setDbHealth(db);
    } catch (err: unknown) {
      const responseData =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof (err as { response?: { data?: DatabaseHealthResponse } }).response
          ?.data === "object"
          ? (err as { response: { data: DatabaseHealthResponse } }).response.data
          : null;

      if (responseData) {
        setDbHealth(responseData);
      } else {
        setDbHealth({
          status: "error",
          database: "inkflow_db",
          connected: false,
          detail: "Unable to verify MySQL status",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void checkHealth();
  }, []);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <div className="flex flex-wrap items-center gap-4 text-xs">
        <div className="flex items-center gap-2">
          <Server className="h-4 w-4 text-slate-400" />
          <span className="font-medium text-slate-700">FastAPI Backend:</span>
          {loading ? (
            <Badge variant="secondary">Checking...</Badge>
          ) : apiHealth?.status === "ok" ? (
            <Badge variant="success">Connected ({apiHealth.environment})</Badge>
          ) : (
            <Badge variant="destructive">{apiError || "Offline"}</Badge>
          )}
        </div>

        <div className="hidden h-4 w-px bg-slate-200 sm:block" />

        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-slate-400" />
          <span className="font-medium text-slate-700">MySQL 8:</span>
          {loading ? (
            <Badge variant="secondary">Checking...</Badge>
          ) : dbHealth?.connected ? (
            <Badge variant="success">{dbHealth.database} ready</Badge>
          ) : (
            <Badge
              variant="warning"
              title={dbHealth?.detail || "Database disconnected"}
            >
              Not connected
            </Badge>
          )}
        </div>
      </div>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => void checkHealth()}
        disabled={loading}
        className="h-7 px-2.5 text-xs"
      >
        <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
        Refresh
      </Button>
    </div>
  );
}
