import type { Metadata } from "next";
import InvitationApp from "@/components/invitation/InvitationApp";
import { buildMetadata, getWedding } from "@/lib/wedding";

export const revalidate = 30;

export async function generateMetadata(): Promise<Metadata> {
  const w = await getWedding();
  return w ? buildMetadata(w, "/") : {};
}

export default async function Home() {
  const w = (await getWedding())!;
  return <InvitationApp wedding={w} />;
}
