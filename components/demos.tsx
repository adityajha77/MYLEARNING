"use client";

import type { ComponentType } from "react";
import { CatalanDemo, CatalanMini } from "@/content/lessons/catalan/demo";
import { MemsetDemo, MemsetMini } from "@/content/lessons/memset/demo";
import { DomainDemo, DomainMini } from "@/content/lessons/domain/demo";
import { EventLoop } from "@/content/lessons/scaling/event-loop";
import { ScalingDemo, ScalingMini } from "@/content/lessons/scaling/demo";
import { BrutalDemo, BrutalMini } from "@/content/lessons/neobrutalism/demo";
import { GlassDemo, GlassMini } from "@/content/lessons/glass/demo";
import { ScribbleDemo, ScribbleMini } from "@/content/lessons/page-scribble/demo";

export type MiniProps = {
  /** Which step to show. */
  step: number;
  /** Goes up on every play. The same step with a new run plays again. */
  run: number;
};

/** Each lesson's big demo, and the small one that follows its steps. */
export const DEMOS: Record<string, { Demo: ComponentType; Mini: ComponentType<MiniProps> }> = {
  "page-scribble": { Demo: ScribbleDemo, Mini: ScribbleMini },
  neobrutalism: { Demo: BrutalDemo, Mini: BrutalMini },
  catalan: { Demo: CatalanDemo, Mini: CatalanMini },
  memset: { Demo: MemsetDemo, Mini: MemsetMini },
  scaling: { Demo: ScalingDemo, Mini: ScalingMini },
  domain: { Demo: DomainDemo, Mini: DomainMini },
  glass: { Demo: GlassDemo, Mini: GlassMini },
};

/** Simulations inside a reading section, by the name used in `show`. */
export const SHOWS: Record<string, ComponentType> = { "event-loop": EventLoop };
