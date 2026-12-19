"use client";

import { AppShell } from "@/components/shell/app-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LoadingPanel } from "@/components/dashboard/ops-primitives";
import { useAdmissionsQuery } from "@/hooks/use-crm-query";
import { Users, Phone, Mail, Calendar, Search, Filter } from "lucide-react";

export default function AdmissionsOfficerLeadsPage() {
  const { data, isLoading } = useAdmissionsQuery();
  const leads = data?.leads ?? [];

  return (
    <AppShell
      eyebrow="Admissions Portal"
      title="Lead Management"
      description="Track and manage prospective student inquiries."
      allowedRoles={["admissions_officer"]}
    >
      <Card className="p-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9eb1cf]" />
            <input
              type="text"
              placeholder="Search leads..."
              className="w-full rounded-lg border border-white/20 bg-white/10 pl-10 pr-4 py-2 text-sm text-white placeholder:text-[#9eb1cf] focus:border-[#d9a441] focus:outline-none"
            />
          </div>
          <button className="flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-sm text-white hover:bg-white/20">
            <Filter className="h-4 w-4" />
            Filter
          </button>
        </div>

        <div className="space-y-3">
          {isLoading ? (
            <LoadingPanel />
          ) : leads.length === 0 ? (
            <Card className="p-6 text-center bg-white/5 border-white/10">
              <p className="text-sm text-[#9eb1cf]">No leads yet — create your first lead to start managing inquiries.</p>
            </Card>
          ) : (
            leads.map((lead: any) => (
              <div key={lead.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#d9a441]/20 text-[#d9a441]">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">{lead.childName || lead.parentName || "Unnamed Lead"}</p>
                    <div className="flex items-center gap-3 mt-1">
                      {lead.email && (
                        <p className="text-sm text-[#9eb1cf] flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {lead.email}
                        </p>
                      )}
                      {lead.phone && (
                        <p className="text-sm text-[#9eb1cf] flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {lead.phone}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <Badge tone={lead.stage === "Offer" || lead.stage === "Enrolled" ? "good" : lead.stage === "Assessment" ? "warn" : "neutral"}>
                    {lead.stage || "Inquiry"}
                  </Badge>
                  {(lead.followUp || lead.createdAt) && (
                    <p className="text-sm text-[#9eb1cf] mt-1 flex items-center gap-1 justify-end">
                      <Calendar className="h-3 w-3" />
                      {lead.followUp || lead.createdAt}
                    </p>
                  )}
                  {lead.source && <p className="text-xs text-[#9eb1cf] mt-1">{lead.source}</p>}
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </AppShell>
  );
}
