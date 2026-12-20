import type { Metadata } from "next";
import { SupplierPage } from "@/components/fl/pages3";
export const metadata: Metadata = { title: "Supplier" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; return <SupplierPage id={["SUP-01","SUP-02","SUP-03"].includes(id) ? id : "SUP-03"} />; }
