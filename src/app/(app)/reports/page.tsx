import type { Metadata } from "next";

import { requireUser } from "@/server/auth/session";
import { listJobs } from "@/server/services/job-service";
import { ReportsView } from "./reports-view";

export const metadata: Metadata = { title: "Valuation Reports | Value Mark" };

export default async function ReportsPage() {
  await requireUser();
  const { jobs } = await listJobs({ limit: 50 });

  return <ReportsView jobs={jobs} />;
}