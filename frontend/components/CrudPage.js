'use client';
import { useEffect, useState } from 'react';
import { entidades } from '@/services/entidades';
import { BTN_BASE, BTN_SECUNDARIO, BTN_PRIMARIO, BTN_PELIGRO } from '@/lib/estilos';
import TablaCRUD from './TablaCRUD';
import CampoFormulario from './CampoFormulario';
import Modal from './Modal';

export default function CrudPage({ clave }) {
  const entidad = entidades[clave];
  const [registros, setRegistros] = useState([]);
  const [relacionadas, setRelacionadas] = useState({});
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [formVisible, setFormVisible] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState({});
  const [errores, setErrores] = useState({});
  const [toast, setToast] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(null);

  async function cargar() {
    setCargando(true);
    setError('');
    try {
      setRegistros(await entidad.api.listar());
      const rel = {};
      for (const relacion of entidad.relaciones) rel[relacion] = await entidades[relacion].api.listar();
      setRelacionadas(rel);
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargar();
  }, [clave]);

  useEffect(() => {
    if (!toast) return;
    const temporizador = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(temporizador);
  }, [toast]);

  function avisar(texto, esError = false) {
    setToast({ texto, esError });
  }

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
    setForm((anterior) => ({ ...anterior, [nombre]: valor }));
  }

  async function guardar(evento) {
    evento.preventDefault();
    if (guardando) return;

    const resultado = entidad.validar(form);
    setErrores(resultado.errores);
    if (!resultado.valido) return;

    const datos = entidad.limpiar(form);
    const creando = editandoId === null;
    setGuardando(true);
    try {
      if (creando) await entidad.api.crear(datos);
      else await entidad.api.actualizar(editandoId, datos);
      setFormVisible(false);
      avisar(creando ? 'Registro creado' : 'Registro actualizado');
      await cargar();
    } catch (e) {
      avisar(e.message, true);
    } finally {
      setGuardando(false);
    }
  }

  async function confirmarEliminacion() {
    if (!eliminando || guardando) return;
    setGuardando(true);
    try {
      await entidad.api.eliminar(eliminando.id);
      setEliminando(null);
      avisar('Registro eliminado');
      await cargar();
    } catch (e) {
      avisar(e.message, true);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <>
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">{entidad.titulo}</h2>
          <button type="button" className={`${BTN_BASE} ${BTN_PRIMARIO}`} onClick={abrirNuevo}>
            + Agregar {entidad.singular}
          </button>
        </div>

        <TablaCRUD
          columnas={entidad.columnas}
          registros={registros}
          cargando={cargando}
          error={error}
          onReintentar={cargar}
          onEditar={abrirEditar}
          onEliminar={setEliminando}
        />
      </section>

      {formVisible && (
        <Modal titleId="titulo-formulario" onClose={() => !guardando && setFormVisible(false)}>
          <form onSubmit={guardar} noValidate>
            <h3 id="titulo-formulario" className="mb-5 text-lg font-semibold text-slate-800 dark:text-slate-100">
              {editandoId === null ? 'Agregar' : 'Editar'} {entidad.singular}
            </h3>

            {entidad.campos.map((campo) => (
              <CampoFormulario
                key={campo.nombre}
                campo={campo}
                valor={form[campo.nombre] ?? ''}
                error={errores[campo.nombre]}
                relacionadas={relacionadas}
                deshabilitado={Boolean(campo.soloCrear && editandoId !== null)}
                onChange={(valor) => cambiar(campo.nombre, valor)}
              />
            ))}

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={guardando}
                className={`${BTN_BASE} ${BTN_SECUNDARIO}`}
                onClick={() => setFormVisible(false)}
              >
                Cancelar
              </button>
              <button type="submit" disabled={guardando} className={`${BTN_BASE} ${BTN_PRIMARIO}`}>
                {guardando ? (
                  <>
                    <svg className="mr-2 h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <circle className="opacity-25" cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" />
                      <path className="opacity-90" fill="currentColor" d="M12 3a9 9 0 0 1 9 9h-3a6 6 0 0 0-6-6V3Z" />
                    </svg>
                    Guardando…
                  </>
                ) : (
                  'Guardar'
                )}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {eliminando && (
        <Modal titleId="titulo-confirmacion" onClose={() => !guardando && setEliminando(null)}>
          <h3 id="titulo-confirmacion" className="mb-2 text-lg font-semibold text-slate-800 dark:text-slate-100">
            Eliminar {entidad.singular}
          </h3>
          <p className="mb-6 text-sm text-slate-600 dark:text-slate-300">
            ¿Eliminar <strong>{eliminando.nombre ?? eliminando.id}</strong> (ID {eliminando.id})? Esta acción no se puede deshacer.
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={guardando}
              className={`${BTN_BASE} ${BTN_SECUNDARIO}`}
              onClick={() => setEliminando(null)}
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={guardando}
              className={`${BTN_BASE} ${BTN_PELIGRO}`}
              onClick={confirmarEliminacion}
            >
              {guardando ? 'Eliminando…' : 'Sí, eliminar'}
            </button>
          </div>
        </Modal>
      )}

      {toast && (
        <div
          role="status"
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
