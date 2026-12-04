import { LivePocketScreen } from "@/components/live-pocket-screen";
import { livePocketsEnabled } from "@/lib/live-pockets";
import { notFound } from "next/navigation";

export default async function PocketSettingsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (livePocketsEnabled) return <LivePocketScreen screen="edit" id={id} />;
  notFound();
}
