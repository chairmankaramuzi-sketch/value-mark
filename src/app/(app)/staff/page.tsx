import type { Metadata } from "next";

import { requireUser } from "@/server/auth/session";
import { StaffView } from "./staff-view";

export const metadata: Metadata = { title: "Staff Directory | Value Mark" };

export default async function StaffPage() {
  await requireUser();
  return <StaffView />;
}