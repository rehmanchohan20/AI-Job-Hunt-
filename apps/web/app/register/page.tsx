"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { api, setSession } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const schema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(10),
  currentLocation: z.string().min(2).optional(),
  currentRole: z.string().min(2).optional(),
  yearsOfExperience: z.coerce.number().min(0).optional()
});

type RegisterForm = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<RegisterForm>({
    resolver: zodResolver(schema),
    defaultValues: {
      currentLocation: "Karachi, Pakistan",
      currentRole: "Java Backend Developer",
      yearsOfExperience: 1
    }
  });

  async function onSubmit(values: RegisterForm) {
    setError(null);
    try {
      const session = await api.register(values);
      setSession(session);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <Card className="w-full max-w-lg">
        <CardTitle className="mb-1">Create account</CardTitle>
        <p className="mb-6 text-sm text-muted">Default Java backend targets are created automatically.</p>
        <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
          <Input placeholder="Full name" {...register("fullName")} />
          {errors.fullName && <p className="text-xs text-danger">{errors.fullName.message}</p>}
          <Input placeholder="Email" type="email" {...register("email")} />
          {errors.email && <p className="text-xs text-danger">{errors.email.message}</p>}
          <Input placeholder="Password" type="password" {...register("password")} />
          {errors.password && <p className="text-xs text-danger">{errors.password.message}</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Input placeholder="Current location" {...register("currentLocation")} />
            <Input placeholder="Current role" {...register("currentRole")} />
          </div>
          <Input placeholder="Years of experience" type="number" step="0.5" {...register("yearsOfExperience")} />
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button disabled={isSubmitting}>
            <UserPlus size={18} />
            {isSubmitting ? "Creating account" : "Create account"}
          </Button>
        </form>
        <p className="mt-5 text-sm text-muted">
          Already registered?{" "}
          <Link className="font-semibold text-primary" href="/login">
            Sign in
          </Link>
        </p>
      </Card>
    </main>
  );
}
