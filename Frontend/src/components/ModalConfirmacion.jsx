import { useEffect, useId, useRef } from 'react';
import styled from 'styled-components';
import { Boton } from './ui';
import Icono from './Icono';

// Confirmación centrada que bloquea la página hasta que el usuario decide. El foco
// empieza en "Cancelar", queda dentro del cuadro y Escape equivale a cancelar.

const Fondo = styled.div`
  position: fixed;
  inset: 0;
  z-index: 50;
  background: ${({ theme }) => theme.overlay};
  display: flex;
  align-items: center;
  justify-content: center;
  padding: ${({ theme }) => theme.espacio[4]};
`;

const Cuadro = styled.div`
  width: min(480px, 100%);
  padding: ${({ theme }) => theme.espacio[6]};
  display: grid;
  grid-template-columns: auto 1fr;
  gap: ${({ theme }) => `${theme.espacio[2]} ${theme.espacio[4]}`};
  background: ${({ theme }) => theme.colores.superficie};
  border-radius: ${({ theme }) => theme.radio};
  box-shadow: ${({ theme }) => theme.sombraElevada};

  @media (max-width: ${({ theme }) => theme.movil}) {
    padding: ${({ theme }) => theme.espacio[5]};
  }
`;

// Ícono en un círculo tonal: advertencia en rojo para acciones destructivas,
// información en rosado para las demás.
const Simbolo = styled.span`
  grid-row: span 2;
  width: 44px;
  height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: ${({ theme, $peligro }) =>
    $peligro ? theme.colores.errorFondo : theme.colores.lateral};
  color: ${({ theme, $peligro }) =>
    $peligro ? theme.colores.error : theme.colores.primario};

  .icono {
    width: 22px;
    height: 22px;
  }
`;

const Titulo = styled.h2`
  margin: 0;
  align-self: center;
  font-size: ${({ theme }) => theme.texto.md};
  font-weight: ${({ theme }) => theme.peso.semi};
`;

const Mensaje = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colores.textoSuave};
`;

const Botones = styled.div`
  grid-column: 1 / -1;
  display: flex;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.espacio[3]};
  margin-top: ${({ theme }) => theme.espacio[4]};

  @media (max-width: ${({ theme }) => theme.movil}) {
    flex-direction: column;

    > * {
      width: 100%;
    }
  }
`;

export default function ModalConfirmacion({
  titulo,
  mensaje,
  textoConfirmar = 'Confirmar',
  textoCancelar = 'Cancelar',
  textoProcesando = 'Procesando…',
  peligro = true,
  procesando,
  onConfirmar,
  onCancelar,
}) {
  const id = useId();
  const cuadroRef = useRef(null);
  const cancelarRef = useRef(null);

  // Foco inicial en "Cancelar" (opción segura) y regreso al elemento anterior al cerrar.
  useEffect(() => {
    const anterior = document.activeElement;
    cancelarRef.current?.focus();
    return () => {
      if (anterior instanceof HTMLElement && anterior.isConnected)
        anterior.focus();
    };
  }, []);

  function handleKeyDown(evento) {
    if (evento.key === 'Escape') {
      evento.preventDefault();
      if (!procesando) onCancelar();
      return;
    }
    if (evento.key !== 'Tab') return;
    const botones = [
      ...cuadroRef.current.querySelectorAll('button:not(:disabled)'),
    ];
    if (botones.length === 0) {
      evento.preventDefault();
      return;
    }
    const primero = botones[0];
    const ultimo = botones[botones.length - 1];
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
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={`${id}-titulo`}
        aria-describedby={`${id}-mensaje`}
        onKeyDown={handleKeyDown}
      >
        <Simbolo $peligro={peligro} aria-hidden="true">
          <Icono nombre={peligro ? 'advertencia' : 'info'} />
        </Simbolo>
        <Titulo id={`${id}-titulo`}>{titulo}</Titulo>
        <Mensaje id={`${id}-mensaje`}>{mensaje}</Mensaje>
        <Botones>
          <Boton
            ref={cancelarRef}
            type="button"
            $variante="secundario"
            onClick={onCancelar}
            disabled={procesando}
          >
            {textoCancelar}
          </Boton>
          <Boton
            type="button"
            $variante={peligro ? 'destructivo' : 'primario'}
            onClick={onConfirmar}
            disabled={procesando}
            $cargando={procesando}
          >
            {procesando ? textoProcesando : textoConfirmar}
          </Boton>
        </Botones>
      </Cuadro>
    </Fondo>
  );
}
