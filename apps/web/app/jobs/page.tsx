"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BriefcaseBusiness, Plus } from "lucide-react";
import { FormEvent, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type Job = {
  id: string;
  title: string;
  company: string;
  location?: string;
  country?: string;
  source?: string;
  status: string;
  jobMatches?: Array<{ matchScore: number; fitCategory: string }>;
};

export default function JobsPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    title: "",
    company: "",
    location: "",
    country: "",
    applicationUrl: "",
    description: ""
  });
  const { data, error } = useQuery<Job[]>({
    queryKey: ["jobs"],
    queryFn: () => api.jobs() as Promise<Job[]>
  });
  const create = useMutation({
    mutationFn: () =>
      api.createJob({
        ...form,
        source: "Manual Paste",
        applicationUrl: form.applicationUrl || undefined
      }),
    onSuccess: () => {
      setForm({ title: "", company: "", location: "", country: "", applicationUrl: "", description: "" });
      void queryClient.invalidateQueries({ queryKey: ["jobs"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    }
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    create.mutate();
  }

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Jobs</h1>
        <p className="text-sm text-muted">Paste job descriptions for Phase 1 matching and document generation.</p>
      </div>

      <Card className="mb-6">
        <CardTitle>Add Manual Job</CardTitle>
        <form className="mt-4 grid gap-4" onSubmit={onSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <Input placeholder="Job title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <Input placeholder="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
            <Input placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            <Input placeholder="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
          </div>
          <Input
            placeholder="Application URL"
            value={form.applicationUrl}
            onChange={(e) => setForm({ ...form, applicationUrl: e.target.value })}
          />
          <Textarea
            minLength={40}
            rows={9}
            placeholder="Paste job description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          {create.error && <p className="text-sm text-danger">{create.error.message}</p>}
          <Button disabled={create.isPending || !form.title || !form.company || form.description.length < 40}>
            <Plus size={18} />
            {create.isPending ? "Adding job" : "Add job"}
          </Button>
        </form>
      </Card>

      {error && <p className="mb-4 text-sm text-danger">{error instanceof Error ? error.message : "Could not load jobs"}</p>}

      <section className="grid gap-4">
        {data?.map((job) => (
          <Card key={job.id} className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <BriefcaseBusiness size={18} className="text-primary" />
                <CardTitle>{job.title}</CardTitle>
                <Badge>{job.status}</Badge>
                {job.jobMatches?.[0] && <Badge>{job.jobMatches[0].matchScore}%</Badge>}
              </div>
              <p className="mt-1 text-sm text-muted">
                {job.company} · {job.location || job.country || "Location not set"} · {job.source || "Manual"}
              </p>
            </div>
            <Link
              href={`/jobs/${job.id}`}
              className={cn(
                "inline-flex min-h-10 items-center justify-center rounded-md border border-border bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50"
              )}
            >
              Open
            </Link>
          </Card>
        ))}
        {data?.length === 0 && <p className="text-sm text-muted">No jobs added yet.</p>}
      </section>
    </AppShell>
  );
}
