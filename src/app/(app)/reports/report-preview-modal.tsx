"use client";

import Image from "next/image";
import { FileText, Printer, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface ReportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  job: {
    id: string;
    jobReference: string;
    location: string;
    purpose: string;
    borrowerName: string | null;
    assetCategory: string;
    client: { name: string; reference: string };
    valuer: { name: string; email: string };
    parcels: Array<{
      id: string;
      parcelIdentifier: string;
      titleReference?: string | null;
      tenure?: string;
      landAreaAcres?: unknown;
      appliedRatePerAcre?: unknown;
      marketValue: unknown;
      forcedSaleValue?: unknown;
    }>;
  };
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
  const totalAcres = job.parcels.reduce(
    (sum, p) => sum + Number(p.landAreaAcres || 0),
    0,
  );

  function handlePrint() {
    window.print();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0">
        <DialogHeader className="border-b border-border/50 p-4 flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="size-5 text-blue-600" />
            <DialogTitle className="text-base font-bold text-slate-900">
              Official Valuation Report — {job.jobReference}
            </DialogTitle>
          </div>
          <div className="flex items-center gap-2">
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
        <div className="bg-white p-8 md:p-12 text-slate-900 font-serif leading-relaxed text-sm space-y-6">
          {/* Header Brand Banner */}
          <div className="flex items-start justify-between border-b-2 border-slate-900 pb-6">
            <div className="relative h-20 w-44">
              <Image
                src="/logo.png"
                alt="Value Mark Surveyors"
                fill
                className="object-contain object-left"
              />
            </div>
            <div className="text-right text-xs font-sans text-slate-600 space-y-0.5">
              <p className="font-bold text-slate-900 text-sm">VALUE MARK SURVEYORS</p>
              <p>Real Estate Valuers, Surveyors &amp; Asset Consultants</p>
              <p>Plot 42 Jinja Road, P.O. Box 7123 Kampala, Uganda</p>
              <p>Tel: +256 414 230 000 | Email: valuations@valuemark.com</p>
            </div>
          </div>

          {/* Reference & Date */}
          <div className="flex justify-between text-xs font-sans text-slate-700">
            <div>
              <p><strong>Our Ref:</strong> {job.jobReference}</p>
              <p><strong>Instructing Client:</strong> {job.client.name}</p>
              <p><strong>Borrower / Mortgagor:</strong> {job.borrowerName || "N/A"}</p>
            </div>
            <div className="text-right">
              <p><strong>Date of Report:</strong> {new Date().toLocaleDateString("en-GB")}</p>
              <p><strong>Date of Inspection:</strong> {new Date().toLocaleDateString("en-GB")}</p>
            </div>
          </div>

          {/* Report Title */}
          <div className="text-center py-2 border-y border-slate-300">
            <h1 className="font-bold text-base tracking-wide font-sans uppercase">
              Valuation Report &amp; Property Assessment
            </h1>
            <p className="text-xs text-slate-600 italic">
              Carried out for {job.purpose}
            </p>
          </div>

          {/* 1. Executive Summary Table */}
          <div className="space-y-2">
            <h2 className="font-bold font-sans text-xs uppercase tracking-wider text-slate-900 bg-slate-100 p-2 border-l-4 border-blue-600">
              1. Executive Summary
            </h2>
            <table className="w-full text-xs border border-slate-300 border-collapse">
              <tbody>
                <tr className="border-b border-slate-300">
                  <td className="p-2 font-bold bg-slate-50 w-1/3">Property Location:</td>
                  <td className="p-2">{job.location}</td>
                </tr>
                <tr className="border-b border-slate-300">
                  <td className="p-2 font-bold bg-slate-50">Instructing Client:</td>
                  <td className="p-2">{job.client.name} ({job.client.reference})</td>
                </tr>
                <tr className="border-b border-slate-300">
                  <td className="p-2 font-bold bg-slate-50">Total Land Area:</td>
                  <td className="p-2 font-mono">{totalAcres.toFixed(3)} Acres</td>
                </tr>
                <tr className="border-b border-slate-300">
                  <td className="p-2 font-bold bg-slate-50">Asset Category:</td>
                  <td className="p-2">{job.assetCategory}</td>
                </tr>
                <tr className="border-b border-slate-300 bg-blue-50/40">
                  <td className="p-2 font-bold text-blue-900">Open Market Value (OMV):</td>
                  <td className="p-2 font-mono font-bold text-blue-900 text-sm">
                    UGX {totalMarketValue.toLocaleString()}/=
                  </td>
                </tr>
                <tr className="bg-slate-50">
                  <td className="p-2 font-bold text-slate-700">Forced Sale Value (FSV 65%):</td>
                  <td className="p-2 font-mono font-bold text-slate-800 text-sm">
                    UGX {totalForcedSaleValue.toLocaleString()}/=
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* 2. Parcel Breakdown & Land Titles */}
          <div className="space-y-2">
            <h2 className="font-bold font-sans text-xs uppercase tracking-wider text-slate-900 bg-slate-100 p-2 border-l-4 border-blue-600">
              2. Title &amp; Parcel Assessment
            </h2>
            <table className="w-full text-xs border border-slate-300 border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300 text-left">
                  <th className="p-2">Plot / Parcel</th>
                  <th className="p-2">Tenure</th>
                  <th className="p-2">Acreage</th>
                  <th className="p-2">Rate/Acre</th>
                  <th className="p-2 text-right">Market Value (UGX)</th>
                  <th className="p-2 text-right">Forced Sale (UGX)</th>
                </tr>
              </thead>
              <tbody>
                {job.parcels.map((p) => (
                  <tr key={p.id} className="border-b border-slate-200">
                    <td className="p-2 font-medium">{p.parcelIdentifier}</td>
                    <td className="p-2">{p.tenure || "Mailo"}</td>
                    <td className="p-2 font-mono">{Number(p.landAreaAcres || 0)} ac</td>
                    <td className="p-2 font-mono">{Number(p.appliedRatePerAcre || 0).toLocaleString()}</td>
                    <td className="p-2 font-mono text-right font-semibold">
                      {Number(p.marketValue || 0).toLocaleString()}/=
                    </td>
                    <td className="p-2 font-mono text-right text-slate-600">
                      {Number(p.forcedSaleValue ?? Math.round(Number(p.marketValue || 0) * 0.65)).toLocaleString()}/=
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 3. Valuation Methodology & SWOT */}
          <div className="space-y-2">
            <h2 className="font-bold font-sans text-xs uppercase tracking-wider text-slate-900 bg-slate-100 p-2 border-l-4 border-blue-600">
              3. SWOT &amp; Marketability Analysis
            </h2>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="border border-emerald-200 bg-emerald-50/30 p-2.5 rounded">
                <p className="font-bold text-emerald-900 mb-1">Strengths:</p>
                <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                  <li>Direct road frontage with good access</li>
                  <li>Clear boundary beacons confirmed on site</li>
                  <li>Established residential/commercial neighborhood</li>
                </ul>
              </div>
              <div className="border border-amber-200 bg-amber-50/30 p-2.5 rounded">
                <p className="font-bold text-amber-900 mb-1">Weaknesses:</p>
                <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                  <li>Unpaved feeder road section during wet seasons</li>
                  <li>High competition from surrounding vacant parcels</li>
                </ul>
              </div>
              <div className="border border-blue-200 bg-blue-50/30 p-2.5 rounded">
                <p className="font-bold text-blue-900 mb-1">Opportunities:</p>
                <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                  <li>Rapid urbanization and infrastructure expansions</li>
                  <li>Potential capital appreciation over 3-5 years</li>
                </ul>
              </div>
              <div className="border border-rose-200 bg-rose-50/30 p-2.5 rounded">
                <p className="font-bold text-rose-900 mb-1">Threats / Risks:</p>
                <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                  <li>Liquidity risks under forced sale conditions</li>
                  <li>Fluctuations in regional real estate borrowing rates</li>
                </ul>
              </div>
            </div>
          </div>

          {/* 4. Certification & Signature Blocks */}
          <div className="pt-6 border-t border-slate-300 space-y-4">
            <p className="text-xs text-slate-600 leading-normal">
              We certify that the property has been physically inspected by our qualified valuation surveyors.
              The valuations are in accordance with the International Valuation Standards (IVSC) and the Surveyors
              Registration Board (SRB) guidelines of Uganda.
            </p>
            <div className="grid grid-cols-2 gap-8 pt-4">
              <div className="border-t border-slate-400 pt-2 text-xs">
                <p className="font-bold text-slate-900">{job.valuer.name}</p>
                <p className="text-slate-600">Registered Valuation Surveyor</p>
                <p className="text-[10px] text-slate-500 font-mono">Reg No: SRB/VAL/2021/088</p>
                <p className="text-[10px] text-slate-500">Value Mark Surveyors</p>
              </div>
              <div className="border-t border-slate-400 pt-2 text-xs text-right">
                <p className="font-bold text-slate-900">Lead Quality Reviewer</p>
                <p className="text-slate-600">Partner / Head of Valuations</p>
                <p className="text-[10px] text-slate-500 font-mono">Reg No: SRB/VAL/2015/012</p>
                <p className="text-[10px] text-slate-500">Value Mark Surveyors</p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}