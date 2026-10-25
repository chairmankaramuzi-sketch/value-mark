import { z } from "zod";

export const createInspectionSchema = z.object({
  jobId: z.string().min(1, "Please select an active valuation job."),
  inspectorId: z.string().min(1, "Responsible Inspector is required."),
  scheduledDate: z.string().optional(),
  inspectionDate: z.string().optional(),
  location: z.string().trim().optional(),
  attendees: z.string().trim().min(2, "Witnesses / attendees present during inspection are required."),
  weatherConditions: z.string().trim().optional(),
  roadAccess: z.string().trim().optional(),
  utilities: z.string().trim().optional(),
  gpsCoordinates: z.string().trim().optional(),
  accessLimitations: z.string().trim().optional(),
  conditionNotes: z.string().trim().optional(),
  observations: z.string().trim().optional(),
});

export type CreateInspectionInput = z.infer<typeof createInspectionSchema>;
