import type { Metadata } from "next";
import { SidePage } from "@/components/SidePage";

export const metadata: Metadata = { title: "DSA", description: "Data structures and algorithms, stepped through so you can watch them work." };

export default function Page() {
  return <SidePage side="DSA" />;
}
