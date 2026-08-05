import { SEMESTER_VIEWS } from "../../utils/semester.js";

const OPTIONS = [
  {
    id: SEMESTER_VIEWS.H1,
    title: "Primer semestre",
    line: "Ver información del primer semestre · Enero a junio",
  },
  {
    id: SEMESTER_VIEWS.H2,
    title: "Segundo semestre",
    line: "Ver información del segundo semestre · Julio a diciembre",
  },
  {
    id: SEMESTER_VIEWS.YEAR,
    title: "Año completo",
    line: "Ver información consolidada · Enero a diciembre 2026",
  },
];

export function SemesterSwitch({ value, onChange, compact = false }) {
  return (
    <div className={"semester-switch" + (compact ? " semester-switch-compact" : "")} role="tablist" aria-label="Periodo de visualización">
      {OPTIONS.map((opt) => (
        <button
          key={opt.id}
          type="button"
          role="tab"
          aria-selected={value === opt.id}
          className={"semester-switch-btn" + (value === opt.id ? " active pulse-active" : "")}
          onClick={() => onChange(opt.id)}
        >
          <span className="semester-switch-title">{opt.title}</span>
          <span className="semester-switch-line">{opt.line}</span>
        </button>
      ))}
    </div>
  );
}
