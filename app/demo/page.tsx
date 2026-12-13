import { KeiPreview } from "@/components/kei-flow";

export default async function Demo({ searchParams }: {
  searchParams: Promise<{view?: string}>;
}) {
  const { view } = await searchParams;
  return <KeiPreview view={view ?? "home"}/>;
}
