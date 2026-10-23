import type { Metadata } from "next";

import { requireUser } from "@/server/auth/session";
import { SettingsView } from "./settings-view";

export const metadata: Metadata = { title: "Company Settings | Value Mark" };

export default async function SettingsPage() {
  await requireUser();
  return <SettingsView />;
}