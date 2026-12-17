import { Brand } from "@/components/brand";
import { Card } from "@/components/ui/card";
import { LoginForm } from "@/features/auth/components/login-form";

export default function LoginPage() { return <main className="grid min-h-screen place-items-center p-5"><Card className="w-full max-w-md p-7 sm:p-9"><Brand /><h1 className="mt-8 text-3xl font-semibold tracking-tight text-slate-950">Welcome back</h1><p className="mt-2 text-slate-600">Sign in to your Crystal People workspace.</p><div className="mt-8"><LoginForm /></div><p className="mt-6 text-xs leading-5 text-slate-500">Demo manager: manager@crystal.demo · Demo password: CrystalDemo2026!</p></Card></main>; }
