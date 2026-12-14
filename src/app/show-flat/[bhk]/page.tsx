import { notFound } from "next/navigation";
import Tour from "@/components/Tour";
import { BHKS } from "@/lib/tours";

export const dynamicParams = false;
export const generateStaticParams = () => BHKS.map((b) => ({ bhk: b.id }));

export default async function Page({ params }: { params: Promise<{ bhk: string }> }) {
  const { bhk } = await params;
  if (!BHKS.some((b) => b.id === bhk)) notFound();
  return <Tour bhk={bhk} />;
}
