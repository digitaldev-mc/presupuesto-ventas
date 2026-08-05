export const MONTHS_H1 = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio"];
export const MONTHS_H2 = ["Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
export const MONTHS = MONTHS_H2;
export const MONTHS_ALL = [...MONTHS_H1, ...MONTHS_H2];
export const MONTH_SHORT = {
  Enero: "Ene", Febrero: "Feb", Marzo: "Mar", Abril: "Abr", Mayo: "May", Junio: "Jun",
  Julio: "Jul", Agosto: "Ago", Septiembre: "Sep", Octubre: "Oct", Noviembre: "Nov", Diciembre: "Dic",
};

export const UNIT_META = {
  TURISMO:     { label: "Turismo",     color: "#D9A441", glyph: "◆" },
  EDUCACION:   { label: "Educación",   color: "#4FA391", glyph: "▲" },
  MERCH:       { label: "Merch",       color: "#B5583A", glyph: "●" },
  CORPORATIVA: { label: "Corporativa", color: "#7C8FC9", glyph: "■" },
  SOCIAL:      { label: "Social",      color: "#C77DAE", glyph: "❖" },
  PROYECTOS:   { label: "Proyectos",   color: "#8FB84E", glyph: "▶" },
  DIGITAL:     { label: "Digital",     color: "#5FBEDB", glyph: "◈" },
};

export const UNIT_ORDER = ["TURISMO", "EDUCACION", "MERCH", "CORPORATIVA", "SOCIAL", "PROYECTOS", "DIGITAL"];

export const UNIT_TICKET_LABEL = {
  TURISMO: "tickets",
  EDUCACION: "tickets",
  MERCH: "unidades",
  CORPORATIVA: "paquete",
  SOCIAL: "patrocinio",
  PROYECTOS: "proyecto",
  DIGITAL: "membresia",
};

export const FUNNEL_STAGES = [
  { key: "prospectos", label: "Identificación de prospectos", short: "Prospectos" },
  { key: "citas", label: "Citas alcanzadas", short: "Citas" },
  { key: "visitas", label: "Visitas realizadas", short: "Visitas" },
  { key: "propuestas", label: "Propuestas enviadas", short: "Propuestas" },
  { key: "ventas", label: "Ventas cerradas", short: "Ventas" },
];
