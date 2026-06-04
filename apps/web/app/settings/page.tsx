"use client";

import { Settings } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function SettingsPage() {
  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-sm text-muted">Search schedule, provider selection, notifications, and automation toggles harden in later phases.</p>
      </div>
      <Card>
        <div className="flex flex-wrap items-center gap-2">
          <Settings size={18} className="text-primary" />
          <CardTitle>Safety Defaults</CardTitle>
          <Badge className="border-teal-200 bg-teal-50 text-primary">Approval required</Badge>
        </div>
        <p className="mt-4 text-sm text-muted">
          Default account settings are created with resume generation enabled and Gmail/Playwright submission disabled until their phases are implemented.
        </p>
      </Card>
    </AppShell>
  );
}
