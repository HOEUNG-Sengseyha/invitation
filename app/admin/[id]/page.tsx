import Studio from "@/components/admin/Studio";

export const metadata = { title: "Design invitation", robots: { index: false } };
export const dynamic = "force-dynamic";

export default function Page({ params }: { params: { id: string } }) {
  return <Studio weddingId={params.id} />;
}
