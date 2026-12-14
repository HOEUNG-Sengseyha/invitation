import { notFound } from "next/navigation";
import type { Metadata } from "next";
import InvitationApp from "@/components/invitation/InvitationApp";
import { buildMetadata, getWedding } from "@/lib/wedding";

export const revalidate = 30;
type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const w = await getWedding(params.slug);
  if (!w) return { title: "Not found" };
  return buildMetadata(w, `/${w.slug}`);
}

export default async function Page({ params }: Props) {
  const w = await getWedding(params.slug);
  if (!w) notFound();
  return <InvitationApp wedding={w} />;
}
