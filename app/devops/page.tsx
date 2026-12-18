import type { Metadata } from "next";
import { SidePage } from "@/components/SidePage";

export const metadata: Metadata = { title: "DevOps", description: "Containers and pipelines that make shipping boring." };

export default function Page() {
  return <SidePage side="DevOps" />;
}
