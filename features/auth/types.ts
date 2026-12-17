export type Role = "MANAGER" | "EMPLOYEE";
export type Profile = { id: string; email: string; full_name: string; role: Role; manager_id: string | null };
export class AuthorizationError extends Error { constructor(message = "You do not have permission to perform this action.") { super(message); } }
