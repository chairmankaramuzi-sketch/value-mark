"use client";

import { useState } from "react";
import Link from "next/link";
import { Compass, Plus, Search } from "lucide-react";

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

interface InspectionRecord {
  id: string;
  jobRef: string;
  location: string;
  inspectorName: string;
  scheduledDate: string;
  status: "SCHEDULED" | "IN_PROGRESS" | "COMPLETED";
  presenceOf: string;
  gpsCoordinates: string;
  roadAccess: string;
  utilities: string;
  boundaryStatus: string;
}

const initialInspections: InspectionRecord[] = [
  {
    id: "insp-1",
    jobRef: "VM-2026-0001",
    location: "Plot 842, Kyadondo Block 216, Kyanja",
    inspectorName: "Administrator (Owner)",
    scheduledDate: "2026-01-18",
    status: "COMPLETED",
    presenceOf: "Dr. Andrew Ssekandi (Borrower) & Centenary Bank Credit Officer",
    gpsCoordinates: "0.3842° N, 32.6105° E",
    roadAccess: "Paved tarmac road with 50m murram approach",
    utilities: "UMEME Mains 240V, NWSC Piped Water connected",
    boundaryStatus: "Concrete boundary wall with razor wire & steel gate",
  },
  {
    id: "insp-2",
    jobRef: "VM-2026-0002",
    location: "Kyampisi Sub-county, Mukono District",
    inspectorName: "Administrator (Owner)",
    scheduledDate: "2026-01-24",
    status: "COMPLETED",
    presenceOf: "Mr. Patrick Okello (LC1 Chairman) & Agro Farm Manager",
    gpsCoordinates: "0.4512° N, 32.7841° E",
    roadAccess: "All-weather murram road from Mukono-Kayunga Highway",
    utilities: "Solar borehole pump installed; nearby power line 300m away",
    boundaryStatus: "Live hedges, eucalyptus rows & survey boundary beacons verified",
  },
  {
    id: "insp-3",
    jobRef: "VM-2026-0003",
    location: "Plot 12 Lumumba Avenue, Nakasero, Kampala",
    inspectorName: "Lead Valuation Surveyor",
    scheduledDate: "2026-02-04",
    status: "COMPLETED",
    presenceOf: "Apex Holdings Facilities Manager & DFCU Bank Risk Assessor",
    gpsCoordinates: "0.3194° N, 32.5768° E",
    roadAccess: "Dual carriageway asphalt tarmac road frontage",
    utilities: "3-phase UMEME electricity, NWSC water & dedicated backup generator",
    boundaryStatus: "Perimeter masonry fence with security check gate",
  },
  {
    id: "insp-4",
    jobRef: "VM-2026-0004",
    location: "Kira Town Council, Bulindo Zone",
    inspectorName: "Field Valuation Surveyor",
    scheduledDate: "2026-02-28",
    status: "SCHEDULED",
    presenceOf: "Client Representative & Site Caretaker",
    gpsCoordinates: "0.3921° N, 32.6450° E",
    roadAccess: "Compacted murram feeder road",
    utilities: "Electricity overhead poles along the road",
    boundaryStatus: "Boundary corner stones located",
  },
];

export function InspectionsView() {
  const [inspections, setInspections] = useState<InspectionRecord[]>(initialInspections);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New inspection form state
  const [jobRef, setJobRef] = useState("VM-2026-0001");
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
    const newRecord: InspectionRecord = {
      id: `insp-${Date.now()}`,
      jobRef,
      location: location || "Kampala / Wakiso Site",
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

      {/* Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="border-blue-100 bg-blue-50/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Total Inspections
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{inspections.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Logged with physical verification</p>
          </CardContent>
        </Card>

        <Card className="border-emerald-100 bg-emerald-50/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Completed Site Visits
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-800">
              {inspections.filter((i) => i.status === "COMPLETED").length}
            </div>
            <p className="text-xs text-emerald-700 mt-1">Ready for report generation</p>
          </CardContent>
        </Card>

        <Card className="border-amber-100 bg-amber-50/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Upcoming Scheduled Visits
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-800">
              {inspections.filter((i) => i.status === "SCHEDULED").length}
            </div>
            <p className="text-xs text-amber-700 mt-1">Field teams dispatched</p>
          </CardContent>
        </Card>
      </div>

      {/* Search Input */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by job ref, location, or witness…"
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
                <TableHead>Job Reference</TableHead>
                <TableHead>Property Location &amp; Coordinates</TableHead>
                <TableHead>Field Inspector</TableHead>
                <TableHead>Inspection Date</TableHead>
                <TableHead>Witnessed In Presence Of</TableHead>
                <TableHead>Road Access &amp; Services</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((i) => (
                <TableRow key={i.id}>
                  <TableCell>
                    <Link
                      href={`/jobs`}
                      className="font-mono text-xs font-bold text-blue-700 hover:underline block"
                    >
                      {i.jobRef}
                    </Link>
                  </TableCell>
                  <TableCell className="text-xs">
                    <div className="font-semibold text-slate-900">{i.location}</div>
                    <div className="font-mono text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                      <Compass className="size-3 text-blue-600" />
                      {i.gpsCoordinates}
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {i.inspectorName}
                  </TableCell>
                  <TableCell className="text-xs font-medium">
                    {new Date(i.scheduledDate).toLocaleDateString("en-GB")}
                  </TableCell>
                  <TableCell className="text-xs text-slate-700 max-w-xs">
                    {i.presenceOf}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground max-w-xs">
                    <div>{i.roadAccess}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">{i.utilities}</div>
                  </TableCell>
                  <TableCell>
                    <Badge tone={i.status === "COMPLETED" ? "success" : "info"}>
                      {i.status === "COMPLETED" ? "Completed" : "Scheduled"}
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
                value={jobRef}
                onChange={(e) => setJobRef(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs shadow-xs focus:outline-hidden focus:ring-2 focus:ring-ring"
              >
                <option value="VM-2026-0001">VM-2026-0001 — Plot 842, Kyanja</option>
                <option value="VM-2026-0002">VM-2026-0002 — Kyampisi, Mukono</option>
                <option value="VM-2026-0003">VM-2026-0003 — Plot 12 Lumumba Ave, Nakasero</option>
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
              <Button type="submit">Confirm Inspection</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}