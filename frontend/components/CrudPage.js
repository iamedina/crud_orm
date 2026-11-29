'use client';
import { useEffect, useState } from 'react';
import { entidades, formatear } from '../services/entidades';

const BTN_BASE = 'inline-flex items-center justify-center rounded-md border px-3 py-2 text-sm font-medium shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-sky-400 disabled:cursor-not-allowed disabled:opacity-50';

const BTN_SECUNDARIO = 'border-slate-300 bg-white text-slate-900 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700';
const BTN_PRIMARIO = 'border-sky-600 bg-sky-600 text-white hover:bg-sky-700 dark:border-sky-500 dark:bg-sky-600 dark:text-white dark:hover:bg-sky-500';
const BTN_PEQ = 'px-2 py-1 text-xs';
const BTN_PELIGRO = 'border-red-300 bg-red-50 text-red-700 hover:bg-red-100 dark:border-red-500/40 dark:bg-red-500/15 dark:text-red-200 dark:hover:bg-red-500/25';

const CAMPO_BASE = 'w-full rounded-md border px-3 py-2 text-sm shadow-sm transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed';
const CAMPO_NORMAL = 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:ring-sky-200 disabled:bg-slate-100 disabled:text-slate-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-400 dark:focus:ring-sky-500/30 dark:disabled:bg-slate-700 dark:disabled:text-slate-400';
const CAMPO_INVALIDO = 'border-red-400 bg-white text-slate-900 placeholder:text-slate-400 focus:border-red-500 focus:ring-red-200 disabled:bg-slate-100 disabled:text-slate-500 dark:border-red-500 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-red-400 dark:focus:ring-red-500/30 dark:disabled:bg-slate-700 dark:disabled:text-slate-400';
const CHECK_BASE = 'h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-2 focus:ring-sky-400 dark:border-slate-600 dark:bg-slate-800';

export default function CrudPage({ clave }) {
  const entidad = entidades[clave];
  const [registros, setRegistros] = useState([]); // filas de la tabla (GET)
  const [relacionadas, setRelacionadas] = useState({}); // listas para los <select>
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [formVisible, setFormVisible] = useState(false);
  const [editandoId, setEditandoId] = useState(null); // null = creando, número = editando
  const [form, setForm] = useState({});
  const [errores, setErrores] = useState({});
  const [toast, setToast] = useState(null);

  function avisar(texto, esError = false) {
    setToast({ texto, esError });
    setTimeout(() => setToast(null), 3000);
  }

  // READ: GET /recurso
  async function cargar() {
    setCargando(true);
    setError('');
    try {
      setRegistros(await entidad.api.listar());
      const rel = {};
      for (const r of entidad.relaciones) rel[r] = await entidades[r].api.listar();
      setRelacionadas(rel);
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargar();
  }, []);

  function abrirNuevo() {
    setEditandoId(null);
    setForm(entidad.vacio());
    setErrores({});
    setFormVisible(true);
  }

  function abrirEditar(registro) {
    setEditandoId(registro.id);
    setForm(entidad.desdeRegistro(registro));
    setErrores({});
    setFormVisible(true);
  }

  function cambiar(nombre, valor) {
    setForm({ ...form, [nombre]: valor });
  }

  // CREATE (POST) o UPDATE (PUT), según editandoId
  async function guardar(evento) {
    evento.preventDefault();
    const resultado = entidad.validar(form);
    setErrores(resultado.errores);
    if (!resultado.valido) return;
    const datos = entidad.limpiar(form);
    const creando = editandoId === null;
    try {
      if (creando) await entidad.api.crear(datos);
      else await entidad.api.actualizar(editandoId, datos);
      setFormVisible(false);
      avisar(creando ? 'Registro creado' : 'Registro actualizado');
      await cargar();
    } catch (e) {
      avisar(e.message, true);
    }
  }

  // DELETE: DELETE /recurso/<id>
  async function eliminar(registro) {
    if (!confirm(`¿Eliminar ${entidad.singular} #${registro.id}?`)) return;
    try {
      await entidad.api.eliminar(registro.id);
      avisar('Registro eliminado');
      await cargar();
    } catch (e) {
      avisar(e.message, true);
    }
  }

  function renderCampo(c) {
    const valor = form[c.nombre] ?? '';
    const estadoCampo = errores[c.nombre] ? CAMPO_INVALIDO : CAMPO_NORMAL;
    if (c.tipo === 'textarea')
      return (
        <textarea
          rows="3"
          value={valor}
          className={`${CAMPO_BASE} ${estadoCampo}`}
          onChange={(e) => cambiar(c.nombre, e.target.value)}
        />
      );
    if (c.tipo === 'select')
      return (
        <select
          value={valor}
          disabled={c.soloCrear && editandoId !== null}
          className={`${CAMPO_BASE} ${estadoCampo}`}
          onChange={(e) => cambiar(c.nombre, e.target.value)}
        >
          <option value="">— Seleccione —</option>
          {(relacionadas[c.origen] || []).map((o) => (
            <option key={o.id} value={o.id}>{o[c.texto]}</option>
          ))}
        </select>
      );
    if (c.tipo === 'checkbox')
      return (
        <input
          type="checkbox"
          checked={Boolean(form[c.nombre])}
          className={CHECK_BASE}
          onChange={(e) => cambiar(c.nombre, e.target.checked)}
        />
      );
    return (
      <input
        type={c.tipo}
        step={c.step}
        value={valor}
        className={`${CAMPO_BASE} ${estadoCampo}`}
        onChange={(e) => cambiar(c.nombre, e.target.value)}
      />
    );
  }

  return (
    <>
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">{entidad.titulo}</h2>
          <button className={`${BTN_BASE} ${BTN_PRIMARIO}`} onClick={abrirNuevo}>
            + Agregar {entidad.singular}
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
            {error}
          </div>
        )}

        {cargando ? (
          <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">Cargando…</p>
        ) : registros.length ? (
          <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/60">
                <tr>
                  {entidad.columnas.map((c) => (
                    <th key={c.clave} className="border-b border-slate-200 px-4 py-3 font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300">
                      {c.titulo}
                    </th>
                  ))}
                  <th className="border-b border-slate-200 px-4 py-3 dark:border-slate-700">
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {registros.map((r) => (
                  <tr key={r.id} className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    {entidad.columnas.map((c) => (
                      <td key={c.clave} className="px-4 py-3 text-slate-700 dark:text-slate-200">
                        {formatear(r[c.clave], c.formato)}
                      </td>
                    ))}
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button className={`${BTN_BASE} ${BTN_SECUNDARIO} ${BTN_PEQ}`} onClick={() => abrirEditar(r)}>
                          Editar
                        </button>
                        <button className={`${BTN_BASE} ${BTN_PEQ} ${BTN_PELIGRO}`} onClick={() => eliminar(r)}>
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
          !error && <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">No hay registros todavía.</p>
        )}
      </section>

      {formVisible && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={(e) => e.target === e.currentTarget && setFormVisible(false)}
        >
          <form
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-2xl dark:bg-slate-900"
            onSubmit={guardar}
            noValidate
          >
            <h3 className="mb-5 text-lg font-semibold text-slate-800 dark:text-slate-100">
              {editandoId === null ? 'Agregar' : 'Editar'} {entidad.singular}
            </h3>

            {entidad.campos.map((c) => (
              <label
                key={c.nombre}
                className={`mb-3 flex flex-col gap-1 text-sm font-medium ${
                  errores[c.nombre] ? 'text-red-700 dark:text-red-300' : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                <span>{c.etiqueta}</span>
                {renderCampo(c)}
                {errores[c.nombre] && (
                  <small className="text-xs font-normal text-red-600 dark:text-red-400">{errores[c.nombre]}</small>
                )}
              </label>
            ))}

            <div className="mt-5 flex justify-end gap-2">
              <button type="button" className={`${BTN_BASE} ${BTN_SECUNDARIO}`} onClick={() => setFormVisible(false)}>
                Cancelar
              </button>
              <button type="submit" className={`${BTN_BASE} ${BTN_PRIMARIO}`}>
                Guardar
              </button>
            </div>
          </form>
        </div>
      )}

      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 max-w-sm rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg ${
            toast.esError ? 'bg-red-600' : 'bg-emerald-600'
          }`}
        >
          {toast.texto}
        </div>
      )}
    </>
  );
}
