import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import datos from "@/data/impacto_hitos.json";
import { MilestoneChart } from "@/components/MilestoneChart";

export const metadata: Metadata = {
  title: "¿Qué cambió en la industria textil después de los hitos? — DITA",
  description:
    "Empresas, empleo, importaciones y producción textil en Argentina antes y después de las medidas de apertura comercial, con fuentes oficiales y metodología.",
};

const AZUL = "#2a5f9e";
const OCRE = "#B45309";
const mes = (y: number, m: number) => y + (m - 0.5) / 12;

const HITOS = [
  { at: mes(2023, 12), label: "1" },
  { at: mes(2024, 2), label: "2" },
  { at: mes(2024, 4), label: "3" },
  { at: mes(2024, 12), label: "4" },
  { at: mes(2025, 3), label: "5" },
];
const ANIOS = [2023, 2024, 2025, 2026].map((y) => ({ at: y + 0.5, label: String(y) }));
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

const num = (v: number, d = 0) =>
  v.toLocaleString("es-AR", { minimumFractionDigits: d, maximumFractionDigits: d });
const pct = (a: number, b: number) => {
  const v = (b / a - 1) * 100;
  return `${v > 0 ? "+" : "−"}${num(Math.abs(v), 1)} %`;
};

const { empresas, empleo, importaciones, eneSep } = datos;

const sector = (r: { textil: number; confeccion: number }) => r.textil + r.confeccion;
const empresasDe = (anio: number) => empresas.find((e) => e.anio === anio)!;
const empleoDe = (periodo: string) => empleo.find((e) => e.periodo === periodo)!;
const eneNov = (anio: number, serie: "prendas_t" | "cadena_t") =>
  importaciones
    .filter((i) => i.mes.startsWith(String(anio)) && Number(i.mes.slice(5)) <= 11)
    .reduce((t, i) => t + i[serie], 0);
const prendasEneNov = (anio: number) => eneNov(anio, "prendas_t");
const cadenaEneNov = (anio: number) => eneNov(anio, "cadena_t");

const base = empleoDe("2023-T4");
const medio = empleoDe("2025-T1");
const ultimo = empleoDe("2026-T2");

const FUENTES = [
  {
    nombre: "Cantidad de empresas por rama, serie anual 1996-2024",
    quien: "Observatorio de Empleo y Dinámica Empresarial (OEDE), Secretaría de Trabajo, con datos de SIPA. Cuadros 3 y 7.",
    url: "https://www.argentina.gob.ar/sites/default/files/nacional_serie_empresas_2.xlsx",
  },
  {
    nombre: "Empleo asalariado registrado por rama, serie trimestral hasta el 2.º trimestre de 2026",
    quien: "OEDE, Secretaría de Trabajo, con datos de SIPA. Cuadros 2.1 y 4.",
    url: "https://www.argentina.gob.ar/sites/default/files/nacional_serie_empleo_trimestral_9.xlsx",
  },
  {
    nombre: "Importaciones mensuales por posición arancelaria, 2023 a noviembre de 2026",
    quien: "INDEC, base de comercio exterior ComEx.",
    url: "https://comex.indec.gob.ar/",
  },
  {
    nombre: "Índice de producción industrial (IPI) y precios al consumidor",
    quien: "INDEC, series ya publicadas en este sitio. El precio relativo de la ropa es un cálculo propio de DITA.",
    url: "/explorar",
  },
  {
    nombre: "Establecimientos registrados, diciembre de 2023 a marzo de 2026",
    quien:
      "Fundación Pro Tejer, Boletín económico sectorial de junio de 2026, con datos de la Superintendencia de Riesgos del Trabajo. Es una fuente secundaria y de una entidad que representa al sector.",
    url: "https://fundacionprotejer.org/wp-content/uploads/2026/08/06.26.-Boletin-Economico-Sectorial-Junio26.pdf",
  },
];

const th = "px-4 py-3 font-semibold";
const td = "px-4 py-3 text-right tabular-nums";

export default function ImpactoHitosPage() {
  const e23 = empresasDe(2023);
  const e24 = empresasDe(2024);
  const e15 = empresasDe(2015);
  const e21 = empresasDe(2021);

  const produccion = [
    ["Producción textil", eneSep.IPI_TEXTILES],
    ["Producción de prendas de vestir", eneSep.IPI_PRENDAS_VESTIR],
    ["Producción industrial, nivel general", eneSep.IPI_NIVEL_GENERAL_ORIG],
    ["Precio de la ropa frente a la inflación", eneSep.PRECIO_RELATIVO_INDUMENTARIA],
  ] as const;

  return (
    <article className="mx-auto max-w-4xl space-y-12">
      <header className="border-b-2 border-navy pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          ¿Qué cambió en la industria textil después de los hitos?
        </h1>
        <p className="mt-3 text-lg leading-relaxed text-slate-700">
          Hay menos empresas y menos empleo, y entra mucha más ropa importada. La caída empezó antes de que subieran las
          importaciones y se aceleró después de la baja de aranceles. Los datos muestran esa coincidencia, pero no
          alcanzan para probar que las medidas fueron la causa.
        </p>
        <a
          href="/data/impacto-hitos.csv"
          download
          className="mt-5 inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:border-navy hover:text-navy"
        >
          <Download className="h-4 w-4" aria-hidden />
          Descargar los datos (CSV)
        </a>
      </header>

      <section aria-labelledby="hitos">
        <h2 id="hitos" className="text-xl font-semibold text-slate-900">
          Los hitos analizados
        </h2>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-slate-700">
          <li>Diciembre de 2023: fin de SIRA y de las licencias no automáticas.</li>
          <li>Febrero de 2024: fin de las trabas técnicas para textiles y calzado.</li>
          <li>Abril de 2024: fin del canal rojo para productos con antidumping.</li>
          <li>Diciembre de 2024: régimen de courier más flexible.</li>
          <li>Marzo de 2025: baja de aranceles de importación.</li>
        </ol>
        <p className="mt-3 text-sm text-slate-600">
          Los números identifican cada hito en los gráficos.{" "}
          <Link href="/#hitos" className="font-medium text-navy underline">
            Ver las normas
          </Link>
        </p>
      </section>

      <section aria-labelledby="empresas">
        <h2 id="empresas" className="text-xl font-semibold text-slate-900">
          La cantidad de empresas bajó
        </h2>
        <p className="mt-2 leading-relaxed text-slate-700">
          En 2024 hubo {num(sector(e24))} empresas textiles y de confección con empleados registrados,{" "}
          {num(sector(e23) - sector(e24))} menos que en 2023 ({pct(sector(e23), sector(e24))}). En toda la economía la
          baja fue parecida: {pct(e23.total, e24.total)}. El sector ya venía de perder empresas entre 2015 y 2021 (
          {pct(sector(e15), sector(e21))}) y se había recuperado en parte en 2022 y 2023.
        </p>
        <div className="mt-5 rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
          <h3 className="mb-3 text-sm font-semibold text-slate-900">Empresas con empleo registrado, por año</h3>
          <MilestoneChart
            label={`Empresas por año entre 2015 y 2024. Productos textiles: de ${num(e15.textil)} a ${num(e24.textil)}. Confecciones: de ${num(e15.confeccion)} a ${num(e24.confeccion)}.`}
            x={empresas.map((e) => e.anio)}
            xLabels={empresas.map((e) => String(e.anio))}
            ticks={empresas.map((e) => ({ at: e.anio, label: String(e.anio) }))}
            yTicks={[0, 1000, 2000, 3000, 4000]}
            series={[
              { name: "Productos textiles", color: AZUL, values: empresas.map((e) => e.textil) },
              { name: "Confecciones", color: OCRE, values: empresas.map((e) => e.confeccion) },
            ]}
            milestones={[]}
          />
          <p className="mt-2 text-xs text-slate-600">
            Fuente: OEDE, con datos de SIPA. 2024 es el último año publicado y es posterior a los hitos 1 a 3.
          </p>
        </div>

        <h3 className="mt-8 text-base font-semibold text-slate-900">Qué pasó después de 2024</h3>
        <p className="mt-2 leading-relaxed text-slate-700">
          El dato oficial por rama todavía no cubre 2025 ni 2026. La Fundación Pro Tejer, con registros de la
          Superintendencia de Riesgos del Trabajo, informa una caída mayor. Esta serie incluye cuero y calzado y usa otro
          registro, por lo que no se puede empalmar con la anterior.
        </p>
        <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <caption className="px-4 pt-4 text-left font-semibold text-slate-900">
              Establecimientos perdidos entre diciembre de 2023 y marzo de 2026
            </caption>
            <thead className="border-b border-slate-200 text-slate-600">
              <tr>
                <th scope="col" className={`${th} text-left`}>Sector</th>
                <th scope="col" className={`${th} text-right`}>Cantidad</th>
                <th scope="col" className={`${th} text-right`}>Variación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-800">
              {[
                ["Textil, indumentaria, cuero y calzado", "−874", "−14 %"],
                ["Solo indumentaria", "−416", "−15 %"],
                ["Industria manufacturera", "−3.535", "−7 %"],
                ["Total del país", "−27.741", "−5 %"],
              ].map(([s, c, v]) => (
                <tr key={s}>
                  <th scope="row" className="px-4 py-3 text-left font-medium">{s}</th>
                  <td className={td}>{c}</td>
                  <td className={td}>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="importaciones">
        <h2 id="importaciones" className="text-xl font-semibold text-slate-900">
          La importación de ropa se triplicó, pero no enseguida
        </h2>
        <p className="mt-2 leading-relaxed text-slate-700">
          Entre enero y noviembre de 2024, ya con los tres primeros hitos vigentes, entró menos ropa que en 2023 (
          {pct(prendasEneNov(2023), prendasEneNov(2024))} en toneladas). El salto llegó en 2025 (
          {pct(prendasEneNov(2024), prendasEneNov(2025))}) y siguió en 2026 ({pct(prendasEneNov(2025), prendasEneNov(2026))}
          ). La suba ya se veía en enero y febrero de 2025, antes de la baja de aranceles. En 2026, en cambio, el
          total de la cadena, que incluye fibras, hilados y telas, bajó en toneladas (
          {pct(cadenaEneNov(2025), cadenaEneNov(2026))}).
        </p>
        <div className="mt-5 rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
          <h3 className="mb-3 text-sm font-semibold text-slate-900">
            Importación mensual de prendas de vestir, en toneladas
          </h3>
          <MilestoneChart
            label={`Toneladas mensuales de prendas importadas entre enero de 2023 y noviembre de 2026. Acumulado de enero a noviembre: ${num(prendasEneNov(2023))} en 2023 y ${num(prendasEneNov(2026))} en 2026.`}
            x={importaciones.map((i) => mes(Number(i.mes.slice(0, 4)), Number(i.mes.slice(5))))}
            xLabels={importaciones.map((i) => `${MESES[Number(i.mes.slice(5)) - 1]} ${i.mes.slice(0, 4)}`)}
            ticks={ANIOS}
            yTicks={[0, 2000, 4000, 6000, 8000]}
            series={[{ name: "Toneladas", color: AZUL, values: importaciones.map((i) => i.prendas_t) }]}
            milestones={HITOS}
          />
          <p className="mt-2 text-xs text-slate-600">Fuente: INDEC, ComEx. Capítulos 61 y 62 de la nomenclatura.</p>
        </div>
      </section>

      <section aria-labelledby="empleo">
        <h2 id="empleo" className="text-xl font-semibold text-slate-900">
          El empleo cayó más que en el resto de la economía
        </h2>
        <p className="mt-2 leading-relaxed text-slate-700">
          Textil y confección perdieron {num(sector(base) - sector(ultimo))} puestos registrados entre fines de 2023 y el
          segundo trimestre de 2026 ({pct(sector(base), sector(ultimo))}). En los cinco trimestres previos a la baja de
          aranceles la caída fue de {pct(sector(base), sector(medio)).slice(1)}; en los cinco siguientes, de{" "}
          {pct(sector(medio), sector(ultimo)).slice(1)}.
        </p>
        <div className="mt-5 rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
          <h3 className="mb-3 text-sm font-semibold text-slate-900">
            Empleo registrado, cuarto trimestre de 2023 = 100
          </h3>
          <MilestoneChart
            label={`Índice de empleo. En el segundo trimestre de 2026, textil y confección llegan a ${num((sector(ultimo) / sector(base)) * 100, 1)} y el total privado a ${num((ultimo.total / base.total) * 100, 1)}.`}
            x={empleo.map((e) => Number(e.periodo.slice(0, 4)) + (Number(e.periodo.slice(-1)) - 0.5) / 4)}
            xLabels={empleo.map((e) => `${e.periodo.slice(-1)}.º trimestre de ${e.periodo.slice(0, 4)}`)}
            ticks={ANIOS.slice(0, 3).concat({ at: 2026.25, label: "2026" })}
            yTicks={[75, 80, 85, 90, 95, 100, 105]}
            decimals={1}
            series={[
              {
                name: "Textil y confección",
                color: AZUL,
                values: empleo.map((e) => (sector(e) / sector(base)) * 100),
              },
              { name: "Total privado", color: OCRE, values: empleo.map((e) => (e.total / base.total) * 100) },
            ]}
            milestones={HITOS}
          />
          <p className="mt-2 text-xs text-slate-600">
            Fuente: OEDE, con datos de SIPA. El eje empieza en 75. El último trimestre está subestimado porque algunas
            empresas declaran con demora.
          </p>
        </div>
      </section>

      <section aria-labelledby="produccion">
        <h2 id="produccion" className="text-xl font-semibold text-slate-900">
          La producción textil bajó más que la industria
        </h2>
        <p className="mt-2 leading-relaxed text-slate-700">
          En 2024 la producción textil cayó {pct(eneSep.IPI_TEXTILES["2023"], eneSep.IPI_TEXTILES["2024"]).slice(1)} sin un
          aumento de las importaciones de ropa, junto con una baja de toda la industria. Eso apunta también a otras causas,
          como la recesión. En 2026 volvió a caer {pct(eneSep.IPI_TEXTILES["2025"], eneSep.IPI_TEXTILES["2026"]).slice(1)},
          mientras la industria en general bajó{" "}
          {pct(eneSep.IPI_NIVEL_GENERAL_ORIG["2025"], eneSep.IPI_NIVEL_GENERAL_ORIG["2026"]).slice(1)}.
        </p>
        <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full min-w-[620px] text-sm">
            <caption className="px-4 pt-4 text-left font-semibold text-slate-900">
              Índices, promedio de enero a septiembre de cada año
            </caption>
            <thead className="border-b border-slate-200 text-slate-600">
              <tr>
                <th scope="col" className={`${th} text-left`}>Indicador</th>
                {["2023", "2024", "2025", "2026", "2026 frente a 2023"].map((h) => (
                  <th key={h} scope="col" className={`${th} text-right`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-800">
              {produccion.map(([nombre, v]) => (
                <tr key={nombre}>
                  <th scope="row" className="px-4 py-3 text-left font-medium">{nombre}</th>
                  {[v["2023"], v["2024"], v["2025"], v["2026"]].map((n, i) => (
                    <td key={i} className={td}>{num(n, 1)}</td>
                  ))}
                  <td className={`${td} font-semibold`}>{pct(v["2023"], v["2026"])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-slate-600">
          Fuente: INDEC. Producción: base 2004 = 100. Precio relativo: diciembre de 2016 = 100, cálculo de DITA.
        </p>
      </section>

      <section aria-labelledby="lectura">
        <h2 id="lectura" className="text-xl font-semibold text-slate-900">
          ¿Fueron los hitos?
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-slate-700">
          <li>
            <strong className="text-slate-900">Hitos 1 a 3, menos trabas:</strong> no se ve un efecto inmediato en la
            importación de ropa. En 2024 cayó, igual que la producción y el empleo.
          </li>
          <li>
            <strong className="text-slate-900">Hitos 4 y 5, courier y aranceles:</strong> coinciden con el salto de las
            importaciones y con una caída más rápida del empleo. Es compatible con un efecto de la apertura, pero no lo
            demuestra.
          </li>
          <li>
            <strong className="text-slate-900">Lo que no se puede separar:</strong> en el mismo período hubo devaluación,
            recesión, cambios en el salario real, en el tipo de cambio y en los impuestos a la importación.
          </li>
        </ul>
      </section>

      <section aria-labelledby="metodologia" className="border-t border-slate-200 pt-8">
        <h2 id="metodologia" className="text-xl font-semibold text-slate-900">
          Metodología
        </h2>
        <p className="mt-2 leading-relaxed text-slate-700">
          Es un estudio descriptivo de antes y después, con grupo de comparación. No es una estimación causal.
        </p>
        <ol className="mt-4 list-decimal space-y-3 pl-5 leading-relaxed text-slate-700">
          <li>
            <strong className="text-slate-900">Base.</strong> Se toma 2023, o su cuarto trimestre para el empleo. El primer
            hito es de mediados de diciembre de 2023, así que casi todo ese período es anterior.
          </li>
          <li>
            <strong className="text-slate-900">Etapas.</strong> Se separan las medidas administrativas, desde diciembre de
            2023, y la baja de aranceles, de fines de marzo de 2025. Para el empleo se comparan dos ventanas de cinco
            trimestres con corte en el primer trimestre de 2025.
          </li>
          <li>
            <strong className="text-slate-900">Comparación.</strong> Cada resultado del sector se contrasta con la
            industria o con el total del país, para distinguir lo propio del sector de lo que le pasó a toda la economía.
          </li>
          <li>
            <strong className="text-slate-900">Estacionalidad.</strong> Se comparan los mismos meses de cada año: enero a
            noviembre en importaciones y enero a septiembre en producción y precios. El empleo es la serie original, sin
            desestacionalizar.
          </li>
          <li>
            <strong className="text-slate-900">Definiciones.</strong> Empresa es cada CUIT privado que declara empleados.
            Textil es la rama 17 y confecciones la 18 del clasificador CIIU, revisión 3. Prendas importadas son los
            capítulos 61 y 62, medidas en peso neto para que no influyan los precios.
          </li>
          <li>
            <strong className="text-slate-900">Control.</strong> Las importaciones calculadas desde la base de INDEC se
            compararon con las series de este sitio en los 26 meses que comparten. La diferencia máxima fue menor a 0,2 %.
          </li>
        </ol>

        <h3 className="mt-8 text-base font-semibold text-slate-900">Límites</h3>
        <ul className="mt-2 list-disc space-y-2 pl-5 leading-relaxed text-slate-700">
          <li>No se incluyen empresas sin empleados registrados ni talleres informales, que son relevantes en confección.</li>
          <li>La variación de empresas es neta: resulta de las que abren menos las que cierran.</li>
          <li>Las compras por courier pueden no estar completas en los capítulos 61 y 62.</li>
          <li>
            Para estimar un efecto causal harían falta datos por producto o por empresa, y comparar productos más y menos
            alcanzados por cada medida.
          </li>
        </ul>
      </section>

      <section aria-labelledby="fuentes">
        <h2 id="fuentes" className="text-xl font-semibold text-slate-900">
          Fuentes
        </h2>
        <ul className="mt-3 divide-y divide-slate-200 border-y border-slate-200">
          {FUENTES.map((f) => (
            <li key={f.url} className="py-3 text-sm leading-relaxed">
              <a href={f.url} className="font-semibold text-navy underline">
                {f.nombre}
              </a>
              <p className="text-slate-600">{f.quien}</p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-slate-600">Datos consultados el 22 de diciembre de 2026.</p>
      </section>
    </article>
  );
}
