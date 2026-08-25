"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { DashboardShell } from "@/shared/components/dashboard-shell";
import { useAuth } from "@/modules/auth/context/auth-context";

function FullScreen({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex flex-1 items-center justify-center bg-background p-6">
      <p className="text-sm text-muted-foreground">{children}</p>
    </main>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { status, user, logout } = useAuth();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [status, router]);

  if (status === "loading") {
    return <FullScreen>Cargando…</FullScreen>;
  }

  if (status === "unauthenticated") {
    return null; // redirecting to /login
  }

  // Authenticated but not a doctor → no access to the clinical console.
  // Case-insensitive: the role can arrive as "Doctor" (JWT claim / current-user)
  // or "doctor" (login response) depending on the source.
  if (user?.role?.toLowerCase() !== "doctor") {
    return (
      <FullScreen>
        Acceso restringido: esta sección es solo para personal médico.
      </FullScreen>
    );
  }

  return (
    <DashboardShell email={user.email} onLogout={() => logout()}>
      {children}
    </DashboardShell>
  );
}
