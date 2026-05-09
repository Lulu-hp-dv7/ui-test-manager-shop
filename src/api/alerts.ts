import api from "./client";
import type { Alert, AlertCountResponse, AlertType, AlertSeverity } from "../types";

export async function getAlerts(params?: {
    type?:     AlertType;
    severity?: AlertSeverity;
}): Promise<Alert[]> {
    const q = new URLSearchParams();
    if (params?.type)     q.set("type",     params.type);
    if (params?.severity) q.set("severity", params.severity);
    const { data } = await api.get<Alert[]>(`/alerts?${q}`);
    return data;
}

export async function getAlertCount(): Promise<AlertCountResponse> {
    const { data } = await api.get<AlertCountResponse>("/alerts/count");
    return data;
}