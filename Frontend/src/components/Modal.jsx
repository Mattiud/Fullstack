import { useEffect, useId, useRef } from 'react';
import styled from 'styled-components';
import { BotonIcono } from './ui';
import Icono from './Icono';

// Ventana modal con formulario (por ejemplo, el registro de diagnóstico del mockup 1g).
// El foco queda dentro del cuadro y Escape equivale a cerrar. Se dibuja bajo las
// confirmaciones (ModalConfirmacion) para que estas aparezcan por encima.

const Fondo = styled.div`
  position: fixed;
  inset: 0;
  z-index: 40;
  background: ${({ theme }) => theme.overlay};
  display: flex;
  align-items: center;
  justify-content: center;
  padding: ${({ theme }) => theme.espacio[4]};

  @media (max-width: ${({ theme }) => theme.movil}) {
    align-items: flex-end;
    padding: 0;
  }
`;

const Cuadro = styled.div`
  width: min(${({ $ancho }) => $ancho}px, 100%);
  max-height: 100%;
  display: flex;
  flex-direction: column;
  background: ${({ theme }) => theme.colores.superficie};
  border-radius: ${({ theme }) => theme.radio};
  box-shadow: ${({ theme }) => theme.sombraElevada};
  overflow: hidden;

  &:focus {
    outline: none;
  }

  @media (max-width: ${({ theme }) => theme.movil}) {
    max-height: 94dvh;
    border-radius: ${({ theme }) => `${theme.radio} ${theme.radio} 0 0`};
  }
`;

const Cabecera = styled.div`
  flex: none;
  min-height: 60px;
  padding: ${({ theme }) => `${theme.espacio[3]} ${theme.espacio[3]} ${theme.espacio[3]} ${theme.espacio[6]}`};
  border-bottom: 1px solid ${({ theme }) => theme.colores.bordeSuave};
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: ${({ theme }) => theme.espacio[3]};

  h2 {
    margin: 0;
    font-size: ${({ theme }) => theme.texto.md};
    font-weight: ${({ theme }) => theme.peso.semi};
  }

  @media (max-width: ${({ theme }) => theme.movil}) {
    padding-left: ${({ theme }) => theme.espacio[4]};
  }
`;

const Contenido = styled.div`
  padding: ${({ theme }) => theme.espacio[6]};
  overflow-y: auto;
  overscroll-behavior: contain;

  @media (max-width: ${({ theme }) => theme.movil}) {
    padding: ${({ theme }) => theme.espacio[4]};
  }
`;

const Pie = styled.div`
  flex: none;
  padding: ${({ theme }) => `${theme.espacio[3]} ${theme.espacio[6]}`};
  border-top: 1px solid ${({ theme }) => theme.colores.bordeSuave};
  background: ${({ theme }) => theme.colores.superficieSuave};
  color: ${({ theme }) => theme.colores.textoSuave};
  font-size: ${({ theme }) => theme.texto.sm};
`;

const ENFOCABLES =
  'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href]';

export default function Modal({
  titulo,
  pie,
  ancho = 760,
  onCerrar,
  children,
}) {
  const id = useId();
  const cuadroRef = useRef(null);

  // Foco inicial en el primer campo y regreso al elemento anterior al cerrar.
  useEffect(() => {
    const anterior = document.activeElement;
    const campo = cuadroRef.current?.querySelector(
      'input:not(:disabled), select:not(:disabled), textarea:not(:disabled)'
    );
    (campo ?? cuadroRef.current)?.focus();
    return () => {
      if (anterior instanceof HTMLElement && anterior.isConnected)
        anterior.focus();
    };
  }, []);

  function handleKeyDown(evento) {
    if (evento.key === 'Escape') {
      evento.preventDefault();
      onCerrar();
      return;
    }
    if (evento.key !== 'Tab') return;
    const enfocables = [...cuadroRef.current.querySelectorAll(ENFOCABLES)];
    if (enfocables.length === 0) return;
    const primero = enfocables[0];
    const ultimo = enfocables[enfocables.length - 1];
    if (evento.shiftKey && document.activeElement === primero) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primero.focus();
    }
  }

  return (
    <Fondo>
      <Cuadro
        ref={cuadroRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-titulo`}
        tabIndex={-1}
        $ancho={ancho}
        onKeyDown={handleKeyDown}
      >
        <Cabecera>
          <h2 id={`${id}-titulo`}>{titulo}</h2>
          <BotonIcono
            type="button"
            $variante="fantasma"
            aria-label="Cerrar"
            onClick={onCerrar}
          >
            <Icono nombre="cerrar" />
          </BotonIcono>
        </Cabecera>
        <Contenido>{children}</Contenido>
        {pie && <Pie>{pie}</Pie>}
      </Cuadro>
    </Fondo>
  );
}
