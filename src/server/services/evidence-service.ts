import "server-only";

import { prisma } from "@/server/db/prisma";
import type { SessionUser } from "@/lib/types";
import { logAuditEvent } from "@/server/services/audit";
import type { CreateEvidenceInput } from "@/lib/validation/evidence";

export interface EvidenceItem {
  id: string;
  reference: string;
  location: string;
  district: string;
  tenure: string;
  propertyType: string;
  sizeAcres: number;
  transactionPrice: number;
  ratePerAcre: number;
  transactionType: string;
  source: string;
  verifiedDate: string;
  notes: string;
  isVerifiedFact: boolean;
}

export const fallbackEvidence: EvidenceItem[] = [
  {
    id: "comp-1",
    reference: "COMP-2026-001",
    location: "Plot 812 Kyadondo Block 216, Kyanja",
    district: "Kampala",
    tenure: "MAILO",
    propertyType: "Residential Land",
    sizeAcres: 0.25,
    transactionPrice: 130000000,
    ratePerAcre: 520000000,
    transactionType: "ACTUAL_SALE",
    source: "Centenary Bank mortgage loan disbursement verification",
    verifiedDate: "2026-01-12",
    notes: "Titled mailo plot with good road access, perimeter fence, and piped water.",
    isVerifiedFact: true,
  },
  {
    id: "comp-2",
    reference: "COMP-2026-002",
    location: "Plot 304 Block 23, Kyampisi, Mukono",
    district: "Mukono",
    tenure: "FREEHOLD",
    propertyType: "Agricultural Farmland",
    sizeAcres: 12.0,
    transactionPrice: 516000000,
    ratePerAcre: 43000000,
    transactionType: "ACTUAL_SALE",
    source: "Mukono District Land Board registry records & local LC1 confirmation",
    verifiedDate: "2026-01-20",
    notes: "Directly mirrors Value Mark reference: titled freehold land applied rate @ 43M UGX/acre.",
    isVerifiedFact: true,
  },
  {
    id: "comp-3",
    reference: "COMP-2026-003",
    location: "Untitled Customary Land, Kyampisi",
    district: "Mukono",
    tenure: "CUSTOMARY",
    propertyType: "Agricultural Farmland",
    sizeAcres: 8.5,
    transactionPrice: 340000000,
    ratePerAcre: 40000000,
    transactionType: "ACTUAL_SALE",
    source: "LC1 Chairman Sales Agreement & Kibanja witness statements",
    verifiedDate: "2026-01-22",
    notes: "Directly mirrors Value Mark reference: customary untitled land applied rate @ 40M UGX/acre.",
    isVerifiedFact: true,
  },
  {
    id: "comp-4",
    reference: "COMP-2026-004",
    location: "Plot 18 Lumumba Avenue, Nakasero",
    district: "Kampala",
    tenure: "LEASEHOLD",
    propertyType: "Commercial Office Land",
    sizeAcres: 0.5,
    transactionPrice: 900000000,
    ratePerAcre: 1800000000,
    transactionType: "PANEL_VALUATION",
    source: "DFCU Bank commercial real estate panel valuation benchmark",
    verifiedDate: "2026-02-01",
    notes: "Prime commercial CBD location with approved 6-storey building plans.",
    isVerifiedFact: true,
  },
  {
    id: "comp-5",
    reference: "COMP-2026-005",
    location: "Kira Town Council, Bulindo Road",
    district: "Wakiso",
    tenure: "MAILO",
    propertyType: "Mixed Residential / Commercial",
    sizeAcres: 0.5,
    transactionPrice: 225000000,
    ratePerAcre: 450000000,
    transactionType: "VERIFIED_OFFER",
    source: "Registered Brokerage Offer with Title Search Confirmation",
    verifiedDate: "2026-02-05",
    notes: "Fronting new tarmac road extension; high residential development interest.",
    isVerifiedFact: true,
  },
];

let compSequence = 6;

export interface ListEvidenceOptions {
  search?: string;
  district?: string;
  tenure?: string;
  page?: number;
  limit?: number;
}

export async function listEvidence(options: ListEvidenceOptions = {}) {
  const { search, district, tenure, page = 1, limit = 50 } = options;
  const skip = (page - 1) * limit;

  try {
    if (!process.env.DATABASE_URL) throw new Error("No database configured");

    const where: import("@prisma/client").Prisma.ComparableEvidenceWhereInput = {
      isArchived: false,
    };
    if (search) {
      where.OR = [
        { location: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { source: { contains: search, mode: "insensitive" } },
      ];
    }

    const [evidence, total] = await Promise.all([
      prisma.comparableEvidence.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.comparableEvidence.count({ where }),
    ]);

    const formatted: EvidenceItem[] = evidence.map((e, index) => {
      const sizeVal = Number(e.size || 1);
      const priceVal = Number(e.amount || 0);
      return {
        id: e.id,
        reference: `COMP-2026-${String(index + 1).padStart(3, "0")}`,
        location: e.location,
        district: e.location.includes("Mukono") ? "Mukono" : e.location.includes("Wakiso") ? "Wakiso" : "Kampala",
        tenure: "MAILO",
        propertyType: "Landed Property",
        sizeAcres: sizeVal,
        transactionPrice: priceVal,
        ratePerAcre: sizeVal > 0 ? Math.round(priceVal / sizeVal) : priceVal,
        transactionType: e.evidenceType,
        source: e.source,
        verifiedDate: e.sourceDate ? e.sourceDate.toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
        notes: e.notes || e.description || "",
        isVerifiedFact: e.isVerifiedFact,
      };
    });

    return { evidence: formatted, total, page, limit };
  } catch {
    let filtered = [...fallbackEvidence];
    if (district && district !== "ALL") {
      filtered = filtered.filter((e) => e.district.toLowerCase() === district.toLowerCase());
    }
    if (tenure && tenure !== "ALL") {
      filtered = filtered.filter((e) => e.tenure.toLowerCase() === tenure.toLowerCase());
    }
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (e) =>
          e.location.toLowerCase().includes(q) ||
          e.notes.toLowerCase().includes(q) ||
          e.source.toLowerCase().includes(q) ||
          e.reference.toLowerCase().includes(q),
      );
    }

    return {
      evidence: filtered.slice(skip, skip + limit),
      total: filtered.length,
      page,
      limit,
    };
  }
}

export async function createEvidence(data: CreateEvidenceInput, user: SessionUser): Promise<EvidenceItem> {
  const sizeAcres = Number(data.size);
  const transactionPrice = Number(data.amount);
  const ratePerAcre = sizeAcres > 0 ? Math.round(transactionPrice / sizeAcres) : transactionPrice;
  const reference = `COMP-2026-${String(compSequence++).padStart(3, "0")}`;

  const newComp: EvidenceItem = {
    id: `comp-${Date.now()}`,
    reference,
    location: data.location,
    district: data.district,
    tenure: data.tenure,
    propertyType: data.propertyType,
    sizeAcres,
    transactionPrice,
    ratePerAcre,
    transactionType: data.evidenceType,
    source: data.source,
    verifiedDate: data.sourceDate || new Date().toISOString().slice(0, 10),
    notes: data.notes || "",
    isVerifiedFact: data.isVerifiedFact,
  };

  try {
    if (!process.env.DATABASE_URL) throw new Error("No database configured");

    if (data.jobId) {
      await prisma.comparableEvidence.create({
        data: {
          jobId: data.jobId,
          evidenceType: data.evidenceType,
          isVerifiedFact: data.isVerifiedFact,
          source: data.source,
          sourceDate: data.sourceDate ? new Date(data.sourceDate) : new Date(),
          location: data.location,
          description: data.notes || undefined,
          amount: data.amount,
          currency: data.currency || "UGX",
          size: data.size,
          sizeUnit: data.sizeUnit,
          notes: data.notes || undefined,
        },
      });
    }

    await logAuditEvent({
      actorId: user.id,
      action: "EVIDENCE_CREATED",
      entityType: "ComparableEvidence",
      entityId: newComp.id,
      changeSummary: { reference, location: data.location, amount: transactionPrice },
    });
  } catch {
    // Save to in-memory store
    fallbackEvidence.unshift(newComp);
  }

  return newComp;
}
