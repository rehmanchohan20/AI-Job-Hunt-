"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { api } from "@/lib/api";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type Match = {
  id: string;
  matchScore: number;
  fitCategory: string;
  matchedSkills: string[];
  missingSkills: string[];
  aiReason: string;
  job: {
    id: string;
    title: string;
    company: string;
    location?: string;
  };
};

export default function MatchesPage() {
  const { data, error } = useQuery<Match[]>({
    queryKey: ["matches"],
    queryFn: () => api.matches() as Promise<Match[]>
  });

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Matches</h1>
        <p className="text-sm text-muted">AI scorecards generated from your active resume and job descriptions.</p>
      </div>

      {error && <p className="mb-4 text-sm text-danger">{error instanceof Error ? error.message : "Could not load matches"}</p>}

      <section className="grid gap-4">
        {data?.map((match) => (
          <Card key={match.id} className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Sparkles size={18} className="text-primary" />
                <CardTitle>{match.job.title}</CardTitle>
                <Badge className="border-teal-200 bg-teal-50 text-primary">{match.matchScore}%</Badge>
                <Badge>{match.fitCategory}</Badge>
              </div>
              <p className="mt-1 text-sm text-muted">
                {match.job.company} · {match.job.location || "Location not set"}
              </p>
              <p className="mt-3 text-sm">{match.aiReason}</p>
              <p className="mt-2 text-xs text-muted">Matched: {match.matchedSkills.join(", ") || "None detected"}</p>
            </div>
            <Link
              href={`/jobs/${match.job.id}`}
              className={cn(
                "inline-flex min-h-10 items-center justify-center rounded-md border border-border bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50"
              )}
            >
              Review
            </Link>
          </Card>
        ))}
        {data?.length === 0 && <p className="text-sm text-muted">No matches generated yet.</p>}
      </section>
    </AppShell>
  );
}
