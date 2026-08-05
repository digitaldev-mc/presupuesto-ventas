import { MONTHS_H1, MONTHS_H2, MONTHS_ALL, MONTH_SHORT } from "../constants/index.js";

export const SEMESTER_VIEWS = {
  H1: "h1",
  H2: "h2",
  YEAR: "year",
};

export function getPeriodMonths(view) {
  if (view === SEMESTER_VIEWS.H1) return MONTHS_H1;
  if (view === SEMESTER_VIEWS.H2) return MONTHS_H2;
  return MONTHS_ALL;
}

export function getPeriodTotalLabel(view) {
  if (view === SEMESTER_VIEWS.H1) return "Ene–Jun";
  if (view === SEMESTER_VIEWS.H2) return "Jul–Dic";
  return "Año 2026";
}

export function getPeriodTitle(view) {
  if (view === SEMESTER_VIEWS.H1) return "Primer semestre · Enero a junio 2026";
  if (view === SEMESTER_VIEWS.H2) return "Segundo semestre · Julio a diciembre 2026";
  return "Año completo 2026 · Enero a diciembre";
}

export function getPeriodKpiSuffix(view) {
  if (view === SEMESTER_VIEWS.H1) return "Ene–Jun";
  if (view === SEMESTER_VIEWS.H2) return "Jul–Dic";
  return "Ene–Dic";
}

export function getItemPeriodTotals(item, months) {
  const t = {
    ingresos: 0,
    egresos: 0,
    utilidad: 0,
    real_ingresos: 0,
    real_egresos: 0,
    real_utilidad: 0,
    real_registrado: false,
  };
  months.forEach((m) => {
    const c = item.meses[m];
    if (!c) return;
    t.ingresos += c.ingresos || 0;
    t.egresos += c.egresos || 0;
    t.utilidad += c.utilidad || 0;
    if (c.has_real) {
      t.real_registrado = true;
      t.real_ingresos += c.real_ingresos || 0;
      t.real_egresos += c.real_egresos || 0;
      t.real_utilidad += c.real_utilidad || 0;
    }
  });
  return t;
}

export function getPrecioHintFromCatalog(raw) {
  for (const m of MONTHS_H2) {
    const p = raw.meses?.[m]?.precio;
    if (p != null) return p;
  }
  return null;
}

export function chartMonthLabel(m) {
  return MONTH_SHORT[m] || m.slice(0, 3);
}
