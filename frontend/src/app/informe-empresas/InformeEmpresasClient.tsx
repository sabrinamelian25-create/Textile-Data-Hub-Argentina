"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check, Download, ExternalLink, Printer } from "lucide-react";
import { apiFetch, formatDateShort } from "@/lib/api";
import type { CompaniesListResponse, CompanyDetail, IndustryTaxonomy } from "@/lib/types";

const UNKNOWN = "UNKNOWN";
const DIMENSION_ORDER = ["SIZE", "ORIGIN", "PRODUCTION_MODEL", "CHAIN_POSITION"];

/** Los textos del registro usan el código interno; el informe muestra su etiqueta. */
function readable(text: string): string {
  return text.replace(/\bUNKNOWN\b/g, "«No determinado»");
}

function valuesFor(company: CompanyDetail, dimension: string): string[] {
  switch (dimension) {
    case "SIZE":
      return [company.company_size];
    case "ORIGIN":
      return [company.company_origin];
    case "PRODUCTION_MODEL":
      return [company.production_model];
    default:
      return company.chain_positions.length > 0 ? company.chain_positions : [UNKNOWN];
  }
}

function currentEvidence(company: CompanyDetail) {
  return company.classification_history
    .filter((h) => h.audit_status === "VERIFIED" && !h.valid_to)
    .sort((a, b) => DIMENSION_ORDER.indexOf(a.dimension) - DIMENSION_ORDER.indexOf(b.dimension));
}

function downloadCsv(companies: CompanyDetail[]) {
  const rows = [
    ["Razón social", "Marca", "CUIT", "Tamaño", "Origen", "Modelo productivo", "Posición en la cadena", "Notas"],
    ...companies.map((c) => [
      c.legal_name,
      c.brand_name ?? "",
      c.cuit ?? "",
      c.company_size_label,
      c.company_origin_label,
      c.production_model_label,
      c.chain_position_labels.join(", "),
      readable(c.notes ?? ""),
    ]),
  ];
  // BOM y punto y coma: Excel en español abre el archivo con acentos y columnas correctas.
  const csv = "\uFEFF" + rows.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "informe-empresas-textiles.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function InformeEmpresasClient() {
  const [companies, setCompanies] = useState<CompanyDetail[] | null>(null);
  const [taxonomy, setTaxonomy] = useState<IndustryTaxonomy | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [tax, list] = await Promise.all([
          apiFetch<IndustryTaxonomy>("/api/industry-structure/taxonomy"),
          apiFetch<CompaniesListResponse>("/api/industry-structure/companies"),
        ]);
        const details = await Promise.all(
          list.items.map((c) => apiFetch<CompanyDetail>(`/api/industry-structure/companies/${c.company_id}`))
        );
        if (cancelled) return;
        setTaxonomy(tax);
        setCompanies(details.sort((a, b) => a.legal_name.localeCompare(b.legal_name, "es")));
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const distributions = useMemo(() => {
    if (!companies || !taxonomy) return [];
    return DIMENSION_ORDER.flatMap((key) => {
      const dim = taxonomy.dimensions.find((d) => d.key === key);
      if (!dim) return [];
      const options = dim.options
        .map((o) => ({
          code: o.code,
          label: o.label,
          count: companies.filter((c) => valuesFor(c, key).includes(o.code)).length,
        }))
        .filter((o) => o.code !== UNKNOWN || o.count > 0);
      return [{ key, name: dim.name, options }];
    });
  }, [companies, taxonomy]);

  if (failed) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-crimson" role="alert">
        No se pudo cargar el registro de empresas. Recargá la página para intentarlo de nuevo.
      </div>
    );
  }
  if (!companies || !taxonomy) {
    return <p className="py-16 text-center text-sm text-slate-600">Cargando el informe de empresas…</p>;
  }

  const total = companies.length;
  const countOf = (key: string, code: string) =>
    companies.filter((c) => valuesFor(c, key).includes(code)).length;
  const updatedAt = companies
    .map((c) => c.updated_at ?? "")
    .sort()
    .at(-1);
  const stages = distributions.find((d) => d.key === "CHAIN_POSITION")?.options ?? [];
  const topStage = [...stages].filter((s) => s.code !== UNKNOWN).sort((a, b) => b.count - a.count)[0];
  const emptyStages = stages.filter((s) => s.count === 0).map((s) => s.label);
  const dimensionName = (key: string) => taxonomy.dimensions.find((d) => d.key === key)?.name ?? key;

  const findings = [
    {
      value: countOf("ORIGIN", "NATIONAL"),
      text: "tienen origen nacional según el registro.",
    },
    {
      value: countOf("PRODUCTION_MODEL", "LOCAL_PRIMARY"),
      text: "producen principalmente en el país.",
    },
    ...(topStage
      ? [{ value: topStage.count, text: `participan en ${topStage.label.toLowerCase()}, el eslabón más frecuente.` }]
      : []),
    {
      value: countOf("SIZE", UNKNOWN),
      text: "no tienen un tamaño determinado por falta de constancia oficial.",
    },
  ];

  return (
    <article className="mx-auto max-w-5xl space-y-12 print:max-w-none print:space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-5 border-b-2 border-navy pb-6">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Informe de empresas textiles</h1>
          <p className="mt-2 text-base leading-relaxed text-slate-600">
            Quiénes son, qué hacen y qué está documentado sobre las {total} firmas del registro. Este informe trata
            solo de empresas; no incluye series económicas del sector.
          </p>
          {updatedAt && (
            <p className="mt-2 text-sm text-slate-500">Registro actualizado al {formatDateShort(updatedAt)}</p>
          )}
        </div>
        {total > 0 && (
          <div className="flex flex-wrap gap-2 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy/90"
            >
              <Printer className="h-4 w-4" aria-hidden />
              Imprimir o guardar PDF
            </button>
            <button
              type="button"
              onClick={() => downloadCsv(companies)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:border-navy hover:text-navy"
            >
              <Download className="h-4 w-4" aria-hidden />
              Descargar CSV
            </button>
          </div>
        )}
      </header>

      {total === 0 ? (
        <p className="text-sm text-slate-600">
          Todavía no hay empresas en el registro.{" "}
          <Link href="/estructura-industria" className="font-semibold text-navy underline">
            Registrar una firma
          </Link>
        </p>
      ) : (
        <>
          <section aria-labelledby="resumen">
            <h2 id="resumen" className="text-xl font-semibold text-slate-900">
              Resumen
            </h2>
            <ul className="mt-4 grid gap-x-10 gap-y-4 sm:grid-cols-2">
              {findings.map((f) => (
                <li key={f.text} className="flex items-baseline gap-4 border-t border-slate-200 pt-3">
                  <span className="shrink-0 whitespace-nowrap text-2xl font-bold tabular-nums text-navy">
                    {f.value} <span className="text-sm font-medium text-slate-500">de {total}</span>
                  </span>
                  <span className="text-sm leading-relaxed text-slate-700">{f.text}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 max-w-3xl text-sm leading-relaxed text-slate-600">
              Son las firmas cargadas en el registro, no una muestra representativa: estas proporciones no se pueden
              extender al conjunto de la industria.
            </p>
          </section>

          <section aria-labelledby="cadena">
            <h2 id="cadena" className="text-xl font-semibold text-slate-900">
              Qué hace cada empresa en la cadena
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Una firma puede ocupar varios eslabones.
              {emptyStages.length > 0 && ` Sin empresas registradas: ${emptyStages.join(", ")}.`}
            </p>
            <div className="relative mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-white">
              <table className="w-full min-w-[680px] text-sm print:min-w-0 print:text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-700">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-left font-semibold">
                      Empresa
                    </th>
                    {stages.map((s) => (
                      <th key={s.code} scope="col" className="px-2 py-3 text-center font-semibold">
                        {s.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {companies.map((c) => (
                    <tr key={c.company_id}>
                      <th scope="row" className="px-4 py-2.5 text-left font-medium text-slate-900">
                        <a href={`#empresa-${c.company_id}`} className="hover:text-navy hover:underline">
                          {c.legal_name}
                        </a>
                      </th>
                      {stages.map((s) => {
                        const present = valuesFor(c, "CHAIN_POSITION").includes(s.code);
                        return (
                          <td key={s.code} className="px-2 py-2.5 text-center">
                            {present && <Check className="mx-auto h-4 w-4 text-teal" strokeWidth={3} aria-hidden />}
                            <span className="sr-only">{present ? "Sí" : "No"}</span>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
                <tfoot className="border-t border-slate-200 bg-slate-50 font-semibold text-slate-800">
                  <tr>
                    <th scope="row" className="px-4 py-2.5 text-left">
                      Total de empresas
                    </th>
                    {stages.map((s) => (
                      <td key={s.code} className="px-2 py-2.5 text-center tabular-nums">
                        {s.count}
                      </td>
                    ))}
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          <section aria-labelledby="composicion" className="break-inside-avoid">
            <h2 id="composicion" className="text-xl font-semibold text-slate-900">
              Tamaño, origen y modelo productivo
            </h2>
            <div className="mt-4 grid gap-8 md:grid-cols-3">
              {distributions
                .filter((d) => d.key !== "CHAIN_POSITION")
                .map((d) => (
                  <div key={d.key} className="break-inside-avoid">
                    <h3 className="text-sm font-semibold text-slate-900">{d.name}</h3>
                    <dl className="mt-3 space-y-3">
                      {d.options.map((o) => (
                        <div key={o.code}>
                          <div className="flex items-baseline justify-between gap-3 text-sm">
                            <dt className="text-slate-700">{o.label}</dt>
                            <dd className="font-semibold tabular-nums text-slate-900">{o.count}</dd>
                          </div>
                          <div className="mt-1 h-1.5 rounded-full bg-slate-200" aria-hidden>
                            <div
                              className={`h-full rounded-full [print-color-adjust:exact] ${
                                o.code === UNKNOWN ? "bg-slate-400" : "bg-navy"
                              }`}
                              style={{ width: `${(o.count / total) * 100}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
            </div>
          </section>

          <section aria-labelledby="fichas" className="print:break-before-page">
            <h2 id="fichas" className="text-xl font-semibold text-slate-900">
              Ficha de cada empresa
            </h2>
            <div className="mt-4 space-y-6">
              {companies.map((c) => (
                <section
                  key={c.company_id}
                  id={`empresa-${c.company_id}`}
                  aria-labelledby={`nombre-${c.company_id}`}
                  className="break-inside-avoid scroll-mt-24 rounded-lg border border-slate-200 bg-white p-5 sm:p-6"
                >
                  <h3 id={`nombre-${c.company_id}`} className="text-lg font-semibold text-slate-900">
                    {c.legal_name}
                  </h3>
                  {(c.brand_name || c.cuit) && (
                    <p className="text-sm text-slate-500">
                      {[c.brand_name && `Marca: ${c.brand_name}`, c.cuit && `CUIT ${c.cuit}`]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  )}
                  {c.notes && (
                    <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-700">{readable(c.notes)}</p>
                  )}
                  <dl className="mt-4 grid gap-4 border-y border-slate-100 py-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                    {[
                      ["SIZE", c.company_size_label],
                      ["ORIGIN", c.company_origin_label],
                      ["PRODUCTION_MODEL", c.production_model_label],
                      ["CHAIN_POSITION", c.chain_position_labels.join(", ") || "No determinado"],
                    ].map(([key, label]) => (
                      <div key={key}>
                        <dt className="text-slate-500">{dimensionName(key)}</dt>
                        <dd className="mt-0.5 font-semibold text-slate-900">{label}</dd>
                      </div>
                    ))}
                  </dl>
                  <h4 className="mt-4 text-sm font-semibold text-slate-900">Evidencia registrada</h4>
                  {currentEvidence(c).length === 0 ? (
                    <p className="mt-2 text-sm text-slate-600">Sin evidencia oficial cargada.</p>
                  ) : (
                    <ul className="mt-2 space-y-3">
                      {currentEvidence(c).map((h) => (
                        <li
                          key={h.history_id}
                          className="grid break-inside-avoid gap-x-5 gap-y-0.5 text-sm sm:grid-cols-[11rem_1fr]"
                        >
                          <span className="text-slate-600">
                            {dimensionName(h.dimension)}:{" "}
                            <span className="block font-medium text-slate-900">{h.classification_label}</span>
                          </span>
                          <span className="leading-relaxed text-slate-700">
                            {readable(h.evidence)}
                            {h.source_url && (
                              <>
                                {" "}
                                <a
                                  href={h.source_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-medium text-navy underline"
                                >
                                  {new URL(h.source_url).hostname.replace(/^www\./, "")}
                                  <ExternalLink className="h-3 w-3 print:hidden" aria-hidden />
                                </a>
                              </>
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>
          </section>

          <section aria-labelledby="alcance" className="break-inside-avoid border-t border-slate-200 pt-6">
            <h2 id="alcance" className="text-xl font-semibold text-slate-900">
              Alcance y límites
            </h2>
            <ul className="mt-3 max-w-3xl list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
              <li>
                «No determinado» significa que el registro no tiene constancia oficial suficiente. No se completa con
                prensa, redes sociales ni sitios comerciales.
              </li>
              <li>
                Los enlaces de evidencia pueden llevar a la sección general del organismo y no al documento puntual.
                Antes de citar un dato, conviene ubicar el documento original.
              </li>
              <li>El informe no incluye facturación, empleo ni volumen de producción por empresa.</li>
              <li>Si registraste firmas desde este navegador, también aparecen acá; otras personas no las ven.</li>
            </ul>
            <Link
              href="/estructura-industria"
              className="mt-5 inline-block text-sm font-semibold text-navy hover:underline print:hidden"
            >
              Filtrar empresas o agregar evidencia →
            </Link>
          </section>
        </>
      )}
    </article>
  );
}
