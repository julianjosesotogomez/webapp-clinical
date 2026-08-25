import Link from "next/link";
import { Compass } from "lucide-react";

import { buttonVariants } from "@/shared/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <div className="flex max-w-md flex-col items-center gap-4 text-center">
        <span className="flex size-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
          <Compass className="size-6" />
        </span>

        <div>
          <h1 className="text-xl font-semibold text-foreground">Esta página no existe</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            El enlace puede estar mal escrito o apuntar a algo que ya se movió.
          </p>
        </div>

        <Link href="/dashboard/leads" className={buttonVariants()}>
          Ir al panel
        </Link>
      </div>
    </main>
  );
}
