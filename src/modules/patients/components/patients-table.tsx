import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import type { Gender } from "@/modules/leads/types";
import type { Patient } from "@/modules/patients/types";

const GENDER_LABELS: Record<Gender, string> = {
  male: "Masculino",
  female: "Femenino",
  other: "Otro",
  not_specified: "No especificado",
};

const dateFormatter = new Intl.DateTimeFormat("es-CO", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

export function PatientsTable({ patients }: { patients: Patient[] }) {
  return (
    <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40">
            <TableHead>Nombre</TableHead>
            <TableHead>Documento</TableHead>
            <TableHead>Contacto</TableHead>
            <TableHead>Género</TableHead>
            <TableHead>Creado</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {patients.map((patient) => (
            <TableRow key={patient.id}>
              <TableCell className="font-medium text-foreground">
                {patient.firstName} {patient.lastName}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {patient.idNumber ?? "—"}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {patient.email ?? patient.phone ?? "—"}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {GENDER_LABELS[patient.gender]}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {dateFormatter.format(new Date(patient.createdAt))}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
