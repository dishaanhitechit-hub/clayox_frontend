import { api, one, publicApi } from "@/services/api";
import type { Loaded, Schemas } from "@/types/common";

export type DeviceSession = Loaded<Schemas["SessionOutput"], "ip_address" | "user_agent">;

export const forgotPassword = (email: string) =>
  publicApi.POST("/api/auth/forgot-password", { body: { email } });

export const resetPassword = (token: string, password: string) =>
  publicApi.POST("/api/auth/reset-password", { body: { token, password } });

export const changePassword = (body: Schemas["ChangePasswordInput"]) =>
  api.POST("/api/auth/change-password", { body });

export const listSessions = () => one<DeviceSession[]>(api.GET("/api/auth/sessions"));

export const endSession = (id: string) =>
  api.DELETE("/api/auth/sessions/{session_id}", { params: { path: { session_id: id } } });
