'use client';
import { useMemo, useState } from 'react';
import { BTN_BASE, BTN_SECUNDARIO, BTN_PEQ, BTN_PELIGRO, CELDA } from '@/lib/estilos';
import { formatear } from '@/services/entidades';

export default function TablaCRUD({ columnas, registros, cargando, error, onReintentar, onEditar, onEliminar }) {
  const [busqueda, setBusqueda] = useState('');
  const [orden, setOrden] = useState({ clave: '', dir: 'asc' });

  const filas = useMemo(() => {
    const texto = busqueda.trim().toLocaleLowerCase('es');
    let lista = texto
      ? registros.filter((registro) =>
          columnas.some((columna) =>
            String(registro[columna.clave] ?? '').toLocaleLowerCase('es').includes(texto)
          )
        )
      : registros;

    if (orden.clave) {
      lista = [...lista].sort((a, b) => {
        const va = a[orden.clave];
        const vb = b[orden.clave];
        const hayNumeros = va !== '' && vb !== '' && !isNaN(Number(va)) && !isNaN(Number(vb));
        const resultado = hayNumeros
          ? Number(va) - Number(vb)
          : String(va ?? '').localeCompare(String(vb ?? ''), 'es', { numeric: true });
        return orden.dir === 'asc' ? resultado : -resultado;
      });
    }
    return lista;
  }, [registros, columnas, busqueda, orden]);

  function cambiarOrden(clave) {
    setOrden((anterior) =>
      anterior.clave === clave
        ? { clave, dir: anterior.dir === 'asc' ? 'desc' : 'asc' }
        : { clave, dir: 'asc' }
    );
  }

  if (cargando) {
    return (
      <div className="animate-pulse space-y-3 p-2" aria-label="Cargando registros">
        {[1, 2, 3, 4].map((fila) => (
          <div key={fila} className="h-10 rounded-lg bg-slate-100 dark:bg-slate-800" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <p className="font-semibold">No se pudo cargar la información</p>
          <p className="text-sm opacity-80">{error}</p>
        </div>
        <button type="button" className={`${BTN_BASE} ${BTN_SECUNDARIO} ${BTN_PEQ}`} onClick={onReintentar}>
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <svg
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path strokeLinecap="round" d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
            placeholder="Buscar…"
            aria-label="Buscar registros"
            className="w-full rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-400 dark:focus:ring-sky-500/30"
          />
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {filas.length} {filas.length === 1 ? 'registro' : 'registros'}
        </p>
      </div>

      {filas.length ? (
        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/60">
              <tr>
                {columnas.map((columna) => (
                  <th
                    key={columna.clave}
                    scope="col"
                    aria-sort={
                      orden.clave === columna.clave
                        ? orden.dir === 'asc' ? 'ascending' : 'descending'
                        : 'none'
                    }
                    className="border-b border-slate-200 px-4 py-3 dark:border-slate-700"
                  >
                    <button
                      type="button"
                      onClick={() => cambiarOrden(columna.clave)}
                      className="flex items-center gap-1 font-semibold text-slate-600 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-400 dark:text-slate-300 dark:hover:text-white"
                    >
                      {columna.titulo}
                      <span className="text-xs" aria-hidden="true">
                        {orden.clave === columna.clave ? (orden.dir === 'asc' ? '▲' : '▼') : '↕'}
                      </span>
                    </button>
                  </th>
                ))}
                <th scope="col" className="border-b border-slate-200 px-4 py-3 dark:border-slate-700">
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filas.map((registro) => (
                <tr key={registro.id} className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  {columnas.map((columna) => (
                    <td key={columna.clave} className={CELDA}>
                      {formatear(registro[columna.clave], columna.formato)}
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        className={`${BTN_BASE} ${BTN_SECUNDARIO} ${BTN_PEQ}`}
                        onClick={() => onEditar(registro)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className={`${BTN_BASE} ${BTN_PELIGRO} ${BTN_PEQ}`}
                        onClick={() => onEliminar(registro)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2 py-12 text-center">
          <svg className="h-10 w-10 text-slate-300 dark:text-slate-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16l-1.5 13h-13L4 7Zm4 0V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
          <p className="text-sm text-slate-500 dark:text-slate-400">No hay registros para mostrar.</p>
        </div>
      )}
    </>
  );
}
