import Dashboard from "@/components/admin/Dashboard";

export const metadata = { title: "Wedding Studio", robots: { index: false } };
export const dynamic = "force-dynamic";

export default function AdminPage() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
    return (
      <main className="adm p-6">
        <div className="card">
          <h2>Supabase isn’t configured</h2>
          <p style={{ fontSize: 14 }}>Copy <code>.env.local.example</code> → <code>.env.local</code>, add your project URL + key, run the SQL migrations in <code>supabase/migrations</code>, then restart <code>npm run dev</code>.</p>
        </div>
      </main>
    );
  return <Dashboard />;
}
