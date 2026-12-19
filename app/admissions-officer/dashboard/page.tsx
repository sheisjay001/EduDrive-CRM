"use client";

import { AppShell } from "@/components/shell/app-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { KpiGrid, LoadingPanel, SectionTitle } from "@/components/dashboard/ops-primitives";
import { useAdmissionsQuery } from "@/hooks/use-crm-query";
import { Users, TrendingUp, Clock, CheckCircle, AlertCircle, Phone, Mail } from "lucide-react";

export default function AdmissionsOfficerDashboardPage() {
  const { data, isLoading } = useAdmissionsQuery();

  const leads = data?.leads ?? [];
  const pipeline = data?.pipeline ?? [];

  return (
    <AppShell
      eyebrow="Admissions Portal"
      title="Admissions Dashboard"
      description="Track leads, conversions, and enrollment pipeline."
      allowedRoles={["admissions_officer"]}
    >
      <KpiGrid items={[
        { label: "Active Leads", value: String(leads.length), change: "Current leads tracked", tone: "neutral" },
        { label: "Conversions", value: String(pipeline.find((s: any) => s.stage === "Enrolled")?.count ?? 0), change: "Converted this term", tone: "good" },
        { label: "Pending Follow-up", value: String(leads.length > 0 ? Math.ceil(leads.length * 0.4) : 0), change: pipeline.length > 0 ? "Review pipeline" : "No action needed", tone: leads.length > 0 ? "warn" : "neutral" },
        { label: "Enrolled This Term", value: String(pipeline.find((s: any) => s.stage === "Enrolled")?.count ?? 0), change: pipeline.length > 0 ? "+15% vs last term" : "First enrollment upcoming", tone: "good" },
      ]} />

      <div className="grid gap-6 mt-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="p-6">
          <SectionTitle title="Recent Leads" description="Latest inquiries and applications" />
          <div className="space-y-3 mt-4">
            {isLoading ? (
              <LoadingPanel />
            ) : leads.length === 0 ? (
              <Card className="p-6 text-center bg-white/5 border-white/10">
                <p className="text-sm text-[#9eb1cf]">No leads yet — create your first lead to get started.</p>
              </Card>
            ) : (
              leads.slice(0, 4).map((lead: any) => (
                <div key={lead.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#d9a441]/20 text-[#d9a441]">
                      <Users className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-white">{lead.childName || lead.parentName || "Unnamed Lead"}</p>
                      <p className="text-sm text-[#9eb1cf]">{lead.email || lead.phone || "No contact"}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge tone={lead.stage === "Offer" || lead.stage === "Enrolled" ? "good" : lead.stage === "Assessment" ? "warn" : "neutral"}>
                      {lead.stage}
                    </Badge>
                    {lead.followUp && <p className="text-sm text-[#9eb1cf] mt-1">{lead.followUp}</p>}
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="p-6">
          <SectionTitle title="Quick Actions" description="Common admissions tasks" />
          <div className="grid gap-3 mt-4">
            <button className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white transition-all hover:bg-white/10">
              <Users className="h-4 w-4" />
              Add New Lead
            </button>
            <button className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white transition-all hover:bg-white/10">
              <Phone className="h-4 w-4" />
              Schedule Call
            </button>
            <button className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white transition-all hover:bg-white/10">
              <Mail className="h-4 w-4" />
              Send Follow-up Email
            </button>
            <button className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white transition-all hover:bg-white/10">
              <CheckCircle className="h-4 w-4" />
              Convert Lead
            </button>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 mt-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <SectionTitle title="Pipeline Overview" description="Leads by stage" />
          <div className="space-y-3 mt-4">
            {isLoading ? (
              <LoadingPanel />
            ) : pipeline.length === 0 ? (
              <Card className="p-6 text-center bg-white/5 border-white/10">
                <p className="text-sm text-[#9eb1cf]">No pipeline data yet — add leads to see stages here.</p>
              </Card>
            ) : (
              pipeline.map((stage: any, idx: number) => {
                const count = Number(stage.count) || 0;
                const maxCount = Math.max(...pipeline.map((s: any) => Number(s.count) || 1), 1);
                const colors = ["bg-blue-500", "bg-yellow-500", "bg-orange-500", "bg-green-500", "bg-[#d9a441]"];
                const color = colors[idx % colors.length];
                return (
                  <div key={stage.stage ?? idx} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-4">
                    <div className="flex items-center gap-3">
                      <div className={`h-3 w-3 rounded-full ${color}`} />
                      <p className="font-medium text-white">{stage.stage ?? `Stage ${idx + 1}`}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <p className="font-semibold text-white">{count} leads</p>
                      <div className="h-2 w-24 rounded-full bg-white/10 overflow-hidden">
                        <div className={`h-full rounded-full ${color}`} style={{ width: `${(count / maxCount) * 100}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>

        <Card className="p-6">
          <SectionTitle title="Follow-up Reminders" description="Leads needing attention" />
          <div className="space-y-3 mt-4">
            {isLoading ? (
              <p className="text-center text-[#9eb1cf] py-4">Loading reminders…</p>
            ) : leads.length === 0 ? (
              <Card className="p-6 text-center bg-white/5 border-white/10">
                <p className="text-sm text-[#9eb1cf]">No pending follow-ups — your pipeline is caught up.</p>
              </Card>
            ) : (
              leads
                .filter((l: any) => l.followUp || l.stage !== "Enrolled")
                .slice(0, 3)
                .map((lead: any, idx: number) => (
                  <div key={lead.id ?? idx} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500/20 text-amber-400">
                      <AlertCircle className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-white text-sm">{lead.childName || lead.parentName || `Lead ${idx + 1}`}</p>
                      <p className="text-xs text-[#9eb1cf]">{lead.followUp ?? `${lead.stage} — next action pending`}</p>
                    </div>
                    <p className="text-xs text-[#9eb1cf]">{lead.classInterest ?? lead.source ?? ""}</p>
                  </div>
                ))
            )}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
