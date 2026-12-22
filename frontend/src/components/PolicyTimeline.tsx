import React from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";

const MILESTONES = [
  {
    date: "Dic 2023",
    dateTime: "2023-12",
    norm: "RG 5466/2023",
    url: "https://www.argentina.gob.ar/normativa/nacional/resoluci%C3%B3n-5466-2023-395637/texto",
    title: "Eliminación de SIRA y licencias no automáticas",
    description:
      "Se reemplazó el Sistema de Importaciones de la República Argentina (SIRA), que requería aprobación previa, por el Sistema Estadístico de Importaciones (SEDI), de carácter informativo, y se eliminaron las licencias de importación.",
  },
  {
    date: "Feb 2024",
    dateTime: "2024-02",
    norm: "Resolución 49/2024",
    url: "https://www.argentina.gob.ar/noticias/el-gobierno-elimina-un-tramite-de-importacion-que-generaba-costos-por-usd-5-millones-y-un",
    title: "Fin de las trabas técnicas para textiles y calzado",
    description:
      "Eliminó la DJCP (Declaración Jurada de Composición de Producto) y la obligación de controles de etiquetado en aduana antes de nacionalizar la mercadería.",
  },
  {
    date: "Abr 2024",
    dateTime: "2024-04",
    norm: "Resolución 154/2024",
    url: "https://www.cda.org.ar/detalle_noticia.php?id=41377",
    title: "Fin del canal rojo para productos con antidumping",
    description:
      "Al pasar a control aleatorio por análisis de riesgo, bajó drásticamente el tiempo y el costo de despacho en aduana.",
  },
  {
    date: "Dic 2024",
    dateTime: "2024-12",
    norm: "RG 5608/2024 (ARCA)",
    url: "https://www.argentina.gob.ar/normativa/nacional/resoluci%C3%B3n-5608-2024-406708/texto",
    title: "Régimen de Courier más flexible",
    description:
      "Simplificó los requisitos aduaneros para pequeños envíos desde el exterior, facilitando la compra directa de indumentaria y calzado al por menor.",
  },
  {
    date: "Mar 2025",
    dateTime: "2025-03",
    norm: "Decreto 236/2025",
    url: "https://www.argentina.gob.ar/normativa/nacional/norma-411052/texto",
    title: "Baja de aranceles de importación",
    description:
      "Redujo el Derecho de Importación Extrazona en el Mercosur para ropa, calzado, telas e hilados, bajando el costo de importar bienes terminados e insumos.",
  },
];

export function PolicyTimeline() {
  return (
    <section
      id="hitos"
      aria-labelledby="hitos-titulo"
      className="grid scroll-mt-20 gap-8 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:grid-cols-3 lg:gap-12"
    >
      <div>
        <h2 id="hitos-titulo" className="text-2xl font-bold tracking-tight text-slate-900">
          Las medidas de simplificación y apertura comercial
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          En conjunto, las medidas tuvieron dos etapas: primero se eliminaron trabas administrativas para importar,
          entre fines de 2023 y 2024, y luego, en marzo de 2025, se redujeron los aranceles.
        </p>
        <p className="mt-4 text-xs leading-relaxed text-slate-500">
          Fuente: Informe sectorial 2026, Club de Economía · UADE.
        </p>
        <Link href="/impacto-hitos" className="mt-5 inline-block text-sm font-semibold text-navy hover:underline">
          Ver qué cambió en la industria →
        </Link>
      </div>

      <ol className="lg:col-span-2">
        {MILESTONES.map((m, i) => (
          <li key={m.norm} className="relative pb-8 pl-8 last:pb-0">
            {i < MILESTONES.length - 1 && (
              <span aria-hidden="true" className="absolute bottom-0 left-[5px] top-2 w-0.5 bg-navy" />
            )}
            <span aria-hidden="true" className="absolute left-0 top-1 h-3 w-3 rounded-full bg-navy" />
            <p className="text-sm font-semibold leading-5 text-navy">
              <time dateTime={m.dateTime}>{m.date}</time>
              {" · "}
              <a
                href={m.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline decoration-navy/30 underline-offset-2 hover:decoration-navy"
              >
                {m.norm}
                <ExternalLink aria-hidden="true" className="h-3 w-3" />
                <span className="sr-only">(se abre en otra pestaña)</span>
              </a>
            </p>
            <h3 className="mt-1 text-base font-semibold text-slate-900">{m.title}</h3>
            <p className="mt-1 max-w-prose text-sm leading-relaxed text-slate-600">{m.description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
