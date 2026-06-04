"use client";

import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";

type ResumePreview = {
  id: string;
  fileName: string;
  versionName?: string;
  isActive: boolean;
  extractedText: string;
  parsedJson: unknown;
};

export default function ResumeDetailPage() {
  const params = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { data, error } = useQuery<ResumePreview>({
    queryKey: ["resume", params.id],
    queryFn: () => api.resumePreview(params.id) as Promise<ResumePreview>
  });
  const activate = useMutation({
    mutationFn: () => api.setActiveResume(params.id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["resume", params.id] });
      void queryClient.invalidateQueries({ queryKey: ["resumes"] });
    }
  });

  return (
    <AppShell>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{data?.versionName || data?.fileName || "Resume"}</h1>
          <p className="text-sm text-muted">{data?.fileName}</p>
        </div>
        <Button disabled={data?.isActive || activate.isPending} onClick={() => activate.mutate()}>
          <Star size={18} />
          {data?.isActive ? "Active" : "Set Active"}
        </Button>
      </div>

      {error && <p className="mb-4 text-sm text-danger">{error instanceof Error ? error.message : "Could not load resume"}</p>}

      <section className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardTitle>Extracted Text</CardTitle>
          <pre className="mt-4 max-h-[620px] overflow-auto whitespace-pre-wrap rounded-md bg-slate-50 p-4 text-sm text-foreground">
            {data?.extractedText}
          </pre>
        </Card>
        <Card>
          <CardTitle>Parsed Structure</CardTitle>
          <pre className="mt-4 max-h-[620px] overflow-auto whitespace-pre-wrap rounded-md bg-slate-50 p-4 text-sm text-foreground">
            {JSON.stringify(data?.parsedJson ?? {}, null, 2)}
          </pre>
        </Card>
      </section>
    </AppShell>
  );
}
