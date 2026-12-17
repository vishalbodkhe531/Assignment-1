import { Gem } from "lucide-react";
import { cn } from "@/lib/utils";
export function Brand({ className }: { className?: string }) { return <div className={cn("flex items-center gap-2.5 text-slate-950", className)}><span className="grid size-9 place-items-center rounded-xl bg-indigo-600 text-white shadow-sm"><Gem className="size-4" aria-hidden="true" /></span><span className="text-base font-semibold tracking-[-0.025em]">Crystal People</span></div>; }
