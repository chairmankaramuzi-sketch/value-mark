"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionResult } from "@/lib/types";
import { createInspectionSchema, type CreateInspectionInput } from "@/lib/validation/inspection";
import { requireUser } from "@/server/auth/session";
import { createInspection } from "@/server/services/inspection-service";

export async function createInspectionAction(
  _prev: ActionResult<keyof CreateInspectionInput>,
  formData: FormData,
): Promise<ActionResult<keyof CreateInspectionInput>> {
  const user = await requireUser();

  const parsed = createInspectionSchema.safeParse({
    jobId: formData.get("jobId"),
    inspectorId: formData.get("inspectorId") || user.id,
    scheduledDate: formData.get("scheduledDate") || undefined,
    inspectionDate: formData.get("inspectionDate") || undefined,
    location: formData.get("location") || undefined,
    attendees: formData.get("attendees"),
    weatherConditions: formData.get("weatherConditions") || undefined,
    roadAccess: formData.get("roadAccess") || undefined,
    utilities: formData.get("utilities") || undefined,
    gpsCoordinates: formData.get("gpsCoordinates") || undefined,
    accessLimitations: formData.get("accessLimitations") || undefined,
    conditionNotes: formData.get("conditionNotes") || undefined,
    observations: formData.get("observations") || undefined,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please correct the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    await createInspection(parsed.data, user);
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Failed to record site inspection.",
    };
  }

  revalidatePath("/inspections");
  return { status: "success", message: "Site inspection scheduled successfully." };
}
