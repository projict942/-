import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "حسابك" };

export default function AuthPage() {
  return <main className="account-shell"><AuthForm /></main>;
}