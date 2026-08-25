import { Activity, ShieldCheck, Stethoscope, Users } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { HeroMedia } from "@/shared/components/hero-media";
import { LoginForm } from "@/modules/auth/components/login-form";
import { productName, productTagline } from "@/shared/brand";

const loginMedia = {
  src: "/media/hero.mp4",
  alt: "Entorno clínico profesional",
};

const highlights = [
  { icon: Activity, text: "Revisa y valida los planes sugeridos por el agente" },
  { icon: Users, text: "Convierte leads en pacientes con su historia clínica" },
  { icon: ShieldCheck, text: "Datos protegidos — Habeas Data (Ley 1581)" },
];

export default function LoginPage() {
  return (
    <main className="flex flex-1">
      {/* Brand panel — hidden on phones, shown from tablet up. Flex children
          stretch to the row's full height, so the video fills its half. */}
      <section className="relative isolate hidden w-1/2 flex-col justify-between overflow-hidden p-10 md:flex lg:p-12">
        <HeroMedia media={loginMedia} />

        <div className="relative z-10 flex items-center gap-2 text-primary-foreground [text-shadow:0_1px_10px_rgb(0_0_0_/_0.35)]">
          <span className="flex size-9 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25 backdrop-blur-sm">
            <Stethoscope className="size-5" />
          </span>
          <span className="text-sm font-semibold tracking-[0.2em] uppercase">
            {productName}
          </span>
        </div>

        <div className="relative z-10 max-w-md [text-shadow:0_1px_10px_rgb(0_0_0_/_0.35)]">
          <h1 className="text-3xl font-semibold tracking-tight text-primary-foreground">
            {productTagline}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-white/80">
            Revisa los leads capturados, valida la sugerencia del agente y decide
            el plan de cada paciente en un solo lugar.
          </p>

          <ul className="mt-8 flex flex-col gap-3">
            {highlights.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-white/90">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/20">
                  <Icon className="size-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Login form — always visible, centered in its half (full width on phones). */}
      <section className="flex w-full items-center justify-center bg-background p-6 md:w-1/2">
        <div className="w-full max-w-sm">
          {/* Brand mark above the card — the only brand cue on phones (no panel there). */}
          <div className="mb-6 flex items-center justify-center gap-2 md:justify-start">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Stethoscope className="size-5" />
            </span>
            <span className="text-sm font-semibold tracking-[0.2em] text-foreground uppercase">
              {productName}
            </span>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Ingresa a tu cuenta</CardTitle>
              <CardDescription>Acceso exclusivo para personal médico.</CardDescription>
            </CardHeader>
            <CardContent>
              <LoginForm />
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}
