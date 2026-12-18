import type { Metadata } from "next";
import { SidePage } from "@/components/SidePage";

export const metadata: Metadata = { title: "Frontend", description: "Styles, motion, heroes, navbars and footers, each with a live demo, the code and an AI prompt." };

export default function Page() {
  return <SidePage side="Frontend" />;
}
