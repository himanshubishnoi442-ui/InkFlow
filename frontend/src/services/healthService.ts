import { apiClient } from "@/services/apiClient";

export interface ApiHealthResponse {
  status: string;
  environment: string;
  service: string;
}

export interface DatabaseHealthResponse {
  status: string;
  database: string;
  connected: boolean;
  detail?: string | null;
}

export async function fetchApiHealth(): Promise<ApiHealthResponse> {
  const { data } = await apiClient.get<ApiHealthResponse>("/api/health");
  return data;
}

export async function fetchDatabaseHealth(): Promise<DatabaseHealthResponse> {
  const { data } = await apiClient.get<DatabaseHealthResponse>("/api/health/db");
  return data;
}
