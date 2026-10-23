import type { Metadata } from "next";

import { requireUser } from "@/server/auth/session";
import { InspectionsView } from "./inspections-view";

export const metadata: Metadata = { title: "Site Inspections | Value Mark" };

export default async function InspectionsPage() {
  await requireUser();
  return <InspectionsView />;
}