import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SandboxPanel from "@/components/code/SandboxPanel";

export default async function SandboxPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold mb-1">Sandbox</h1>
      <p className="text-sm text-textMuted mb-6">Write C#, press Run. Nothing here is graded or saved.</p>
      <SandboxPanel />
    </main>
  );
}
