"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionResult } from "@/lib/types";
import { createEvidenceSchema, type CreateEvidenceInput } from "@/lib/validation/evidence";
import { requireUser } from "@/server/auth/session";
import { createEvidence } from "@/server/services/evidence-service";

export async function createEvidenceAction(
  _prev: ActionResult<keyof CreateEvidenceInput>,
  formData: FormData,
): Promise<ActionResult<keyof CreateEvidenceInput>> {
  const user = await requireUser();

  const parsed = createEvidenceSchema.safeParse({
    jobId: formData.get("jobId") || undefined,
    evidenceType: formData.get("evidenceType") || "SALE",
    isVerifiedFact: formData.get("isVerifiedFact") !== "false",
    location: formData.get("location"),
    district: formData.get("district") || "Kampala",
    tenure: formData.get("tenure") || "MAILO",
    propertyType: formData.get("propertyType") || "Residential Land",
    amount: formData.get("amount"),
    currency: formData.get("currency") || "UGX",
    size: formData.get("size"),
    sizeUnit: formData.get("sizeUnit") || "ACRES",
    source: formData.get("source"),
    sourceDate: formData.get("sourceDate") || undefined,
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please correct the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    await createEvidence(parsed.data, user);
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Failed to record comparable evidence.",
    };
  }

  revalidatePath("/evidence");
  return { status: "success", message: "Market comparable recorded successfully." };
}
