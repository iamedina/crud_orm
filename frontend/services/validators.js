const vacio = (v) => v === undefined || v === null || String(v).trim() === '';
const resultado = (errores) => ({ valido: Object.keys(errores).length === 0, errores });
function texto(e, f, campo, etiqueta, max) {
    if (vacio(f[campo])) e[campo] = `${etiqueta} es obligatorio`;
    else if (String(f[campo]).length > max) e[campo] = `${etiqueta}: máximo ${max} caracteres`;
}
export function validarCategoria(f) {
    const e = {};
    texto(e, f, 'nombre', 'El nombre', 50);
    texto(e, f, 'descripcion', 'La descripción', 150);
    return resultado(e);
}
export function validarProducto(f) {
    const e = {};
    texto(e, f, 'nombre', 'El nombre', 150);
    if (vacio(f.precio) || isNaN(Number(f.precio)) || Number(f.precio) <= 0) e.precio = 'El precio debe ser mayor a cero';
    if (vacio(f.stock_min) || !Number.isInteger(Number(f.stock_min)) || Number(f.stock_min) < 0) e.stock_min = 'El stock mínimo debe ser un entero ≥ 0';
    if (vacio(f.categoria_id)) e.categoria_id = 'Seleccione una categoría';
    return resultado(e);
}
export function validarEntrada(f) {
    const e = {};
    if (vacio(f.entra_producto_id)) e.entra_producto_id = 'Seleccione un producto';
    if (vacio(f.entra_cantidad) || !Number.isInteger(Number(f.entra_cantidad)) || Number(f.entra_cantidad) <= 0)
        e.entra_cantidad = 'La cantidad debe ser un entero mayor a cero';
    texto(e, f, 'entra_factura', 'La factura', 100);
    texto(e, f, 'entra_stand', 'El stand', 50);
    texto(e, f, 'entra_ubicacion', 'La ubicación', 100);
    return resultado(e);
}
// Convierte los valores del formulario (texto) a los tipos que espera la API.
export const limpiarCategoria = (f) => ({ nombre: f.nombre.trim(), descripcion: f.descripcion.trim() });
export const limpiarProducto = (f) => ({
    nombre: f.nombre.trim(),
    descripcion: (f.descripcion || '').trim(),
    precio: Number(f.precio),
    stock_min: Number(f.stock_min),
    categoria_id: Number(f.categoria_id),
    disponible: Boolean(f.disponible)
});
export const limpiarEntrada = (f) => ({
    entra_producto_id: Number(f.entra_producto_id),
    entra_cantidad: Number(f.entra_cantidad),
    entra_factura: f.entra_factura.trim(),
    entra_stand: f.entra_stand.trim(),
    entra_ubicacion: f.entra_ubicacion.trim()
});