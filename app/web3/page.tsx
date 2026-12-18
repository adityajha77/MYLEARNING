import type { Metadata } from "next";
import { SidePage } from "@/components/SidePage";

export const metadata: Metadata = { title: "Web3", description: "Wallets and smart contracts explained with small programs you can run." };

export default function Page() {
  return <SidePage side="Web3" />;
}
