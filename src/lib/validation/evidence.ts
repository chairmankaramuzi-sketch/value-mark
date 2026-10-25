import { z } from "zod";

export const evidenceTypeEnum = z.enum([
  "SALE",
  "ASKING",
  "RENT",
  "VALUATION_RECORD",
]);

export const areaUnitEnum = z.enum([
  "ACRES",
  "HECTARES",
  "SQ_M",
  "SQ_FT",
]);

export const createEvidenceSchema = z.object({
  jobId: z.string().optional(),
  evidenceType: evidenceTypeEnum.default("SALE"),
  isVerifiedFact: z.boolean().default(true),
  location: z.string().trim().min(2, "Property location / plot details are required."),
  district: z.string().trim().min(2, "District is required."),
  tenure: z.string().trim().default("MAILO"),
  propertyType: z.string().trim().default("Residential Land"),
  amount: z.coerce.number().positive("Transaction amount must be greater than zero."),
  currency: z.string().trim().default("UGX"),
  size: z.coerce.number().positive("Land size must be greater than zero."),
  sizeUnit: areaUnitEnum.default("ACRES"),
  source: z.string().trim().min(2, "Verification source is required (e.g. Lands Zonal Registry, LC1)."),
  sourceDate: z.string().optional(),
  notes: z.string().trim().optional(),
});

export type CreateEvidenceInput = z.infer<typeof createEvidenceSchema>;
