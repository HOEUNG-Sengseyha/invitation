/** @type {import('next').NextConfig} */
const nextConfig = {
  // Public values (safe in the browser by design). Vercel env vars override these.
  // NEVER put a secret / service-role key here.
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || "https://kvrqjcrlfvgvavmkjkte.supabase.co",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_euz7XXA8XhD-YNtGCiLoEg_5rUX7SpK",
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  },
};

export default nextConfig;
