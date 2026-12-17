import { cn } from "@/lib/utils";
export function Badge({ children, className }: React.ComponentProps<"span">) { return <span className={cn("inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700", className)}>{children}</span>; }
