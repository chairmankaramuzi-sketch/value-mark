"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Compass, Plus, Search } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/display";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/form";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { createInspectionAction } from "@/server/actions/inspection-actions";
import type { InspectionRecord } from "@/server/services/inspection-service";

interface InspectionsViewProps {
  initialInspections?: InspectionRecord[];
  activeJobs?: Array<{
    id: string;
    jobReference: string;
    location: string;
  }>;
}

export function InspectionsView({ initialInspections, activeJobs = [] }: InspectionsViewProps) {
  const [inspections, setInspections] = useState<InspectionRecord[]>(initialInspections || []);
  const [pending, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New inspection form state
  const defaultJobId = activeJobs[0]?.id || "job-1";
  const [jobId, setJobId] = useState(defaultJobId);
  const [location, setLocation] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [presenceOf, setPresenceOf] = useState("");
  const [gpsCoordinates, setGpsCoordinates] = useState("");
  const [roadAccess, setRoadAccess] = useState("");
  const [utilities, setUtilities] = useState("");

  const filtered = inspections.filter(
    (i) =>
      i.jobRef.toLowerCase().includes(search.toLowerCase()) ||
      i.location.toLowerCase().includes(search.toLowerCase()) ||
      i.presenceOf.toLowerCase().includes(search.toLowerCase()),
  );

  function handleCreateInspection(e: React.FormEvent) {
    e.preventDefault();
    const matchedJob = activeJobs.find((j) => j.id === jobId);
    const selectedJobRef = matchedJob?.jobReference || "VM-2026-0001";
    const selectedLoc = location || matchedJob?.location || "Kampala / Wakiso Site";

    const formData = new FormData();
    formData.append("jobId", jobId);
    formData.append("location", selectedLoc);
    formData.append("scheduledDate", scheduledDate);
    formData.append("attendees", presenceOf || "Borrower & LC1 Representative");
    formData.append("gpsCoordinates", gpsCoordinates);
    formData.append("roadAccess", roadAccess);
    formData.append("utilities", utilities);

    startTransition(async () => {
      try {
        const res = await createInspectionAction({ status: "idle" }, formData);
        if (res.status === "error") {
          toast.error(res.message || "Failed to schedule inspection.");
          return;
        }

        const newRecord: InspectionRecord = {
          id: `insp-${Date.now()}`,
          jobId,
          jobRef: selectedJobRef,
          location: selectedLoc,
          inspectorName: "Administrator (Owner)",
          scheduledDate: scheduledDate || new Date().toISOString().split("T")[0],
          status: "SCHEDULED",
          presenceOf: presenceOf || "Borrower & Local Council Representative",
          gpsCoordinates: gpsCoordinates || "0.3476° N, 32.5825° E",
          roadAccess: roadAccess || "All-weather road access",
          utilities: utilities || "UMEME electricity & NWSC piped water",
          boundaryStatus: "Perimeter survey beacons confirmed",
        };

        setInspections([newRecord, ...inspections]);
        setIsModalOpen(false);
        setLocation("");
        setScheduledDate("");
        setPresenceOf("");
        setGpsCoordinates("");
        toast.success("Site inspection scheduled successfully.");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to schedule inspection.");
      }
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Site Inspections &amp; Field Survey Notes"
        description="Physical site visits, GPS coordinate tracking, witness confirmations, and infrastructure verification."
        breadcrumbs={[{ label: "Home", href: "/dashboard" }, { label: "Inspections" }]}
        actions={
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="size-4" aria-hidden="true" />
            Schedule Site Inspection
          </Button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="border-blue-100 bg-blue-50/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Total Inspections
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{inspections.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Conducted across active jobs</p>
          </CardContent>
        </Card>

        <Card className="border-emerald-100 bg-emerald-50/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Completed &amp; Verified
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-800">
              {inspections.filter((i) => i.status === "COMPLETED").length}
            </div>
            <p className="text-xs text-emerald-700 mt-1">Ready for report compilation</p>
          </CardContent>
        </Card>

        <Card className="border-amber-100 bg-amber-50/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Scheduled / Fieldwork
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-800">
              {inspections.filter((i) => i.status === "SCHEDULED").length}
            </div>
            <p className="text-xs text-amber-700 mt-1">Field visit pending</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by job reference, address, witness…"
            className="pl-9"
          />
        </div>
      </div>

      {/* Inspections Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Valuation Job</TableHead>
                <TableHead>Site Address &amp; GPS</TableHead>
                <TableHead>Witnessed In Presence Of</TableHead>
                <TableHead>Access &amp; Utilities</TableHead>
                <TableHead>Date &amp; Surveyor</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((i) => (
                <TableRow key={i.id}>
                  <TableCell>
                    <Link
                      href="/jobs"
                      className="font-mono text-xs font-bold text-blue-700 hover:underline block"
                    >
                      {i.jobRef}
                    </Link>
                    <span className="text-[11px] text-muted-foreground font-mono">
                      Ref: {i.id}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs">
                    <div className="font-semibold text-slate-900">{i.location}</div>
                    <div className="flex items-center gap-1 text-[11px] text-muted-foreground font-mono mt-0.5">
                      <Compass className="size-3 text-blue-600" />
                      {i.gpsCoordinates}
                    </div>
                  </TableCell>
                  <TableCell className="text-xs">
                    <div className="font-medium text-slate-900">{i.presenceOf}</div>
                    <div className="text-[11px] text-slate-500">{i.boundaryStatus}</div>
                  </TableCell>
                  <TableCell className="text-xs">
                    <div className="font-medium text-slate-900">{i.roadAccess}</div>
                    <div className="text-[11px] text-muted-foreground">{i.utilities}</div>
                  </TableCell>
                  <TableCell className="text-xs">
                    <div className="font-mono font-medium text-slate-900">{i.scheduledDate}</div>
                    <div className="text-[11px] text-muted-foreground">{i.inspectorName}</div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge tone={i.status === "COMPLETED" ? "success" : "warning"}>
                      {i.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Schedule Inspection Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Schedule / Log Site Inspection</DialogTitle>
            <DialogDescription>
              Assign a valuation surveyor to conduct on-site physical measurements, boundary checks, and photos.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateInspection} className="space-y-4">
            <Field id="job" label="Valuation Job" required>
              <select
                value={jobId}
                onChange={(e) => {
                  setJobId(e.target.value);
                  const matched = activeJobs.find((j) => j.id === e.target.value);
                  if (matched && !location) {
                    setLocation(matched.location);
                  }
                }}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs shadow-xs focus:outline-hidden focus:ring-2 focus:ring-ring"
              >
                {activeJobs.length > 0 ? (
                  activeJobs.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.jobReference} — {j.location}
                    </option>
                  ))
                ) : (
                  <>
                    <option value="VM-2026-0001">VM-2026-0001 — Plot 842, Kyanja</option>
                    <option value="VM-2026-0002">VM-2026-0002 — Kyampisi, Mukono</option>
                    <option value="VM-2026-0003">VM-2026-0003 — Plot 12 Lumumba Ave, Nakasero</option>
                  </>
                )}
              </select>
            </Field>

            <Field id="loc" label="Site Address / Access Route" required>
              <Input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Plot 44, Gayaza Road, Wakiso District"
                required
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field id="date" label="Inspection Date" required>
                <Input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  required
                />
              </Field>

              <Field id="gps" label="GPS Coordinates">
                <Input
                  value={gpsCoordinates}
                  onChange={(e) => setGpsCoordinates(e.target.value)}
                  placeholder="e.g. 0.3842° N, 32.6105° E"
                />
              </Field>
            </div>

            <Field id="witness" label="Witnessed in Presence Of" required>
              <Input
                value={presenceOf}
                onChange={(e) => setPresenceOf(e.target.value)}
                placeholder="e.g. Mortgagor / Local Council LC1 Chairman / Bank Officer"
                required
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field id="access" label="Road Access Condition">
                <Input
                  value={roadAccess}
                  onChange={(e) => setRoadAccess(e.target.value)}
                  placeholder="e.g. Tarmac road frontage"
                />
              </Field>
              <Field id="utils" label="Connected Utilities">
                <Input
                  value={utilities}
                  onChange={(e) => setUtilities(e.target.value)}
                  placeholder="e.g. NWSC Water & UMEME Grid"
                />
              </Field>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={pending} disabled={pending}>
                Confirm Inspection
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
