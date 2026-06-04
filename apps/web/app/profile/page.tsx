"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Save } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type ProfileResponse = {
  fullName: string;
  email: string;
  phone?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  currentLocation?: string;
  currentRole?: string;
  yearsOfExperience?: number;
  profile?: {
    targetRoles: string[];
    targetLocations: string[];
    noticePeriod?: string;
    visaStatus?: string;
    defaultCoverLetterTone?: string;
  };
};

export default function ProfilePage() {
  const queryClient = useQueryClient();
  const { data, error } = useQuery<ProfileResponse>({
    queryKey: ["profile"],
    queryFn: () => api.profile() as Promise<ProfileResponse>
  });
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    linkedinUrl: "",
    githubUrl: "",
    currentLocation: "",
    currentRole: "",
    yearsOfExperience: 1,
    targetRoles: "",
    targetLocations: "",
    noticePeriod: "",
    visaStatus: "",
    defaultCoverLetterTone: "professional"
  });

  useEffect(() => {
    if (!data) return;
    setForm({
      fullName: data.fullName ?? "",
      phone: data.phone ?? "",
      linkedinUrl: data.linkedinUrl ?? "",
      githubUrl: data.githubUrl ?? "",
      currentLocation: data.currentLocation ?? "",
      currentRole: data.currentRole ?? "",
      yearsOfExperience: data.yearsOfExperience ?? 1,
      targetRoles: data.profile?.targetRoles?.join("\n") ?? "",
      targetLocations: data.profile?.targetLocations?.join("\n") ?? "",
      noticePeriod: data.profile?.noticePeriod ?? "",
      visaStatus: data.profile?.visaStatus ?? "",
      defaultCoverLetterTone: data.profile?.defaultCoverLetterTone ?? "professional"
    });
  }, [data]);

  const save = useMutation({
    mutationFn: () =>
      api.updateProfile({
        ...form,
        targetRoles: form.targetRoles.split(/\r?\n/).map((item) => item.trim()).filter(Boolean),
        targetLocations: form.targetLocations.split(/\r?\n/).map((item) => item.trim()).filter(Boolean)
      }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["profile"] })
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    save.mutate();
  }

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Profile</h1>
        <p className="text-sm text-muted">Reusable candidate details for matching and document generation.</p>
      </div>

      {error && <p className="mb-4 text-sm text-danger">{error instanceof Error ? error.message : "Could not load profile"}</p>}

      <Card>
        <CardTitle>Candidate Details</CardTitle>
        <form className="mt-4 grid gap-4" onSubmit={onSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <Input placeholder="Full name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            <Input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <Input placeholder="LinkedIn URL" value={form.linkedinUrl} onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })} />
            <Input placeholder="GitHub URL" value={form.githubUrl} onChange={(e) => setForm({ ...form, githubUrl: e.target.value })} />
            <Input placeholder="Current location" value={form.currentLocation} onChange={(e) => setForm({ ...form, currentLocation: e.target.value })} />
            <Input placeholder="Current role" value={form.currentRole} onChange={(e) => setForm({ ...form, currentRole: e.target.value })} />
            <Input
              placeholder="Years of experience"
              type="number"
              step="0.5"
              value={form.yearsOfExperience}
              onChange={(e) => setForm({ ...form, yearsOfExperience: Number(e.target.value) })}
            />
            <Input placeholder="Notice period" value={form.noticePeriod} onChange={(e) => setForm({ ...form, noticePeriod: e.target.value })} />
          </div>
          <Input placeholder="Visa status" value={form.visaStatus} onChange={(e) => setForm({ ...form, visaStatus: e.target.value })} />
          <Textarea rows={6} placeholder="Target roles, one per line" value={form.targetRoles} onChange={(e) => setForm({ ...form, targetRoles: e.target.value })} />
          <Textarea rows={6} placeholder="Target locations, one per line" value={form.targetLocations} onChange={(e) => setForm({ ...form, targetLocations: e.target.value })} />
          {save.error && <p className="text-sm text-danger">{save.error.message}</p>}
          <Button disabled={save.isPending}>
            <Save size={18} />
            {save.isPending ? "Saving" : "Save Profile"}
          </Button>
        </form>
      </Card>
    </AppShell>
  );
}
