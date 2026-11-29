'use client';
import { useEffect, useState } from 'react';
import { entidades, formatear } from '../services/entidades';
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
    if (c.tipo === 'textarea')
      return <textarea rows="3" value={valor} onChange={(e) => cambiar(c.nombre, e.target.value)} />;
    if (c.tipo === 'select')
      return (
        <select value={valor} disabled={c.soloCrear && editandoId !== null} onChange={(e) => cambiar(c.nombre,
          e.target.value)}>
          <option value="">— Seleccione —</option>
          {(relacionadas[c.origen] || []).map((o) => (
            <option key={o.id} value={o.id}>{o[c.texto]}</option>
          ))}
        </select>
      );
    if (c.tipo === 'checkbox')
      return <input type="checkbox" checked={Boolean(form[c.nombre])} onChange={(e) => cambiar(c.nombre,
        e.target.checked)} />;
    return <input type={c.tipo} step={c.step} value={valor} onChange={(e) => cambiar(c.nombre, e.target.value)}
    />;
  }
  return (
    <>
      <section className="panel">
        <div className="panel-cab">
          <h2>{entidad.titulo}</h2>
          <button className="btn primario" onClick={abrirNuevo}>+ Agregar {entidad.singular}</button>
        </div>
        {error && <div className="aviso error">{error}</div>}
        {cargando ? (
          <p className="cargando">Cargando…</p>
        ) : registros.length ? (
          <table className="tabla">
            <thead><tr>
              {entidad.columnas.map((c) => <th key={c.clave}>{c.titulo}</th>)}
              <th></th>
            </tr>
            </thead>
            <tbody>
              {registros.map((r) => (
                <tr key={r.id}>
                  {entidad.columnas.map((c) => <td key={c.clave}>{formatear(r[c.clave], c.formato)}</td>)}
                  <td className="acciones">
                    <button className="btn peq" onClick={() => abrirEditar(r)}>Editar</button>
                    <button className="btn peq peligro" onClick={() => eliminar(r)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          !error && <p className="vacio">No hay registros todavía.</p>
        )}
      </section>
      {formVisible && (
        <div className="overlay" onClick={(e) => e.target === e.currentTarget && setFormVisible(false)}>
          <form className="modal" onSubmit={guardar} noValidate>
            <h3>{editandoId === null ? 'Agregar' : 'Editar'} {entidad.singular}</h3>
            {entidad.campos.map((c) => (
              <label key={c.nombre} className={`campo ${errores[c.nombre] ? 'invalido' : ''}`}>
                <span>{c.etiqueta}</span>
                {renderCampo(c)}
                {errores[c.nombre] && <small>{errores[c.nombre]}</small>}
              </label>
            ))}
            <div className="modal-pie">
              <button type="button" className="btn" onClick={() => setFormVisible(false)}>Cancelar</button>
              <button type="submit" className="btn primario">Guardar</button>
            </div>
          </form>
        </div>
      )}
      {toast && <div className={`toast ${toast.esError ? 'error' : ''}`}>{toast.texto}</div>}
    </>
  );
}