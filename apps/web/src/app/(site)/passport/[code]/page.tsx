import type { Metadata } from "next";
import { PassportPage } from "@/components/fl/pages";
export const metadata: Metadata = { title: "Passport" };
export default async function Page({ params }: { params: Promise<{ code: string }> }) { const { code } = await params; return <PassportPage code={decodeURIComponent(code)} />; }
