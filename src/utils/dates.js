const MONTH_FROM_JS_INDEX = {
  0: "Enero", 1: "Febrero", 2: "Marzo", 3: "Abril", 4: "Mayo", 5: "Junio",
  6: "Julio", 7: "Agosto", 8: "Septiembre", 9: "Octubre", 10: "Noviembre", 11: "Diciembre",
};

export const monthFromFecha = (fecha) => {
  if (!fecha) return null;
  const d = new Date(fecha + "T00:00:00");
  if (isNaN(d.getTime())) return null;
  if (d.getFullYear() !== 2026) return null;
  return MONTH_FROM_JS_INDEX[d.getMonth()] || null;
};
