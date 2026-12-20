import type { Metadata } from "next";
import { LotPage } from "@/components/fl/pages";
export const metadata: Metadata = { title: "Lot" };
export default async function Page({ params }: { params: Promise<{ code: string }> }) { const { code } = await params; return <LotPage code={decodeURIComponent(code)} />; }
