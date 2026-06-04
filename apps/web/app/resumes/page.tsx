"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileUp, Star } from "lucide-react";
import { FormEvent, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

type Resume = {
  id: string;
  fileName: string;
  versionName?: string;
  fileType: string;
  isActive: boolean;
  createdAt: string;
};

export default function ResumesPage() {
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [versionName, setVersionName] = useState("");
  const { data, error } = useQuery<Resume[]>({
    queryKey: ["resumes"],
    queryFn: () => api.resumes() as Promise<Resume[]>
  });
  const upload = useMutation({
    mutationFn: () => {
      if (!file) throw new Error("Choose a resume file first.");
      const form = new FormData();
      form.append("file", file);
      if (versionName) form.append("versionName", versionName);
      return api.uploadResume(form);
    },
    onSuccess: () => {
      setFile(null);
      setVersionName("");
      void queryClient.invalidateQueries({ queryKey: ["resumes"] });
    }
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    upload.mutate();
  }

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Resumes</h1>
        <p className="text-sm text-muted">Upload a master resume before matching jobs or generating documents.</p>
      </div>

      <Card className="mb-6">
        <CardTitle>Upload Master Resume</CardTitle>
        <form className="mt-4 grid gap-4 md:grid-cols-[1fr_220px_auto]" onSubmit={onSubmit}>
          <Input
            type="file"
            accept=".pdf,.docx,.txt"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          />
          <Input placeholder="Version name" value={versionName} onChange={(event) => setVersionName(event.target.value)} />
          <Button disabled={upload.isPending}>
            <FileUp size={18} />
            {upload.isPending ? "Uploading" : "Upload"}
          </Button>
        </form>
        {upload.error && <p className="mt-3 text-sm text-danger">{upload.error.message}</p>}
      </Card>

      {error && <p className="mb-4 text-sm text-danger">{error instanceof Error ? error.message : "Could not load resumes"}</p>}

      <section className="grid gap-4">
        {data?.map((resume) => (
          <Card key={resume.id} className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle>{resume.versionName || resume.fileName}</CardTitle>
                {resume.isActive && (
                  <Badge className="border-teal-200 bg-teal-50 text-primary">
                    <Star size={12} /> Active
                  </Badge>
                )}
              </div>
              <p className="mt-1 text-sm text-muted">
                {resume.fileName} · {resume.fileType}
              </p>
            </div>
            <Link
              href={`/resumes/${resume.id}`}
              className={cn(
                "inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-border bg-white px-4 py-2 text-sm font-semibold text-foreground transition hover:bg-slate-50"
              )}
            >
              Preview
            </Link>
          </Card>
        ))}
        {data?.length === 0 && <p className="text-sm text-muted">No resumes uploaded yet.</p>}
      </section>
    </AppShell>
  );
}
