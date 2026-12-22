import type { Metadata } from "next";
import { InformeEmpresasClient } from "./InformeEmpresasClient";

export const metadata: Metadata = {
  title: "Informe de empresas textiles — DITA",
  description:
    "Informe dedicado a las empresas textiles y de indumentaria registradas en DITA: tamaño, origen del capital, modelo productivo, posición en la cadena y evidencia oficial de cada firma.",
};

export default function InformeEmpresasPage() {
  return <InformeEmpresasClient />;
}
