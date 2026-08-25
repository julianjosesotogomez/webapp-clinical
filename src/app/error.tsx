"use client";

import { useEffect } from "react";
import { TriangleAlert } from "lucide-react";

import { Button } from "@/shared/components/ui/button";

/**
 * Last line of defence for a render that throws. Without this the doctor gets Next's default
 * error screen, in English, with no way back.
 *
 * It deliberately says nothing about what failed: this boundary catches unexpected exceptions,
 * and anything a doctor can actually act on is already reported in place by the screen itself.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <div className="flex max-w-md flex-col items-center gap-4 text-center">
        <span className="flex size-12 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
          <TriangleAlert className="size-6" />
        </span>

        <div>
          <h1 className="text-xl font-semibold text-foreground">Algo salió mal</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            No pudimos mostrar esta pantalla. Vuelve a intentarlo; si sigue fallando, avisa al
            equipo técnico.
          </p>
        </div>

        {error.digest && (
          <p className="font-mono text-xs text-muted-foreground">Ref: {error.digest}</p>
        )}

        <Button onClick={reset}>Reintentar</Button>
      </div>
    </main>
  );
}
