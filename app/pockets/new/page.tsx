import { LivePocketScreen } from "@/components/live-pocket-screen";
import { livePocketsEnabled } from "@/lib/live-pockets";
import { notFound } from "next/navigation";

export default function NewPocketPage() {
  if (livePocketsEnabled) return <LivePocketScreen screen="new" />;
  notFound();
}
