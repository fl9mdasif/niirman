import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/admin-auth";
import { AdminNav } from "./AdminNav";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const email = await currentAdmin();
  if (!email) redirect("/admin/login");

  return (
    <div className="flex min-h-dvh flex-col bg-ink lg:flex-row">
      <AdminNav email={email} />
      <main className="flex-1 px-5 py-8 sm:px-8 lg:px-10">{children}</main>
    </div>
  );
}
