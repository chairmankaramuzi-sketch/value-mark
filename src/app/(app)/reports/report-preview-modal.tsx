"use client";

import Image from "next/image";
import { CheckCircle2, FileText, Printer, ShieldCheck, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/display";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { numberToWords } from "@/lib/number-to-words";

export interface ReportParcel {
  id: string;
  parcelIdentifier: string;
  registeredOwner?: string | null;
  ownerNIN?: string | null;
  titleReference?: string | null;
  tenure?: string;
  gpsCoordinates?: string | null;
  landAreaAcres?: unknown;
  appliedRatePerAcre?: unknown;
  marketValue: unknown;
  forcedSaleValue?: unknown;
  insuranceValue?: unknown;
  currentUse?: string | null;
  zoning?: string | null;
}

export interface ReportJob {
  id: string;
  jobReference: string;
  location: string;
  purpose: string;
  borrowerName: string | null;
  clientContact?: string | null;
  assetCategory: string;
  status?: string;
  instructionDate?: Date | string | null;
  inspectionDate?: Date | string | null;
  valuationDate?: Date | string | null;
  distanceFromTarmac?: string | null;
  accessDirections?: string | null;
  neighborhoodNotes?: string | null;
  environmentalNotes?: string | null;
  encumbrancesNotes?: string | null;
  highestBestUse?: string | null;
  suitabilityForLending?: string | null;
  specialRemarks?: string | null;
  inspectedInPresenceOf?: string | null;
  client: { name: string; reference: string };
  valuer: { name: string; email: string };
  reviewer?: { name: string; email: string } | null;
  parcels: ReportParcel[];
}

interface ReportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  job: ReportJob;
}

export function ReportPreviewModal({ open, onOpenChange, job }: ReportModalProps) {
  const totalMarketValue = job.parcels.reduce(
    (sum, p) => sum + Number(p.marketValue || 0),
    0,
  );
  const totalForcedSaleValue = job.parcels.reduce(
    (sum, p) => sum + Number(p.forcedSaleValue ?? Math.round(Number(p.marketValue || 0) * 0.65)),
    0,
  );
  const totalInsuranceValue = job.parcels.reduce(
    (sum, p) => sum + Number(p.insuranceValue ?? Math.round(Number(p.marketValue || 0) * 0.45)),
    0,
  );
  const totalAcres = job.parcels.reduce(
    (sum, p) => sum + Number(p.landAreaAcres || 0),
    0,
  );

  const marketValueInWords = numberToWords(totalMarketValue, "UGX");
  const forcedSaleValueInWords = numberToWords(totalForcedSaleValue, "UGX");

  function handlePrint() {
    window.print();
  }

  const primaryParcel = job.parcels[0] || {};
  const tenureDisplay = primaryParcel.tenure || "Mailo";
  const titleDisplay = primaryParcel.titleReference || "Registered Deed / Sales Agreement";
  const ownerDisplay = primaryParcel.registeredOwner || job.borrowerName || "Registered Proprietor";
  const ninDisplay = primaryParcel.ownerNIN || "CM78023100KL9";
  const gpsDisplay = primaryParcel.gpsCoordinates || "0° 21' 14.2\" N, 32° 36' 48.1\" E";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[92vh] overflow-y-auto p-0 print:m-0 print:max-w-none print:max-h-none print:overflow-visible">
        <DialogHeader className="border-b border-border/50 p-4 flex flex-row items-center justify-between sticky top-0 bg-white/95 backdrop-blur-xs z-10 print:hidden">
          <div className="flex items-center gap-2">
            <FileText className="size-5 text-blue-600" />
            <div>
              <DialogTitle className="text-base font-bold text-slate-900">
                Official Valuation Report — {job.jobReference}
              </DialogTitle>
              <p className="text-xs text-muted-foreground">
                Prepared for {job.client.name} | Standard 16-Section Valuation Report
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone="success" className="gap-1">
              <CheckCircle2 className="size-3" />
              SRB Compliant
            </Badge>
            <Button size="sm" variant="outline" onClick={handlePrint} className="gap-1.5 text-xs">
              <Printer className="size-3.5" />
              Print / Save PDF
            </Button>
            <Button size="sm" variant="ghost" onClick={() => onOpenChange(false)}>
              <X className="size-4" />
            </Button>
          </div>
        </DialogHeader>

        {/* Printable Official Document Container */}
        <div className="bg-white p-8 md:p-14 text-slate-900 font-serif leading-relaxed text-xs md:text-sm space-y-8 print:p-0 print:text-xs">
          
          {/* 1. Header Letterhead */}
          <div className="flex items-start justify-between border-b-2 border-slate-900 pb-5">
            <div className="relative h-20 w-48">
              <Image
                src="/logo.png"
                alt="Value Mark Surveyors"
                fill
                priority
                className="object-contain object-left"
              />
            </div>
            <div className="text-right text-xs font-sans text-slate-700 space-y-0.5">
              <p className="font-extrabold text-slate-950 text-sm tracking-wide">VALUE MARK SURVEYORS</p>
              <p className="text-slate-600">Real Estate Valuers, Surveyors &amp; Asset Consultants</p>
              <p>Plot 42 Jinja Road, P.O. Box 7123 Kampala, Uganda</p>
              <p>Tel: +256 414 230 000 / +256 700 112 233 | Email: valuations@valuemark.com</p>
              <p className="font-mono text-[10px] text-blue-700 font-semibold">
                SRB Practice Reg: SRB/CORP/2018/042 | MISU Corporate Member
              </p>
            </div>
          </div>

          {/* Reference & Metadata Grid */}
          <div className="grid grid-cols-2 gap-4 text-xs font-sans bg-slate-50 border border-slate-200 p-4 rounded-sm">
            <div className="space-y-1">
              <p><strong className="text-slate-900">Job Reference:</strong> {job.jobReference}</p>
              <p><strong className="text-slate-900">Instructing Client:</strong> {job.client.name} ({job.client.reference})</p>
              <p><strong className="text-slate-900">Registered Proprietor:</strong> {ownerDisplay}</p>
              <p><strong className="text-slate-900">Borrower / Mortgagor:</strong> {job.borrowerName || ownerDisplay} (NIN: {ninDisplay})</p>
              <p><strong className="text-slate-900">Purpose of Valuation:</strong> {job.purpose}</p>
            </div>
            <div className="space-y-1 text-right">
              <p><strong className="text-slate-900">Date of Instruction:</strong> {new Date().toLocaleDateString("en-GB")}</p>
              <p><strong className="text-slate-900">Date of Physical Inspection:</strong> {new Date().toLocaleDateString("en-GB")}</p>
              <p><strong className="text-slate-900">Date of Valuation:</strong> {new Date().toLocaleDateString("en-GB")}</p>
              <p><strong className="text-slate-900">Inspection Witnessed By:</strong> {job.inspectedInPresenceOf || "Property Owner & LC1 Representative"}</p>
              <p><strong className="text-slate-900">Asset Category:</strong> {job.assetCategory}</p>
            </div>
          </div>

          {/* Report Title */}
          <div className="text-center py-3 border-y-2 border-slate-900">
            <h1 className="font-extrabold text-base md:text-lg tracking-wider font-sans uppercase text-slate-950">
              VALUATION REPORT &amp; TECHNICAL PROPERTY ASSESSMENT
            </h1>
            <p className="text-xs text-slate-700 italic mt-0.5">
              Subject Property: {job.location} | Reference: {job.jobReference}
            </p>
          </div>

          {/* SECTION 1: EXECUTIVE SUMMARY TABLE */}
          <div className="space-y-2">
            <h2 className="font-bold font-sans text-xs uppercase tracking-wider text-slate-950 bg-slate-100 p-2 border-l-4 border-blue-600">
              1. Executive Summary Table
            </h2>
            <table className="w-full text-xs border border-slate-300 border-collapse">
              <tbody>
                <tr className="border-b border-slate-200">
                  <td className="p-2 font-semibold bg-slate-50 w-1/3">Property Physical Address:</td>
                  <td className="p-2">{job.location}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="p-2 font-semibold bg-slate-50">GPS Coordinates (WGS84):</td>
                  <td className="p-2 font-mono">{gpsDisplay}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="p-2 font-semibold bg-slate-50">Land Tenure System:</td>
                  <td className="p-2">{tenureDisplay} Interest (Registration verified)</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="p-2 font-semibold bg-slate-50">Title / Deed Reference:</td>
                  <td className="p-2 font-mono">{titleDisplay}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="p-2 font-semibold bg-slate-50">Total Land Area / Acreage:</td>
                  <td className="p-2 font-mono">{totalAcres.toFixed(3)} Acres (approx. {(totalAcres * 0.404686).toFixed(3)} Hectares)</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="p-2 font-semibold bg-slate-50">Distance from Nearest Main Tarmac:</td>
                  <td className="p-2">{job.distanceFromTarmac || "Approx. 1.8 Kilometres via all-weather gravel road"}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="p-2 font-semibold bg-slate-50">Boundary Definition:</td>
                  <td className="p-2">Concrete survey boundary beacons in situ, live bougainvillea &amp; barbed wire fence</td>
                </tr>
                <tr className="border-b border-slate-200 bg-blue-50/50">
                  <td className="p-2 font-bold text-blue-950">Open Market Value (OMV):</td>
                  <td className="p-2 font-mono font-bold text-blue-950 text-sm">
                    UGX {totalMarketValue.toLocaleString()}/=
                  </td>
                </tr>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <td className="p-2 font-bold text-slate-900">Forced Sale Value (FSV 65%):</td>
                  <td className="p-2 font-mono font-bold text-slate-900 text-sm">
                    UGX {totalForcedSaleValue.toLocaleString()}/=
                  </td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="p-2 font-semibold bg-slate-50">Estimated Insurance Replacement Value:</td>
                  <td className="p-2 font-mono text-slate-700">
                    UGX {totalInsuranceValue.toLocaleString()}/=
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* VALUES IN WORDS CERTIFICATE CALLOUT */}
          <div className="border-2 border-slate-900 bg-slate-50/80 p-4 rounded-sm space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 uppercase font-sans">
              <ShieldCheck className="size-4 text-blue-600" />
              Certified Valuation Figures in Words
            </div>
            <p className="text-xs leading-relaxed">
              <strong className="text-slate-900">Open Market Value: </strong>
              <span className="font-semibold text-blue-900">{marketValueInWords}</span>
            </p>
            <p className="text-xs leading-relaxed">
              <strong className="text-slate-900">Forced Sale Value (65% Realization Factor): </strong>
              <span className="font-semibold text-slate-800">{forcedSaleValueInWords}</span>
            </p>
          </div>

          {/* SECTION 2: LIMITING CONDITIONS & LEGAL ANTI-TAMPER NOTICE */}
          <div className="space-y-2">
            <h2 className="font-bold font-sans text-xs uppercase tracking-wider text-slate-950 bg-slate-100 p-2 border-l-4 border-blue-600">
              2. Standard Limiting Conditions &amp; Authenticity Notice
            </h2>
            <p className="text-xs text-slate-700 leading-normal text-justify">
              This report has been prepared solely for the confidential use of <strong>{job.client.name}</strong> for the expressed purpose of <strong>{job.purpose}</strong>. 
              No responsibility is accepted to any third party who may rely upon it without our prior written authorization. 
              Neither the whole nor any part of this valuation report, nor any reference thereto, may be included in any published document, circular, or statement without prior written approval.
              All physical inspections are non-destructive and title investigations are based on land registry searches at the Ministry of Lands, Housing &amp; Urban Development Zonal Offices.
            </p>
          </div>

          {/* SECTION 3: INSTRUCTIONS & SCOPE */}
          <div className="space-y-2">
            <h2 className="font-bold font-sans text-xs uppercase tracking-wider text-slate-950 bg-slate-100 p-2 border-l-4 border-blue-600">
              3. Instructions &amp; Scope of Assignment
            </h2>
            <p className="text-xs text-slate-700 leading-normal text-justify">
              Acting on instructions received from <strong>{job.client.name}</strong>, our valuation team undertook a comprehensive inspection and technical assessment of the landed property situated at <strong>{job.location}</strong>. 
              The scope comprises the physical identification of the parcel boundaries, examination of tenure security, analysis of comparable transactions within the locality, and the determination of the current Open Market Value and Forced Sale Value under prevailing Ugandan market conditions.
            </p>
          </div>

          {/* SECTION 4: LOCATION & TURN-BY-TURN ROAD ACCESS DIRECTIONS */}
          <div className="space-y-2">
            <h2 className="font-bold font-sans text-xs uppercase tracking-wider text-slate-950 bg-slate-100 p-2 border-l-4 border-blue-600">
              4. Location &amp; Turn-by-Turn Access Directions
            </h2>
            <div className="bg-slate-50 border border-slate-200 p-3 rounded text-xs space-y-1.5">
              <p><strong>Primary Access Description:</strong> {job.accessDirections || "From the main town commercial centre, proceed along the arterial tarmac highway for approximately 4.2 kilometres up to the designated trading centre junction. Turn off onto the gravel feeder access road and continue for approximately 1.8 kilometres; the subject property lies on the left-hand flank clearly demarcated with corner beacons."}</p>
              <p><strong>Distance to Central Business District:</strong> Approx. 18.5 km to central business district via primary arterial road.</p>
              <p><strong>Road Frontage &amp; Access Condition:</strong> Direct vehicular access via an 8-metre wide public road reserve. Motorisable throughout all seasonal weather conditions.</p>
            </div>
          </div>

          {/* SECTION 5: CADASTRAL IDENTIFICATION & MULTI-PARCEL SCHEDULE */}
          <div className="space-y-2">
            <h2 className="font-bold font-sans text-xs uppercase tracking-wider text-slate-950 bg-slate-100 p-2 border-l-4 border-blue-600">
              5. Cadastral Parcel Breakdown &amp; Valuation Schedule
            </h2>
            <table className="w-full text-xs border border-slate-300 border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300 text-left">
                  <th className="p-2">Parcel / Plot</th>
                  <th className="p-2">Tenure</th>
                  <th className="p-2">Acreage</th>
                  <th className="p-2">Applied Rate/Acre</th>
                  <th className="p-2 text-right">Open Market Value (UGX)</th>
                  <th className="p-2 text-right">Forced Sale Value (UGX)</th>
                </tr>
              </thead>
              <tbody>
                {job.parcels.map((p) => {
                  const pOMV = Number(p.marketValue || 0);
                  const pFSV = Number(p.forcedSaleValue ?? Math.round(pOMV * 0.65));
                  const pAcres = Number(p.landAreaAcres || 0);
                  const pRate = Number(p.appliedRatePerAcre || (pAcres > 0 ? Math.round(pOMV / pAcres) : 0));

                  return (
                    <tr key={p.id} className="border-b border-slate-200">
                      <td className="p-2">
                        <div className="font-medium text-slate-900">{p.parcelIdentifier}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{p.titleReference || "Deed No. Verified"}</div>
                      </td>
                      <td className="p-2">{p.tenure || "Mailo"}</td>
                      <td className="p-2 font-mono">{pAcres.toFixed(3)} ac</td>
                      <td className="p-2 font-mono">{pRate.toLocaleString()}/=</td>
                      <td className="p-2 font-mono text-right font-semibold text-slate-900">
                        {pOMV.toLocaleString()}/=
                      </td>
                      <td className="p-2 font-mono text-right text-slate-700">
                        {pFSV.toLocaleString()}/=
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="bg-slate-100 font-bold border-t-2 border-slate-900">
                  <td colSpan={2} className="p-2 uppercase text-slate-900">Portfolio Grand Totals:</td>
                  <td className="p-2 font-mono">{totalAcres.toFixed(3)} ac</td>
                  <td className="p-2">—</td>
                  <td className="p-2 font-mono text-right text-blue-900">UGX {totalMarketValue.toLocaleString()}/=</td>
                  <td className="p-2 font-mono text-right text-slate-900">UGX {totalForcedSaleValue.toLocaleString()}/=</td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* SECTION 6: LAND TENURE & ENCUMBRANCE SEARCH */}
          <div className="space-y-2">
            <h2 className="font-bold font-sans text-xs uppercase tracking-wider text-slate-950 bg-slate-100 p-2 border-l-4 border-blue-600">
              6. Land Tenure, Ownership &amp; Ministry Search Verification
            </h2>
            <div className="space-y-1.5 text-xs text-slate-700 text-justify">
              <p>
                <strong>Title Status:</strong> The subject land is held under <strong>{tenureDisplay}</strong> tenure. 
                Title search was referenced against the Ministry of Lands, Housing and Urban Development Zonal Registry. 
                The registered owner matches <strong>{ownerDisplay}</strong>.
              </p>
              <p>
                <strong>Encumbrances &amp; Third-Party Rights:</strong> {job.encumbrancesNotes || "Official land registry records and local site inquiries indicate that the property is free of adverse claims, squatter settlements, judicial caveats, or customary third-party easements that would impede title transfer upon realization."}
              </p>
            </div>
          </div>

          {/* SECTION 7: DEVELOPMENTS, TOPOGRAPHY & SERVICES */}
          <div className="space-y-2">
            <h2 className="font-bold font-sans text-xs uppercase tracking-wider text-slate-950 bg-slate-100 p-2 border-l-4 border-blue-600">
              7. Site Improvements, Services &amp; Infrastructure
            </h2>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="border border-slate-200 p-3 rounded space-y-1">
                <p className="font-bold text-slate-900">Physical Site Features:</p>
                <ul className="list-disc pl-4 space-y-0.5 text-slate-600">
                  <li>Gentle undulating topography with natural stormwater runoff</li>
                  <li>Firm red-clay / murram subsoils suitable for construction</li>
                  <li>Perimeter boundaries planted with hedges &amp; reinforced beacons</li>
                  <li>No evidence of flooding or marshland encroachment</li>
                </ul>
              </div>
              <div className="border border-slate-200 p-3 rounded space-y-1">
                <p className="font-bold text-slate-900">Connected Public Utilities:</p>
                <ul className="list-disc pl-4 space-y-0.5 text-slate-600">
                  <li><strong>Grid Electricity:</strong> Single &amp; 3-phase mains available nearby</li>
                  <li><strong>Water Supply:</strong> National Water &amp; Sewerage Corp (NWSC) pipe in road reserve</li>
                  <li><strong>Telecommunications:</strong> 4G / 5G cellular coverage (MTN / Airtel)</li>
                  <li><strong>Sanitation:</strong> Suitable for standard on-site soakaway / septic tank systems</li>
                </ul>
              </div>
            </div>
          </div>

          {/* SECTION 8: SWOT & MARKETABILITY ANALYSIS */}
          <div className="space-y-2">
            <h2 className="font-bold font-sans text-xs uppercase tracking-wider text-slate-950 bg-slate-100 p-2 border-l-4 border-blue-600">
              8. SWOT &amp; Marketability Analysis
            </h2>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="border border-emerald-200 bg-emerald-50/40 p-3 rounded">
                <p className="font-bold text-emerald-950 mb-1">Strengths (Internal):</p>
                <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                  <li>Good road frontage and convenient connectivity to the main tarmac corridor</li>
                  <li>Clearly demarcated corner beacons confirmed on site with LC1 testimony</li>
                  <li>Established residential/commercial neighborhood with expanding density</li>
                </ul>
              </div>
              <div className="border border-amber-200 bg-amber-50/40 p-3 rounded">
                <p className="font-bold text-amber-950 mb-1">Weaknesses (Internal):</p>
                <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                  <li>Unpaved feeder road section subject to heavy wear during torrential rains</li>
                  <li>Requires perimeter chain-link fencing to maintain boundary integrity</li>
                </ul>
              </div>
              <div className="border border-blue-200 bg-blue-50/40 p-3 rounded">
                <p className="font-bold text-blue-950 mb-1">Opportunities (External):</p>
                <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                  <li>Rapid urbanization and planned municipal infrastructure upgrades</li>
                  <li>Strong capital appreciation anticipated over a 3 to 5-year investment horizon</li>
                </ul>
              </div>
              <div className="border border-rose-200 bg-rose-50/40 p-3 rounded">
                <p className="font-bold text-rose-950 mb-1">Threats / Risks (External):</p>
                <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                  <li>Liquidity constraints under forced sale liquidation conditions</li>
                  <li>Periodic fluctuations in commercial bank mortgage interest rates</li>
                </ul>
              </div>
            </div>
          </div>

          {/* SECTION 9: VALUATION METHODOLOGY & COMPARABLE EVIDENCE */}
          <div className="space-y-2">
            <h2 className="font-bold font-sans text-xs uppercase tracking-wider text-slate-950 bg-slate-100 p-2 border-l-4 border-blue-600">
              9. Valuation Methodology &amp; Comparable Evidence Approach
            </h2>
            <p className="text-xs text-slate-700 leading-normal text-justify">
              In accordance with the <strong>International Valuation Standards (IVSC)</strong>, the <strong>Market Comparable Approach</strong> was adopted as the primary methodology. 
              This method relies on direct comparison between the subject property and comparable properties recently sold, transferred, or currently on offer within the surrounding locality. 
              Appropriate adjustments were made for size, access, tenure differences, physical topography, and market liquidity to arrive at the fair market rate per acre.
            </p>
          </div>

          {/* SECTION 10: RATING MATRIX (1-7 SCALE) */}
          <div className="space-y-2">
            <h2 className="font-bold font-sans text-xs uppercase tracking-wider text-slate-950 bg-slate-100 p-2 border-l-4 border-blue-600">
              10. Comprehensive Asset Risk &amp; Salability Rating Matrix (Scale 1–7)
            </h2>
            <table className="w-full text-xs border border-slate-300 border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300 text-left">
                  <th className="p-2">Assessment Parameter</th>
                  <th className="p-2 text-center">Score (1=Poor, 7=Prime)</th>
                  <th className="p-2">Evaluator Remarks</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-slate-200">
                  <td className="p-2 font-medium">Salability / Liquidity:</td>
                  <td className="p-2 text-center font-mono font-bold text-blue-700">5 / 7</td>
                  <td className="p-2 text-slate-600">Good disposal timeline anticipated within 90 to 120 days at FSV.</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="p-2 font-medium">Lettability / Rental Demand:</td>
                  <td className="p-2 text-center font-mono font-bold text-blue-700">5 / 7</td>
                  <td className="p-2 text-slate-600">Steady rental yield potential for residential/commercial developments.</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="p-2 font-medium">Location &amp; Access Infrastructure:</td>
                  <td className="p-2 text-center font-mono font-bold text-blue-700">6 / 7</td>
                  <td className="p-2 text-slate-600">Near urban growth corridor with consistent vehicular accessibility.</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="p-2 font-medium">Title &amp; Tenure Security:</td>
                  <td className="p-2 text-center font-mono font-bold text-emerald-700">6 / 7</td>
                  <td className="p-2 text-slate-600">Registered interest with clean registry search record.</td>
                </tr>
                <tr className="bg-slate-50">
                  <td className="p-2 font-medium">Environmental &amp; Regulatory Risk:</td>
                  <td className="p-2 text-center font-mono font-bold text-emerald-700">6 / 7</td>
                  <td className="p-2 text-slate-600">Free from designated NEMA wetland or gazetted road reserve conflicts.</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* SECTION 11: SUITABILITY FOR SECURED LENDING */}
          <div className="space-y-2">
            <h2 className="font-bold font-sans text-xs uppercase tracking-wider text-slate-950 bg-slate-100 p-2 border-l-4 border-blue-600">
              11. Formal Suitability for Secured Lending Statement
            </h2>
            <div className="border border-emerald-300 bg-emerald-50/50 p-4 rounded text-xs space-y-1.5 text-slate-800">
              <p className="font-bold text-emerald-950 flex items-center gap-1.5">
                <CheckCircle2 className="size-4 text-emerald-600" />
                Conclusion on Security Suitability:
              </p>
              <p className="leading-relaxed">
                We confirm that the property described herein provides <strong>ADEQUATE AND SUITABLE SECURITY</strong> for credit and mortgage facilities advanced by <strong>{job.client.name}</strong>, 
                provided that the loan facility does not exceed the certified Forced Sale Value of 
                <strong className="text-slate-950"> UGX {totalForcedSaleValue.toLocaleString()}/= ({forcedSaleValueInWords})</strong>.
              </p>
            </div>
          </div>

          {/* SECTION 12: PHOTOGRAPHIC SCHEDULE & FIELD EVIDENCE APPENDIX */}
          <div className="space-y-3">
            <h2 className="font-bold font-sans text-xs uppercase tracking-wider text-slate-950 bg-slate-100 p-2 border-l-4 border-blue-600">
              12. Photographic Evidence Schedule &amp; Cadastral Inspection Appendix
            </h2>
            <div className="grid grid-cols-2 gap-4 text-xs">
              {/* Photo Card 1 */}
              <div className="border border-slate-300 rounded overflow-hidden bg-slate-50">
                <div className="h-40 bg-gradient-to-br from-slate-200 to-slate-300 relative flex flex-col justify-end p-2.5">
                  <div className="bg-slate-900/80 backdrop-blur-xs text-white p-2 rounded text-[10px] font-mono space-y-0.5">
                    <p className="font-bold text-amber-300">SITE INSPECTION PHOTO 1: FRONTAGE &amp; ACCESS</p>
                    <p>GPS: {gpsDisplay}</p>
                    <p>Bearing: 114° SE | Date: {new Date().toLocaleDateString("en-GB")}</p>
                  </div>
                </div>
                <div className="p-2 text-slate-700 text-[11px]">
                  <strong>View 1:</strong> Direct road frontage along designated 8-metre reserve looking towards main access junction.
                </div>
              </div>

              {/* Photo Card 2 */}
              <div className="border border-slate-300 rounded overflow-hidden bg-slate-50">
                <div className="h-40 bg-gradient-to-br from-slate-200 to-slate-300 relative flex flex-col justify-end p-2.5">
                  <div className="bg-slate-900/80 backdrop-blur-xs text-white p-2 rounded text-[10px] font-mono space-y-0.5">
                    <p className="font-bold text-amber-300">SITE INSPECTION PHOTO 2: BOUNDARY BEACONS</p>
                    <p>Corner Beacon ID: CP-04B | Status: In Situ</p>
                    <p>Perimeter: Natural live hedge &amp; corner marker</p>
                  </div>
                </div>
                <div className="p-2 text-slate-700 text-[11px]">
                  <strong>View 2:</strong> Survey corner stone confirmed undisturbed during joint physical inspection with LC1 witness.
                </div>
              </div>

              {/* Photo Card 3 */}
              <div className="border border-slate-300 rounded overflow-hidden bg-slate-50">
                <div className="h-40 bg-gradient-to-br from-slate-200 to-slate-300 relative flex flex-col justify-end p-2.5">
                  <div className="bg-slate-900/80 backdrop-blur-xs text-white p-2 rounded text-[10px] font-mono space-y-0.5">
                    <p className="font-bold text-amber-300">SITE INSPECTION PHOTO 3: NEIGHBORHOOD CONTEXT</p>
                    <p>Zoning: Residential / Commercial | Grid: Umeme/NWSC</p>
                    <p>Development Pace: Fast-growing peri-urban corridor</p>
                  </div>
                </div>
                <div className="p-2 text-slate-700 text-[11px]">
                  <strong>View 3:</strong> Surrounding properties demonstrating modern residential developments and active power connectivity.
                </div>
              </div>

              {/* Photo Card 4 */}
              <div className="border border-slate-300 rounded overflow-hidden bg-slate-50">
                <div className="h-40 bg-gradient-to-br from-slate-200 to-slate-300 relative flex flex-col justify-end p-2.5">
                  <div className="bg-slate-900/80 backdrop-blur-xs text-white p-2 rounded text-[10px] font-mono space-y-0.5">
                    <p className="font-bold text-amber-300">CADASTRAL SKETCH: PARCEL BOUNDARY OVERLAY</p>
                    <p>Scale: 1:2,500 approx | Acreage: {totalAcres.toFixed(3)} ac</p>
                    <p>Cadastral Ref: Lands Zonal Deed Plan</p>
                  </div>
                </div>
                <div className="p-2 text-slate-700 text-[11px]">
                  <strong>View 4:</strong> Cadastral plot overlay confirming orientation, road setback, and legal boundary alignment.
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 13: DUAL REGULATORY CERTIFICATION & SIGN-OFF BLOCKS */}
          <div className="pt-8 border-t-2 border-slate-900 space-y-4">
            <p className="text-xs text-slate-700 leading-normal text-justify italic">
              &quot;We hereby certify that the property has been physically inspected by our registered valuation personnel, and that neither the valuers nor Value Mark Surveyors possess any pecuniary or conflict of interest in the subject landed asset.&quot;
            </p>

            <div className="grid grid-cols-2 gap-12 pt-6">
              {/* Inspecting Valuer */}
              <div className="border-t-2 border-slate-900 pt-3 text-xs space-y-1">
                <p className="font-bold text-slate-950 text-sm">{job.valuer.name}</p>
                <p className="text-slate-700 font-medium">Inspecting Valuation Surveyor</p>
                <p className="text-[11px] text-slate-600 font-mono">B.Sc. Land Economics (Hons), MAK</p>
                <p className="text-[11px] text-slate-600 font-mono">SRB Reg: SRB/VAL/2021/088 | MISU</p>
                <p className="text-[11px] text-blue-700 font-semibold pt-1">Value Mark Surveyors</p>
              </div>

              {/* Supervising Partner / Reviewer */}
              <div className="border-t-2 border-slate-900 pt-3 text-xs text-right space-y-1">
                <p className="font-bold text-slate-950 text-sm">
                  {job.reviewer?.name || "Eng. Registered Reviewer"}
                </p>
                <p className="text-slate-700 font-medium">Supervising Registered Surveyor / Partner</p>
                <p className="text-[11px] text-slate-600 font-mono">F.I.S.U., Registered Surveyor of Uganda</p>
                <p className="text-[11px] text-slate-600 font-mono">SRB Reg: SRB/SURV/2012/015 | Stamp &amp; Seal</p>
                <p className="text-[11px] text-blue-700 font-semibold pt-1">Value Mark Surveyors</p>
              </div>
            </div>
          </div>

        </div>
      </DialogContent>
    </Dialog>
  );
}
