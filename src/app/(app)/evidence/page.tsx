import type { Metadata } from "next";

import { requireUser } from "@/server/auth/session";
import { EvidenceView } from "./evidence-view";

export const metadata: Metadata = { title: "Comparable Market Evidence | Value Mark" };

export default async function EvidencePage() {
  await requireUser();
  return <EvidenceView />;
}