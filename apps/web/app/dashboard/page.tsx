"use client";

import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  BriefcaseBusiness,
  CheckCircle2,
  Clock,
  FileCheck,
  MailQuestion,
  Sparkles,
  TrendingUp
} from "lucide-react";
import { DashboardSummary } from "@global-autoapply/shared";
import { AppShell } from "@/components/layout/app-shell";
import { api } from "@/lib/api";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const metrics = [
  { key: "latestJobsFound", label: "Latest jobs found", icon: BriefcaseBusiness },
  { key: "excellentMatches", label: "Excellent matches", icon: Sparkles },
  { key: "waitingApproval", label: "Waiting approval", icon: Clock },
  { key: "applicationsSubmitted", label: "Submitted", icon: FileCheck },
  { key: "recruiterReplies", label: "Recruiter replies", icon: MailQuestion },
  { key: "interviews", label: "Interviews", icon: CheckCircle2 },
  { key: "failedApplications", label: "Failed", icon: AlertTriangle },
  { key: "followUpsDue", label: "Follow-ups due", icon: TrendingUp }
] as const;

export default function DashboardPage() {
  const { data, isLoading, error } = useQuery<DashboardSummary>({
    queryKey: ["dashboard"],
    queryFn: () => api.dashboard() as Promise<DashboardSummary>
  });

  return (
    <AppShell>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-muted">Review matches, generated documents, and approval-ready work.</p>
        </div>
        <Badge className="border-teal-200 bg-teal-50 text-primary">Submission requires approval</Badge>
      </div>

      {error && <p className="mb-4 text-sm text-danger">{error instanceof Error ? error.message : "Dashboard failed"}</p>}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          const value = data?.[metric.key] ?? 0;
          return (
            <Card key={metric.key}>
              <div className="flex items-center justify-between gap-3">
                <CardTitle className="text-sm text-muted">{metric.label}</CardTitle>
                <Icon size={18} className="text-primary" />
              </div>
              <p className="mt-4 text-3xl font-semibold">{isLoading ? "-" : value}</p>
            </Card>
          );
        })}
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardTitle>Phase 1 Workbench</CardTitle>
          <div className="mt-4 space-y-3 text-sm text-muted">
            <p>Upload a master resume, paste a job description, run AI matching, then generate tailored documents.</p>
            <p>No email sending or form submission is enabled in Phase 1.</p>
          </div>
        </Card>
        <Card>
          <CardTitle>Approval Boundary</CardTitle>
          <div className="mt-4 space-y-3 text-sm text-muted">
            <p>Future Gmail and Playwright channels must use an approved application record before submission.</p>
            <p>The required user action remains: Approve & Apply.</p>
          </div>
        </Card>
      </section>
    </AppShell>
  );
}
