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
import { Field, Input } from "@/components/ui/form";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface StaffMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "ADMIN" | "VALUER" | "REVIEWER" | "CLERK" | "VIEWER";
  title: string;
  srbRegNo: string;
  activeJobsCount: number;
  isActive: boolean;
}

const initialStaff: StaffMember[] = [
  {
    id: "staff-1",
    name: "Administrator (Owner)",
    email: "admin@valuemark.com",
    phone: "+256 700 112 233",
    role: "ADMIN",
    title: "Managing Partner & Registered Valuer",
    srbRegNo: "SRB/VAL/2015/012",
    activeJobsCount: 2,
    isActive: true,
  },
  {
    id: "staff-2",
    name: "Dr. Patrick Kato",
    email: "p.kato@valuemark.com",
    phone: "+256 772 345 678",
    role: "REVIEWER",
    title: "Lead Quality Reviewer & Senior Valuer",
    srbRegNo: "SRB/VAL/2012/004",
    activeJobsCount: 3,
    isActive: true,
  },
  {
    id: "staff-3",
    name: "Sarah Namubiru",
    email: "s.namubiru@valuemark.com",
    phone: "+256 754 987 654",
    role: "VALUER",
    title: "Field Valuation Surveyor",
    srbRegNo: "SRB/VAL/2021/088",
    activeJobsCount: 4,
    isActive: true,
  },
  {
    id: "staff-4",
    name: "Brian Mugerwa",
    email: "b.mugerwa@valuemark.com",
    phone: "+256 782 555 123",
    role: "CLERK",
    title: "Report Dispatch & Document Clerk",
    srbRegNo: "N/A (Operations)",
    activeJobsCount: 0,
    isActive: true,
  },
  {
    id: "staff-5",
    name: "Centenary Bank Audit Desk",
    email: "audit@centenarybank.co.ug",
    phone: "+256 414 251 276",
    role: "VIEWER",
    title: "External Banking Auditor",
    srbRegNo: "Institutional Portal",
    activeJobsCount: 0,
    isActive: true,
  },
];

export function StaffView() {
  const [staffList, setStaffList] = useState<StaffMember[]>(initialStaff);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<StaffMember["role"]>("VALUER");
  const [title, setTitle] = useState("Valuation Surveyor");
  const [srbRegNo, setSrbRegNo] = useState("SRB/VAL/2026/");

  const filtered = staffList.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      s.title.toLowerCase().includes(search.toLowerCase()),
  );

  function handleAddStaff(e: React.FormEvent) {
    e.preventDefault();
    const newStaff: StaffMember = {
      id: `staff-${Date.now()}`,
      name,
      email,
      phone: phone || "+256 700 000 000",
      role,
      title,
      srbRegNo: srbRegNo || "SRB/VAL/2026/099",
      activeJobsCount: 0,
      isActive: true,
    };

    setStaffList([...staffList, newStaff]);
    setIsModalOpen(false);
    setName("");
    setEmail("");
    setPhone("");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff Directory &amp; Valuation Team"
        description="Professional valuation surveyors, quality reviewers, and report dispatch personnel licensed by the Surveyors Registration Board (SRB)."
        breadcrumbs={[{ label: "Home", href: "/dashboard" }, { label: "Staff" }]}
        actions={
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="size-4" aria-hidden="true" />
            Add Staff Member
          </Button>
        }
      />

      {/* Staff Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Card className="border-blue-100 bg-blue-50/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Total Team Members
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{staffList.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Across all departments</p>
          </CardContent>
        </Card>

        <Card className="border-emerald-100 bg-emerald-50/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Registered Valuers (SRB)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-800">
              {staffList.filter((s) => s.role === "VALUER" || s.role === "ADMIN" || s.role === "REVIEWER").length}
            </div>
            <p className="text-xs text-emerald-700 mt-1">Qualified to sign reports</p>
          </CardContent>
        </Card>

        <Card className="border-amber-100 bg-amber-50/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Quality Reviewers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-800">
              {staffList.filter((s) => s.role === "REVIEWER" || s.role === "ADMIN").length}
            </div>
            <p className="text-xs text-amber-700 mt-1">Authorized for peer approvals</p>
          </CardContent>
        </Card>

        <Card className="border-purple-100 bg-purple-50/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Active Job Allocations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-800">
              {staffList.reduce((acc, s) => acc + s.activeJobsCount, 0)}
            </div>
            <p className="text-xs text-purple-700 mt-1">Currently assigned instructions</p>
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
            placeholder="Search team member by name, email, or title…"
            className="pl-9"
          />
        </div>
      </div>

      {/* Staff Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Staff Name &amp; Title</TableHead>
                <TableHead>System Role</TableHead>
                <TableHead>SRB Registration No.</TableHead>
                <TableHead>Email &amp; Phone</TableHead>
                <TableHead>Active Assignments</TableHead>
                <TableHead className="text-right">Account Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>
                    <div className="font-semibold text-slate-900">{s.name}</div>
                    <div className="text-xs text-muted-foreground">{s.title}</div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      tone={
                        s.role === "ADMIN"
                          ? "danger"
                          : s.role === "REVIEWER"
                          ? "warning"
                          : s.role === "VALUER"
                          ? "info"
                          : "neutral"
                      }
                    >
                      {s.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {s.srbRegNo}
                  </TableCell>
                  <TableCell className="text-xs">
                    <div className="text-slate-800">{s.email}</div>
                    <div className="text-muted-foreground text-[11px]">{s.phone}</div>
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    <span className="font-bold text-blue-700">{s.activeJobsCount}</span> active jobs
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge tone="success" className="text-[10px]">
                      Active Staff
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add Staff Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Professional Team Member</DialogTitle>
            <DialogDescription>
              Grant access to valuation surveys, report reviews, and client communication.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAddStaff} className="space-y-4">
            <Field id="sname" label="Full Name" required>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. John Mukasa"
                required
              />
            </Field>

            <Field id="semail" label="Work Email Address" required>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. j.mukasa@valuemark.com"
                required
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field id="sphone" label="Phone Number">
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+256 700..."
                />
              </Field>

              <Field id="srole" label="Role & Permissions" required>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as StaffMember["role"])}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs shadow-xs focus:outline-hidden focus:ring-2 focus:ring-ring"
                >
                  <option value="VALUER">Valuer</option>
                  <option value="REVIEWER">Lead Reviewer</option>
                  <option value="CLERK">Report Clerk</option>
                  <option value="ADMIN">Administrator</option>
                  <option value="VIEWER">Auditor / Viewer</option>
                </select>
              </Field>
            </div>

            <Field id="stitle" label="Professional Title" required>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Registered Valuation Surveyor"
                required
              />
            </Field>

            <Field id="sreg" label="SRB Registration No.">
              <Input
                value={srbRegNo}
                onChange={(e) => setSrbRegNo(e.target.value)}
                placeholder="e.g. SRB/VAL/2024/076"
              />
            </Field>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Add to Team</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}