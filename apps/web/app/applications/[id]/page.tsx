"use client";

import { AppShell } from "@/components/layout/app-shell";
import { Card, CardTitle } from "@/components/ui/card";

export default function ApplicationDetailPage() {
  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Application Detail</h1>
        <p className="text-sm text-muted">Detailed previews, logs, and replies are implemented in Phase 3 and Phase 4.</p>
      </div>
      <Card>
        <CardTitle>No submission channel is active in Phase 1</CardTitle>
        <p className="mt-4 text-sm text-muted">
          Future Gmail and Playwright submissions must require an approved application record before any send or submit action.
        </p>
      </Card>
    </AppShell>
  );
}
