"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, Plus, Search } from "lucide-react";

import { PageHeader } from "@/components/common/page-header";
import { JobStatusBadge } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { Badge, Card, CardContent, CardHeader, CardTitle } from "@/components/ui/display";
import { Input } from "@/components/ui/form";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

import { ReportPreviewModal } from "./report-preview-modal";

interface ReportsViewProps {
  jobs: Array<{
    id: string;
    jobReference: string;
    location: string;
    purpose: string;
    borrowerName: string | null;
    assetCategory: string;
    status: import("@prisma/client").JobStatus;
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
  }>;
}

export function ReportsView({ jobs }: ReportsViewProps) {
  const [search, setSearch] = useState("");
  const [selectedJob, setSelectedJob] = useState<ReportsViewProps["jobs"][0] | null>(null);

  const filtered = jobs.filter(
    (j) =>
      j.jobReference.toLowerCase().includes(search.toLowerCase()) ||
      j.location.toLowerCase().includes(search.toLowerCase()) ||
      j.client.name.toLowerCase().includes(search.toLowerCase()) ||
      (j.borrowerName && j.borrowerName.toLowerCase().includes(search.toLowerCase())),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Valuation Reports &amp; Certificates"
        description="Official valuation report packages formatted for banking panels, mortgage collateral, and asset auditing."
        breadcrumbs={[{ label: "Home", href: "/dashboard" }, { label: "Reports" }]}
        actions={
          <Button asChild>
            <Link href="/jobs">
              <Plus className="size-4" aria-hidden="true" />
              Generate from Valuation Job
            </Link>
          </Button>
        }
      />

      {/* Overview Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="border-blue-100 bg-blue-50/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Total Reports Generated
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{jobs.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Available for PDF preview &amp; export</p>
          </CardContent>
        </Card>

        <Card className="border-emerald-100 bg-emerald-50/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Approved &amp; Certified
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-800">
              {jobs.filter((j) => j.status === "APPROVED" || j.status === "DELIVERED").length}
            </div>
            <p className="text-xs text-emerald-700 mt-1">Signed by Registered Valuers</p>
          </CardContent>
        </Card>

        <Card className="border-amber-100 bg-amber-50/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              In Review Queue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-800">
              {jobs.filter((j) => j.status === "SUBMITTED_FOR_REVIEW" || j.status === "DRAFT_REPORT").length}
            </div>
            <p className="text-xs text-amber-700 mt-1">Pending peer approval</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search report by ref, client, location…"
            className="pl-9"
          />
        </div>
      </div>

      {/* Reports Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Report Reference</TableHead>
                <TableHead>Instructing Bank / Client</TableHead>
                <TableHead>Subject Property &amp; Tenure</TableHead>
                <TableHead>Open Market Value (OMV)</TableHead>
                <TableHead>Forced Sale (FSV 65%)</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((job) => {
                const omv = job.parcels.reduce((sum, p) => sum + Number(p.marketValue || 0), 0);
                const fsv = job.parcels.reduce(
                  (sum, p) => sum + Number(p.forcedSaleValue ?? Math.round(Number(p.marketValue || 0) * 0.65)),
                  0,
                );

                return (
                  <TableRow key={job.id}>
                    <TableCell>
                      <span className="font-mono text-xs font-bold text-blue-700 block">
                        RPT-{job.jobReference.replace("VM-", "")}
                      </span>
                      <span className="text-[11px] text-muted-foreground font-mono">
                        Job: {job.jobReference}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs">
                      <div className="font-semibold text-slate-900">{job.client.name}</div>
                      <div className="text-[11px] text-muted-foreground">
                        Borrower: {job.borrowerName || "N/A"}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs">
                      <div className="font-medium text-slate-900 line-clamp-1">{job.location}</div>
                      <Badge tone="neutral" className="mt-0.5 text-[10px]">
                        {job.parcels[0]?.tenure || "FREEHOLD"}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs font-bold text-slate-900">
                      UGX {omv.toLocaleString()}/=
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      UGX {fsv.toLocaleString()}/=
                    </TableCell>
                    <TableCell>
                      <JobStatusBadge status={job.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedJob(job)}
                          className="h-7 text-xs gap-1"
                        >
                          <Eye className="size-3.5" />
                          Preview
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Interactive Official Report Modal */}
      {selectedJob && (
        <ReportPreviewModal
          open={!!selectedJob}
          onOpenChange={(open) => !open && setSelectedJob(null)}
          job={selectedJob}
        />
      )}
    </div>
  );
}