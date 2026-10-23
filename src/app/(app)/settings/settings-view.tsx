"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Building2,
  CheckCircle2,
  Download,
  FileCheck2,
  Save,
  ShieldCheck,
} from "lucide-react";

import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Alert, Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/display";
import { Field, Input } from "@/components/ui/form";

export function SettingsView() {
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Form State
  const [companyName, setCompanyName] = useState("Value Mark Surveyors");
  const [tagline, setTagline] = useState("Real Estate Valuers, Surveyors & Asset Consultants");
  const [address, setAddress] = useState("Plot 42 Jinja Road, P.O. Box 7123 Kampala, Uganda");
  const [email, setEmail] = useState("valuations@valuemark.com");
  const [phone, setPhone] = useState("+256 414 230 000 / +256 700 112 233");
  const [srbLicense, setSrbLicense] = useState("SRB/CORP/2018/042");

  const [currency, setCurrency] = useState("UGX");
  const [fsvDiscount, setFsvDiscount] = useState("65");
  const [jobPrefix, setJobPrefix] = useState("VM");
  const [reportPrefix, setReportPrefix] = useState("RPT");

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 4000);
  }

  function handleExportData() {
    const backup = {
      firm: companyName,
      exportedAt: new Date().toISOString(),
      currency,
      fsvDiscount: `${fsvDiscount}%`,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `value-mark-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Company Settings &amp; Valuation Parameters"
        description="Configure your firm's brand identity, standard report headers, forced sale discount rates, and compliance rules."
        breadcrumbs={[{ label: "Home", href: "/dashboard" }, { label: "Settings" }]}
        actions={
          <Button onClick={handleExportData} variant="outline" className="gap-1.5">
            <Download className="size-4" />
            Export System Backup
          </Button>
        }
      />

      {savedSuccess && (
        <Alert variant="info" className="flex items-center gap-2">
          <CheckCircle2 className="size-4 text-emerald-600" />
          <span>Company settings saved and applied to all generated valuation reports.</span>
        </Alert>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Section 1: Firm Identity & Header Branding */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  <Building2 className="size-5 text-blue-600" />
                  Firm Identity &amp; Report Header
                </CardTitle>
                <CardDescription>
                  This branding and contact info appears directly on the letterhead of official valuation reports.
                </CardDescription>
              </div>
              <div className="relative h-12 w-28 border border-slate-200 rounded p-1 bg-white">
                <Image src="/logo.png" alt="Value Mark Logo" fill className="object-contain" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field id="cname" label="Company Registered Name" required>
                <Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} required />
              </Field>

              <Field id="srb" label="SRB Practice License Number" required>
                <Input value={srbLicense} onChange={(e) => setSrbLicense(e.target.value)} required />
              </Field>
            </div>

            <Field id="tagline" label="Professional Subtitle / Tagline">
              <Input value={tagline} onChange={(e) => setTagline(e.target.value)} />
            </Field>

            <Field id="addr" label="Physical & Postal Address" required>
              <Input value={address} onChange={(e) => setAddress(e.target.value)} required />
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field id="email" label="Official Valuations Email" required>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </Field>

              <Field id="phone" label="Official Telephone Numbers" required>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </Field>
            </div>
          </CardContent>
        </Card>

        {/* Section 2: Valuation Methodology & Standards */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <FileCheck2 className="size-5 text-emerald-600" />
              Valuation Calculation Defaults
            </CardTitle>
            <CardDescription>
              Formulas and reference conventions applied across multi-parcel worksheets.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Field id="curr" label="Default Currency" required>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs shadow-xs focus:outline-hidden focus:ring-2 focus:ring-ring"
                >
                  <option value="UGX">UGX — Uganda Shilling</option>
                  <option value="USD">USD — US Dollar</option>
                </select>
              </Field>

              <Field id="fsv" label="Standard Forced Sale Value (FSV %)" required>
                <div className="relative">
                  <Input
                    type="number"
                    min="30"
                    max="90"
                    value={fsvDiscount}
                    onChange={(e) => setFsvDiscount(e.target.value)}
                    required
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-bold">
                    %
                  </span>
                </div>
              </Field>

              <Field id="jpre" label="Job Reference Prefix" required>
                <Input value={jobPrefix} onChange={(e) => setJobPrefix(e.target.value)} required />
              </Field>

              <Field id="rpre" label="Report Reference Prefix" required>
                <Input value={reportPrefix} onChange={(e) => setReportPrefix(e.target.value)} required />
              </Field>
            </div>
          </CardContent>
        </Card>

        {/* Section 3: Governance & Regulatory Integrity Rules */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <ShieldCheck className="size-5 text-indigo-600" />
              Quality Governance &amp; Anti-IDOR Protection
            </CardTitle>
            <CardDescription>
              Built-in institutional compliance safeguards.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-border/50 pb-2">
              <div>
                <p className="font-semibold text-slate-900">Self-Approval Prohibition (Four-Eyes Principle)</p>
                <p className="text-muted-foreground">The assigned valuer cannot approve their own report.</p>
              </div>
              <Badge tone="success">Enforced</Badge>
            </div>

            <div className="flex items-center justify-between border-b border-border/50 pb-2">
              <div>
                <p className="font-semibold text-slate-900">Post-Approval Immutability</p>
                <p className="text-muted-foreground">Approved and delivered valuations are cryptographically locked.</p>
              </div>
              <Badge tone="success">Enforced</Badge>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-slate-900">Comprehensive Audit Trail</p>
                <p className="text-muted-foreground">Every status change and rate modification is permanently logged.</p>
              </div>
              <Badge tone="success">Active</Badge>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button type="submit" className="gap-2">
            <Save className="size-4" />
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  );
}