import { api } from "./api";
import type {
  AdminLoginResponse,
  AdminRecipe,
  AdminRecipeDetailResponse,
  AdminReport,
  AdminReportsResponse,
  AdminUser,
} from "../types/api";

export type AdminLoginPayload = {
  email: string;
  password: string;
};

export function loginAdmin(payload: AdminLoginPayload) {
  return api.post<AdminLoginResponse>("/admin/login", payload);
}

export function logoutAdmin() {
  return api.post<{ message: string }>("/admin/logout");
}

export function getAdminUsers() {
  return api.get<AdminUser[]>("/admin/users");
}

export function getAdminUserById(id: string) {
  return api.get<AdminUser>(`/admin/user/${id}`);
}

export function deleteAdminUser(id: string) {
  return api.delete<{ message: string }>(`/admin/user/${id}`);
}

export function getAdminRecipes() {
  return api.get<AdminRecipe[]>("/admin/recipes");
}

export function getAdminRecipeById(id: string) {
  return api.get<AdminRecipeDetailResponse>(`/admin/recipe/${id}`);
}

export function deleteAdminRecipe(id: string) {
  return api.delete<{ message: string }>(`/admin/recipe/${id}`);
}

export async function getAdminReports(): Promise<AdminReport[]> {
  const response = await api.get<AdminReportsResponse>("/admin/reports");
  return response.reports;
}
