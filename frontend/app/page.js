'use client';
import { useEffect, useState } from 'react';
import CrudPage from '../components/CrudPage';
import { entidades, listaEntidades } from '../services/entidades';

export default function Inicio() {
  const [actual, setActual] = useState('productos');
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const parametro = new URLSearchParams(window.location.search).get('tema');
    const guardado = localStorage.getItem('tema');
    const oscuro = parametro === 'oscuro' || parametro === 'claro'
      ? parametro === 'oscuro'
      : guardado
        ? guardado === 'oscuro'
        : window.matchMedia('(prefers-color-scheme: dark)').matches;
    setDark(oscuro);
    document.documentElement.classList.toggle('dark', oscuro);
  }, []);

  function alternarTema() {
    const siguiente = !dark;
    setDark(siguiente);
    document.documentElement.classList.toggle('dark', siguiente);
    localStorage.setItem('tema', siguiente ? 'oscuro' : 'claro');
  }

  return (
    <>
      <header className="bg-slate-900 px-4 py-4 text-white shadow-lg dark:bg-slate-900 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-xl font-semibold tracking-tight">Inventario · Next.js</h1>
          <div className="flex items-center gap-3">
            <nav className="flex flex-wrap gap-2" aria-label="Entidades">
              {listaEntidades.map((clave) => (
                <button
                  key={clave}
                  type="button"
                  aria-current={actual === clave ? 'page' : undefined}
                  className={`rounded-md px-3 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-sky-400 ${
                    actual === clave
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                  onClick={() => setActual(clave)}
                >
                  {entidades[clave].titulo}
                </button>
              ))}
            </nav>
            <button
              type="button"
              onClick={alternarTema}
              aria-label={dark ? 'Activar modo claro' : 'Activar modo oscuro'}
              title={dark ? 'Modo claro' : 'Modo oscuro'}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-sky-500 bg-sky-600 text-white shadow-sm transition-colors hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-300 dark:border-sky-400 dark:bg-sky-600 dark:text-white dark:hover:bg-sky-500"
            >
              {dark ? (
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path strokeLinecap="round" d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                </svg>
              ) : (
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 15.5A8.5 8.5 0 0 1 8.5 4a8.5 8.5 0 1 0 11.5 11.5Z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <CrudPage key={actual} clave={actual} />
      </main>
    </>
  );
}
