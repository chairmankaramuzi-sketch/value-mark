"use client";

import { useState, useTransition } from "react";
import { Plus, Search } from "lucide-react";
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
import { Field, Input, Textarea } from "@/components/ui/form";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { createEvidenceAction } from "@/server/actions/evidence-actions";
import type { EvidenceItem } from "@/server/services/evidence-service";

interface EvidenceViewProps {
  initialEvidence?: EvidenceItem[];
}

export function EvidenceView({ initialEvidence }: EvidenceViewProps) {
  const [evidenceList, setEvidenceList] = useState<EvidenceItem[]>(initialEvidence || []);
  const [pending, startTransition] = useTransition();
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

    const formData = new FormData();
    formData.append("location", location);
    formData.append("district", district);
    formData.append("tenure", tenure);
    formData.append("propertyType", propertyType);
    formData.append("amount", String(price));
    formData.append("size", String(acres));
    formData.append("source", source || "Lands Registry Transfer / LC1 Confirmation");
    formData.append("notes", notes || "");

    startTransition(async () => {
      try {
        const res = await createEvidenceAction({ status: "idle" }, formData);
        if (res.status === "error") {
          toast.error(res.message || "Failed to create evidence.");
          return;
        }

        const newComp: EvidenceItem = {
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
          isVerifiedFact: true,
        };

        setEvidenceList([newComp, ...evidenceList]);
        setIsAddModalOpen(false);
        setLocation("");
        setSizeAcres("");
        setTransactionPrice("");
        setSource("");
        setNotes("");
        toast.success("Market comparable recorded successfully.");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to record comparable.");
      }
    });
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
              <Button type="submit" loading={pending} disabled={pending}>
                Save Comparable
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}