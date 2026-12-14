import Manager from "@/components/admin/Manager";

export const metadata = { title: "Private page", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function Page({ params }: { params: { token: string } }) {
  return <Manager token={params.token} />;
}
