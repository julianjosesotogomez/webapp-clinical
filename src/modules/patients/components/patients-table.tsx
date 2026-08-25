import Link from "next/link";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { genderLabel } from "@/shared/clinical";
import { formatDate } from "@/shared/format";
import type { Patient } from "@/modules/patients/types";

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
              <TableCell className="font-medium">
                <Link
                  href={`/dashboard/patients/${patient.id}`}
                  className="text-foreground hover:text-primary hover:underline"
                >
                  {patient.firstName} {patient.lastName}
                </Link>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {patient.idNumber ?? "—"}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {patient.email ?? patient.phone ?? "—"}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {genderLabel(patient.gender)}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatDate(patient.createdAt)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
