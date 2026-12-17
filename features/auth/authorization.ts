import type { Role } from "./types";

export function isManager(role: Role) {
  return role === "MANAGER";
}

export function isEmployee(role: Role) {
  return role === "EMPLOYEE";
}
