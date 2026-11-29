'use client';
import { CAMPO_BASE, CAMPO_NORMAL, CAMPO_INVALIDO, CHECK_BASE } from '@/lib/estilos';

export default function CampoFormulario({ campo, valor, error, relacionadas, deshabilitado, onChange }) {
  const clase = `${CAMPO_BASE} ${error ? CAMPO_INVALIDO : CAMPO_NORMAL}`;

  function control() {
    if (campo.tipo === 'textarea') {
      return (
        <textarea
          rows="3"
          value={valor}
          className={clase}
          onChange={(evento) => onChange(evento.target.value)}
        />
      );
    }

    if (campo.tipo === 'select') {
      return (
        <select
          value={valor}
          disabled={deshabilitado}
          className={clase}
          onChange={(evento) => onChange(evento.target.value)}
        >
          <option value="">— Seleccione —</option>
          {(relacionadas[campo.origen] || []).map((opcion) => (
            <option key={opcion.id} value={opcion.id}>{opcion[campo.texto]}</option>
          ))}
        </select>
      );
    }

    if (campo.tipo === 'checkbox') {
      return (
        <input
          type="checkbox"
          checked={Boolean(valor)}
          className={CHECK_BASE}
          onChange={(evento) => onChange(evento.target.checked)}
        />
      );
    }

    return (
      <input
        type={campo.tipo}
        step={campo.step}
        value={valor}
        className={clase}
        onChange={(evento) => onChange(evento.target.value)}
      />
    );
  }

  return (
    <label
      className={`mb-3 flex flex-col gap-1 text-sm font-medium ${
        error ? 'text-red-700 dark:text-red-300' : 'text-slate-700 dark:text-slate-300'
      }`}
    >
      <span>{campo.etiqueta}</span>
      {control()}
      {error && <small className="text-xs font-normal text-red-600 dark:text-red-400">{error}</small>}
    </label>
  );
}
