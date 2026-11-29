'use client';
import { useState } from 'react';
import CrudPage from '../components/CrudPage';
import { entidades, listaEntidades } from '../services/entidades';
export default function Inicio() {
  const [actual, setActual] = useState('productos');
  return (
    <>
      <header className="topbar">
        <h1>Inventario · Next.js</h1>
        <nav className="tabs">
          {listaEntidades.map((clave) => (
            <button key={clave} className={`tab ${actual === clave ? 'activo' : ''}`} onClick={() =>
              setActual(clave)}>
              {entidades[clave].titulo}
            </button>
          ))}
        </nav>
      </header>
      <main>
        <CrudPage key={actual} clave={actual} />
      </main>
    </>
  )
};