import type { Metadata } from "next";

import { requireUser } from "@/server/auth/session";
import { listInspections } from "@/server/services/inspection-service";
import { listJobs } from "@/server/services/job-service";
import { InspectionsView } from "./inspections-view";

export const metadata: Metadata = { title: "Site Inspections | Value Mark" };

export default async function InspectionsPage() {
  await requireUser();
  const [{ inspections }, { jobs }] = await Promise.all([
    listInspections(),
    listJobs({ limit: 50 }),
  ]);
  return <InspectionsView initialInspections={inspections} activeJobs={jobs} />;
}
