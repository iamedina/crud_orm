import { api } from './api.js';
import {
    validarCategoria, validarProducto, validarEntrada,
    limpiarCategoria, limpiarProducto, limpiarEntrada
} from './validators.js';
// Describe cada entidad una sola vez: la interfaz (tabla y formulario) se dibuja a partir de esta información.
export const entidades = {
    productos: {
        titulo: 'Productos', singular: 'producto', api: api.productos,
        relaciones: ['categorias'],
        columnas: [
            { clave: 'id', titulo: 'ID' },
            { clave: 'nombre', titulo: 'Nombre' },
            { clave: 'categoria_nombre', titulo: 'Categoría' },
            { clave: 'precio', titulo: 'Precio', formato: 'moneda' },
            { clave: 'stock_min', titulo: 'Stock mín.' },
            { clave: 'disponible', titulo: 'Disponible', formato: 'sino' }
        ],
        campos: [
            { nombre: 'nombre', etiqueta: 'Nombre', tipo: 'text' },
            { nombre: 'descripcion', etiqueta: 'Descripción', tipo: 'textarea' },
            { nombre: 'precio', etiqueta: 'Precio', tipo: 'number', step: '0.01' },
            { nombre: 'stock_min', etiqueta: 'Stock mínimo', tipo: 'number', step: '1' },
            { nombre: 'categoria_id', etiqueta: 'Categoría', tipo: 'select', origen: 'categorias', texto: 'nombre' },
            { nombre: 'disponible', etiqueta: 'Disponible', tipo: 'checkbox' }
        ],
        vacio: () => ({
            nombre: '', descripcion: '', precio: '', stock_min: '', categoria_id: '', disponible: true
        }),
        desdeRegistro: (r) => ({
            nombre: r.nombre, descripcion: r.descripcion ?? '', precio: r.precio, stock_min:
                r.stock_min, categoria_id: r.categoria_id, disponible: r.disponible
        }),
        validar: validarProducto, limpiar: limpiarProducto
    },
    categorias: {
        titulo: 'Categorías', singular: 'categoría', api: api.categorias,
        relaciones: [],
        columnas: [
            { clave: 'id', titulo: 'ID' },
            { clave: 'nombre', titulo: 'Nombre' },
            { clave: 'descripcion', titulo: 'Descripción' }
        ],
        campos: [
            { nombre: 'nombre', etiqueta: 'Nombre', tipo: 'text' },
            { nombre: 'descripcion', etiqueta: 'Descripción', tipo: 'textarea' }
        ],
        vacio: () => ({ nombre: '', descripcion: '' }),
        desdeRegistro: (r) => ({ nombre: r.nombre, descripcion: r.descripcion ?? '' }),
        validar: validarCategoria, limpiar: limpiarCategoria
    },
    entradas: {
        titulo: 'Entradas', singular: 'entrada', api: api.entradas,
        relaciones: ['productos'],
        columnas: [
            { clave: 'id', titulo: 'ID' },
            { clave: 'producto_nombre', titulo: 'Producto' },
            { clave: 'cantidad', titulo: 'Cantidad' },
            { clave: 'factura', titulo: 'Factura' },
            { clave: 'stand', titulo: 'Stand' },
            { clave: 'ubicacion', titulo: 'Ubicación' },
            { clave: 'fecha', titulo: 'Fecha' }
        ],
        campos: [
            {
                nombre: 'entra_producto_id', etiqueta: 'Producto', tipo: 'select', origen: 'productos', texto: 'nombre',
                soloCrear: true
            },
            { nombre: 'entra_cantidad', etiqueta: 'Cantidad', tipo: 'number', step: '1' },
            { nombre: 'entra_factura', etiqueta: 'Factura', tipo: 'text' },
            { nombre: 'entra_stand', etiqueta: 'Stand', tipo: 'text' },
            { nombre: 'entra_ubicacion', etiqueta: 'Ubicación', tipo: 'text' }
        ],
        vacio: () => ({
            entra_producto_id: '', entra_cantidad: '', entra_factura: '', entra_stand: '',
            entra_ubicacion: ''
        }),
        desdeRegistro: (r) => ({
            entra_producto_id: r.producto_id, entra_cantidad: r.cantidad, entra_factura:
                r.factura, entra_stand: r.stand, entra_ubicacion: r.ubicacion
        }),
        validar: validarEntrada, limpiar: limpiarEntrada
    }
};
export const listaEntidades = Object.keys(entidades);
export function formatear(valor, formato) {
    if (formato === 'moneda') return Number(valor).toLocaleString('es-CO', {
        style: 'currency', currency: 'COP',
        maximumFractionDigits: 0
    });
    if (formato === 'sino') return valor ? 'Sí' : 'No';
    return valor ?? '—';
}