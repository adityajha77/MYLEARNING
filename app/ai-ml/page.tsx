import type { Metadata } from "next";
import { SidePage } from "@/components/SidePage";

export const metadata: Metadata = { title: "AI/ML", description: "How models learn and how to build with them, with the maths drawn out." };

export default function Page() {
  return <SidePage side="AI/ML" />;
}
