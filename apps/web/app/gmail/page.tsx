"use client";

import { Mail } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function GmailPage() {
  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Gmail</h1>
        <p className="text-sm text-muted">OAuth, email previews, sending, and reply monitoring are Phase 4.</p>
      </div>
      <Card>
        <div className="flex flex-wrap items-center gap-2">
          <Mail size={18} className="text-primary" />
          <CardTitle>Gmail API Reserved</CardTitle>
          <Badge>Minimum scopes</Badge>
        </div>
        <p className="mt-4 text-sm text-muted">
          The database schema already reserves encrypted token storage, sent application records, Gmail thread IDs, and reply classifications.
        </p>
      </Card>
    </AppShell>
  );
}
