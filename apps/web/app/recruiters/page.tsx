"use client";

import { Users } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardTitle } from "@/components/ui/card";

export default function RecruitersPage() {
  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Recruiters</h1>
        <p className="text-sm text-muted">Recruiter CRM and follow-up reminders are Phase 6.</p>
      </div>
      <Card>
        <div className="flex items-center gap-2">
          <Users size={18} className="text-primary" />
          <CardTitle>CRM Schema Ready</CardTitle>
        </div>
        <p className="mt-4 text-sm text-muted">
          Recruiter contacts, statuses, notes, and follow-up dates are part of the Prisma schema for later implementation.
        </p>
      </Card>
    </AppShell>
  );
}
