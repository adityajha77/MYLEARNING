import type { Metadata } from "next";
import { SidePage } from "@/components/SidePage";

export const metadata: Metadata = { title: "Backend", description: "Data and APIs from real projects, explained with running code." };

export default function Page() {
  return <SidePage side="Backend" />;
}
