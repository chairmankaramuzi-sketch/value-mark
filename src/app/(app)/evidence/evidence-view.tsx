"use client";

import { useState } from "react";
import { Plus, Search } from "lucide-react";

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
import { Field, Input, Textarea } from "@/components/ui/form";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface ComparableEvidence {
  id: string;
  reference: string;
  location: string;
  district: string;
  tenure: string;
  propertyType: string;
  sizeAcres: number;
  transactionPrice: number;
  ratePerAcre: number;
  transactionType: "ACTUAL_SALE" | "VERIFIED_OFFER" | "AUCTION" | "PANEL_VALUATION";
  source: string;
  verifiedDate: string;
  notes: string;
}

const initialEvidence: ComparableEvidence[] = [
  {
    id: "comp-1",
    reference: "COMP-2026-001",
    location: "Plot 812 Kyadondo Block 216, Kyanja",
    district: "Kampala (Nakawa)",
    tenure: "MAILO",
    propertyType: "Residential Land",
    sizeAcres: 0.25,
    transactionPrice: 130000000,
    ratePerAcre: 520000000,
    transactionType: "ACTUAL_SALE",
    source: "Centenary Bank mortgage loan disbursement verification",
    verifiedDate: "2026-01-12",
    notes: "Titled mailo plot with good road access, perimeter fence, and piped water.",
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
  },
  {
    id: "comp-4",
    reference: "COMP-2026-004",
    location: "Plot 18 Lumumba Avenue, Nakasero",
    district: "Kampala (Central)",
    tenure: "LEASEHOLD",
    propertyType: "Commercial Office Land",
    sizeAcres: 0.5,
    transactionPrice: 900000000,
    ratePerAcre: 1800000000,
    transactionType: "PANEL_VALUATION",
    source: "DFCU Bank commercial real estate panel valuation benchmark",
    verifiedDate: "2026-02-01",
    notes: "Prime commercial CBD location with approved 6-storey building plans.",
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
  },
];

export function EvidenceView() {
  const [evidenceList, setEvidenceList] = useState<ComparableEvidence[]>(initialEvidence);
  const [search, setSearch] = useState("");
  const [filterDistrict, setFilterDistrict] = useState("ALL");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Evidence Form State
  const [location, setLocation] = useState("");
  const [district, setDistrict] = useState("Kampala");
  const [tenure, setTenure] = useState("MAILO");
  const [propertyType, setPropertyType] = useState("Residential Land");
  const [sizeAcres, setSizeAcres] = useState("");
  const [transactionPrice, setTransactionPrice] = useState("");
  const [source, setSource] = useState("");
  const [notes, setNotes] = useState("");

  const filtered = evidenceList.filter((e) => {
    const matchesSearch =
      e.location.toLowerCase().includes(search.toLowerCase()) ||
      e.notes.toLowerCase().includes(search.toLowerCase()) ||
      e.source.toLowerCase().includes(search.toLowerCase()) ||
      e.reference.toLowerCase().includes(search.toLowerCase());
    const matchesDistrict = filterDistrict === "ALL" || e.district.includes(filterDistrict);
    return matchesSearch && matchesDistrict;
  });

  function handleCreateEvidence(e: React.FormEvent) {
    e.preventDefault();
    const acres = parseFloat(sizeAcres) || 1;
    const price = parseFloat(transactionPrice) || 0;
    const rate = Math.round(price / acres);

    const newEvidence: ComparableEvidence = {
      id: `comp-${Date.now()}`,
      reference: `COMP-2026-00${evidenceList.length + 1}`,
      location,
      district,
      tenure,
      propertyType,
      sizeAcres: acres,
      transactionPrice: price,
      ratePerAcre: rate,
      transactionType: "ACTUAL_SALE",
      source: source || "Registered survey transfer & title search",
      verifiedDate: new Date().toISOString().split("T")[0],
      notes: notes || "Verified site comparables.",
    };

    setEvidenceList([newEvidence, ...evidenceList]);
    setIsAddModalOpen(false);
    setLocation("");
    setSizeAcres("");
    setTransactionPrice("");
    setSource("");
    setNotes("");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Comparable Market Evidence &amp; Sales Database"
        description="Verified land sales, verified bank transactions, and market rates per acre used to substantiate applied valuation rates."
        breadcrumbs={[{ label: "Home", href: "/dashboard" }, { label: "Evidence" }]}
        actions={
          <Button onClick={() => setIsAddModalOpen(true)}>
            <Plus className="size-4" aria-hidden="true" />
            Add Comparable Sale
          </Button>
        }
      />

      {/* Analytics Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Card className="border-blue-100 bg-blue-50/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Total Evidence Records
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{evidenceList.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Verified sales &amp; transfers</p>
          </CardContent>
        </Card>

        <Card className="border-emerald-100 bg-emerald-50/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Mukono Titled Benchmark
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-800">UGX 43M/ac</div>
            <p className="text-xs text-emerald-700 mt-1">Value Mark standard applied rate</p>
          </CardContent>
        </Card>

        <Card className="border-amber-100 bg-amber-50/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Mukono Customary Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-800">UGX 40M/ac</div>
            <p className="text-xs text-amber-700 mt-1">Untitled / Kibanja benchmark</p>
          </CardContent>
        </Card>

        <Card className="border-purple-100 bg-purple-50/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Greater Kampala Mailo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-800">UGX 520M/ac</div>
            <p className="text-xs text-purple-700 mt-1">Kyanja / Nakawa residential</p>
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
            placeholder="Search by plot, location, or notes…"
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">District:</span>
          <select
            value={filterDistrict}
            onChange={(e) => setFilterDistrict(e.target.value)}
            className="rounded-md border border-input bg-background px-3 py-1.5 text-xs shadow-xs focus:outline-hidden focus:ring-2 focus:ring-ring"
          >
            <option value="ALL">All Districts</option>
            <option value="Kampala">Kampala</option>
            <option value="Wakiso">Wakiso</option>
            <option value="Mukono">Mukono</option>
          </select>
        </div>
      </div>

      {/* Evidence Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reference</TableHead>
                <TableHead>Property Location &amp; District</TableHead>
                <TableHead>Tenure</TableHead>
                <TableHead>Size (Acres)</TableHead>
                <TableHead>Total Price (UGX)</TableHead>
                <TableHead>Applied Rate / Acre</TableHead>
                <TableHead>Evidence Verification Source</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="font-mono text-xs font-bold text-blue-700">
                    {e.reference}
                  </TableCell>
                  <TableCell className="text-xs">
                    <div className="font-semibold text-slate-900">{e.location}</div>
                    <div className="text-[11px] text-muted-foreground">{e.district}</div>
                  </TableCell>
                  <TableCell>
                    <Badge tone="neutral" className="text-[10px]">
                      {e.tenure}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{e.sizeAcres} ac</TableCell>
                  <TableCell className="font-mono text-xs font-medium">
                    UGX {e.transactionPrice.toLocaleString()}/=
                  </TableCell>
                  <TableCell className="font-mono text-xs font-bold text-slate-900">
                    UGX {e.ratePerAcre.toLocaleString()}/=
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground max-w-xs truncate">
                    {e.source}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add Comparable Evidence Modal */}
      <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Comparable Market Evidence</DialogTitle>
            <DialogDescription>
              Record a verified land sale, transfer, or asking price to substantiate valuation reports.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateEvidence} className="space-y-4">
            <Field id="loc" label="Property Location & Plot" required>
              <Input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Plot 410, Block 102 Kyampisi, Mukono"
                required
              />
            </Field>

            <Field id="propType" label="Property Category" required>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs shadow-xs focus:outline-hidden focus:ring-2 focus:ring-ring"
              >
                <option value="Residential Land">Residential Land</option>
                <option value="Agricultural Farmland">Agricultural Farmland</option>
                <option value="Commercial Office Land">Commercial Office Land</option>
                <option value="Mixed Residential / Commercial">Mixed Residential / Commercial</option>
                <option value="Industrial Land">Industrial Land</option>
              </select>
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field id="dist" label="District" required>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs shadow-xs focus:outline-hidden focus:ring-2 focus:ring-ring"
                >
                  <option value="Mukono">Mukono</option>
                  <option value="Kampala">Kampala</option>
                  <option value="Wakiso">Wakiso</option>
                  <option value="Jinja">Jinja</option>
                  <option value="Mbarara">Mbarara</option>
                </select>
              </Field>

              <Field id="ten" label="Land Tenure" required>
                <select
                  value={tenure}
                  onChange={(e) => setTenure(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs shadow-xs focus:outline-hidden focus:ring-2 focus:ring-ring"
                >
                  <option value="MAILO">Mailo</option>
                  <option value="FREEHOLD">Freehold</option>
                  <option value="LEASEHOLD">Leasehold</option>
                  <option value="CUSTOMARY">Customary / Kibanja</option>
                </select>
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field id="acres" label="Size (Acres)" required>
                <Input
                  type="number"
                  step="0.01"
                  value={sizeAcres}
                  onChange={(e) => setSizeAcres(e.target.value)}
                  placeholder="e.g. 5.0"
                  required
                />
              </Field>

              <Field id="price" label="Total Price (UGX)" required>
                <Input
                  type="number"
                  value={transactionPrice}
                  onChange={(e) => setTransactionPrice(e.target.value)}
                  placeholder="e.g. 215000000"
                  required
                />
              </Field>
            </div>

            <Field id="source" label="Verification Source" required>
              <Input
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="e.g. Land Board Transfer / Local Council LC1 Agreement"
                required
              />
            </Field>

            <Field id="notes" label="Technical Notes">
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Neighborhood developments, access road condition, topography..."
                rows={2}
              />
            </Field>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Comparable</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}