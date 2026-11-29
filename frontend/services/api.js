import { API_URL } from './config.js';
export class ApiError extends Error {
    constructor(mensaje, status) {
        super(mensaje);
        this.status = status;
    }
}
// El backend responde en JSON ({"mensaje": ...}) en los casos controlados
// y en HTML en los errores 400/500 que lanza Flask; por eso hay mensajes por defecto.
const MENSAJES = {
    400: 'Solicitud incorrecta: revise los datos enviados.',
    404: 'El registro no existe.',
    409: 'El registro tiene datos relacionados y no puede eliminarse.',
    422: 'Los datos no son válidos.',
    500: 'Error del servidor. Si intenta eliminar, el registro puede tener datos relacionados.'
};
async function peticion(ruta, { method = 'GET', body } = {}) {
    let resp;
    try {
        resp = await fetch(API_URL + ruta, {
            method,
            headers: body ? { 'Content-Type': 'application/json' } : {},
            body: body ? JSON.stringify(body) : undefined
        });
    } catch {
        throw new ApiError(`Sin respuesta del backend (${API_URL}). Verifique que esté encendido.`, 0);
    }
    let datos = null;
    try { datos = await resp.json(); } catch { /* respuesta sin JSON */ }
    if (!resp.ok) {
        throw new ApiError(datos?.mensaje || datos?.descripcion || MENSAJES[resp.status] || `Error ${resp.status}`,
            resp.status);
    }
    return datos;
}
// Un "recurso" agrupa las cinco operaciones CRUD de una ruta del backend.
function recurso(base) {
    return {
        listar: () => peticion(base), // GET base
        obtener: (id) => peticion(`${base}/${id}`), // GET base/id
        crear: (datos) => peticion(base, { method: 'POST', body: datos }), // POST base
        actualizar: (id, datos) => peticion(`${base}/${id}`, { method: 'PUT', body: datos }), // PUT base/id
        eliminar: (id) => peticion(`${base}/${id}`, { method: 'DELETE' }) // DELETE base/id
    };
}
export const api = {
    categorias: recurso('/categorias'),
    productos: recurso('/products'),
    entradas: recurso('/entradas')
};