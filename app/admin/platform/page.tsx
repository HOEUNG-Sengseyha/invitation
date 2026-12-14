import Platform from "@/components/admin/Platform";

export const metadata = { title: "Platform report", robots: { index: false } };
export const dynamic = "force-dynamic";

export default function Page() {
  return <Platform />;
}
