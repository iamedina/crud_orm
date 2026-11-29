'use client';
import { useEffect, useRef } from 'react';

export default function Modal({ children, onClose, titleId }) {
  const contenedor = useRef(null);
  const cerrar = useRef(onClose);
  cerrar.current = onClose;

  useEffect(() => {
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function manejarTecla(evento) {
      if (evento.key === 'Escape') cerrar.current();
    }

    document.addEventListener('keydown', manejarTecla);
    contenedor.current?.querySelector('input, select, textarea, button')?.focus();

    return () => {
      document.body.style.overflow = overflowAnterior;
      document.removeEventListener('keydown', manejarTecla);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={(evento) => evento.target === evento.currentTarget && cerrar.current()}
    >
      <div
        ref={contenedor}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-2xl dark:bg-slate-900"
      >
        {children}
      </div>
    </div>
  );
}
