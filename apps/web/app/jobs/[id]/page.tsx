"use client";

import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FilePlus2, MailPlus, Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type JobDetail = {
  id: string;
  title: string;
  company: string;
  location?: string;
  description: string;
  applicationUrl?: string;
  jobMatches: Array<{
    id: string;
    matchScore: number;
    fitCategory: string;
    matchedSkills: string[];
    missingSkills: string[];
    aiReason: string;
    riskFlags: string[];
    suggestedResumeChanges: string[];
  }>;
  tailoredResumes: Array<{ id: string; atsScore: number; differenceReport: string[]; missingKeywords: string[] }>;
  coverLetters: Array<{ id: string; content: string }>;
};

export default function JobDetailPage() {
  const params = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { data, error } = useQuery<JobDetail>({
    queryKey: ["job", params.id],
    queryFn: () => api.job(params.id) as Promise<JobDetail>
  });
  const runMatch = useMutation({
    mutationFn: () => api.runMatch(params.id),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["job", params.id] })
  });
  const tailor = useMutation({
    mutationFn: () => api.tailorResume(params.id),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["job", params.id] })
  });
  const cover = useMutation({
    mutationFn: () => api.coverLetter(params.id),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["job", params.id] })
  });
  const match = data?.jobMatches?.[0];
  const tailoredResume = data?.tailoredResumes?.[0];
  const coverLetter = data?.coverLetters?.[0];

  return (
    <AppShell>
      <div className="mb-6 flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{data?.title || "Job"}</h1>
          <p className="text-sm text-muted">
            {data?.company} {data?.location ? `· ${data.location}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button disabled={runMatch.isPending} onClick={() => runMatch.mutate()}>
            <Sparkles size={18} />
            {runMatch.isPending ? "Matching" : "Run Match"}
          </Button>
          <Button variant="secondary" disabled={tailor.isPending} onClick={() => tailor.mutate()}>
            <FilePlus2 size={18} />
            {tailor.isPending ? "Generating" : "Tailor Resume"}
          </Button>
          <Button variant="secondary" disabled={cover.isPending} onClick={() => cover.mutate()}>
            <MailPlus size={18} />
            {cover.isPending ? "Generating" : "Cover Letter"}
          </Button>
        </div>
      </div>

      {error && <p className="mb-4 text-sm text-danger">{error instanceof Error ? error.message : "Could not load job"}</p>}
      {[runMatch.error, tailor.error, cover.error].filter(Boolean).map((err, index) => (
        <p key={index} className="mb-3 text-sm text-danger">
          {err instanceof Error ? err.message : "Action failed"}
        </p>
      ))}

      <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardTitle>Job Description</CardTitle>
          <pre className="mt-4 max-h-[760px] overflow-auto whitespace-pre-wrap rounded-md bg-slate-50 p-4 text-sm text-foreground">
            {data?.description}
          </pre>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardTitle>Match</CardTitle>
            {match ? (
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex flex-wrap gap-2">
                  <Badge className="border-teal-200 bg-teal-50 text-primary">{match.matchScore}%</Badge>
                  <Badge>{match.fitCategory}</Badge>
                </div>
                <p>{match.aiReason}</p>
                <p className="font-semibold">Matched skills</p>
                <p className="text-muted">{match.matchedSkills.join(", ") || "None detected"}</p>
                <p className="font-semibold">Missing skills</p>
                <p className="text-muted">{match.missingSkills.join(", ") || "None detected"}</p>
              </div>
            ) : (
              <p className="mt-4 text-sm text-muted">Run matching after uploading an active resume.</p>
            )}
          </Card>

          <Card>
            <CardTitle>Tailored Resume</CardTitle>
            {tailoredResume ? (
              <div className="mt-4 space-y-3 text-sm">
                <Badge>{tailoredResume.atsScore}% ATS</Badge>
                <p className="text-muted">{tailoredResume.differenceReport.join(" ")}</p>
                <p className="text-muted">Missing: {tailoredResume.missingKeywords.join(", ") || "None"}</p>
              </div>
            ) : (
              <p className="mt-4 text-sm text-muted">Generate a tailored resume after matching the job.</p>
            )}
          </Card>

          <Card>
            <CardTitle>Cover Letter</CardTitle>
            {coverLetter ? (
              <pre className="mt-4 whitespace-pre-wrap rounded-md bg-slate-50 p-4 text-sm">{coverLetter.content}</pre>
            ) : (
              <p className="mt-4 text-sm text-muted">Generate a concise cover letter for this job.</p>
            )}
          </Card>
        </div>
      </section>
    </AppShell>
  );
}
