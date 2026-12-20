import type { Metadata } from "next";
import { HowPage } from "@/components/fl/pages2";
export const metadata: Metadata = { title: "How it works" };
export default async function Page({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; return <HowPage slug={slug} />; }
