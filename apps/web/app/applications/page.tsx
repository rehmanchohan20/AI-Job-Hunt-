"use client";

import { AppShell } from "@/components/layout/app-shell";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function ApplicationsPage() {
  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Applications</h1>
        <p className="text-sm text-muted">Application preparation and approval tracking begins in Phase 3.</p>
      </div>
      <Card>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>Approval Workflow Reserved</CardTitle>
          <Badge className="border-teal-200 bg-teal-50 text-primary">Approve & Apply only</Badge>
        </div>
        <p className="mt-4 text-sm text-muted">
          Phase 1 does not submit applications. Generated resumes and cover letters can be reviewed from job details.
        </p>
      </Card>
    </AppShell>
  );
}
