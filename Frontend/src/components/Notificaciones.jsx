import styled, { keyframes } from 'styled-components';
import { BotonIcono } from './ui';
import IconoAccion from './Icono';

// Avisos de éxito, advertencia y error en la esquina superior derecha (arriba y
// a todo el ancho en celular), sobre cualquier ventana abierta. No bloquean la
// página: solo cada aviso recibe clics. Cada aviso es su propia región viva
// (status para éxito, alert para advertencias y errores).

const Contenedor = styled.div`
  position: fixed;
  top: ${({ theme }) => theme.espacio[4]};
  right: ${({ theme }) => theme.espacio[4]};
  z-index: 60;
  display: grid;
  gap: ${({ theme }) => theme.espacio[3]};
  width: min(400px, calc(100vw - 32px));
  pointer-events: none;

  @media (max-width: ${({ theme }) => theme.tabletVertical}) {
    top: 64px;
    right: 12px;
    width: calc(100vw - 24px);
  }
`;

const entrada = keyframes`
  from {
    opacity: 0;
    transform: translateY(-6px);
  }
`;

const ESTILOS = {
  exito: { icono: 'exito', color: 'exito', fondo: 'exitoFondo' },
  advertencia: {
    icono: 'advertencia',
    color: 'advertencia',
    fondo: 'advertenciaFondo',
  },
  error: { icono: 'error', color: 'error', fondo: 'errorFondo' },
};

const Aviso = styled.div`
  pointer-events: auto;
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.espacio[3]};
  padding: ${({ theme }) =>
    `${theme.espacio[3]} ${theme.espacio[2]} ${theme.espacio[3]} ${theme.espacio[3]}`};
  border-radius: ${({ theme }) => theme.radio};
  border: 1px solid ${({ theme }) => theme.colores.bordeSuave};
  background: ${({ theme }) => theme.colores.superficie};
  color: ${({ theme }) => theme.colores.texto};
  box-shadow: ${({ theme }) => theme.sombraElevada};
  animation: ${entrada} 0.2s cubic-bezier(0.22, 1, 0.36, 1);

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Simbolo = styled.span`
  flex: none;
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: ${({ theme, $tipo }) => theme.colores[ESTILOS[$tipo].fondo]};
  color: ${({ theme, $tipo }) => theme.colores[ESTILOS[$tipo].color]};

  .icono {
    width: 18px;
    height: 18px;
  }
`;

const Mensaje = styled.p`
  flex: 1;
  margin: 0;
  padding-top: 5px;
  font-weight: ${({ theme }) => theme.peso.medio};
  overflow-wrap: anywhere;
`;

const TITULOS = { exito: 'Éxito', advertencia: 'Advertencia', error: 'Error' };

export default function Notificaciones({ avisos, onCerrar }) {
  return (
    <Contenedor>
      {avisos.map(({ id, tipo, mensaje }) => (
        <Aviso
          key={id}
          $tipo={tipo}
          role={tipo === 'exito' ? 'status' : 'alert'}
        >
          <span className="sr-only">{TITULOS[tipo]}:</span>
          <Simbolo $tipo={tipo} aria-hidden="true">
            <IconoAccion nombre={ESTILOS[tipo].icono} />
          </Simbolo>
          <Mensaje>{mensaje}</Mensaje>
          <BotonIcono
            type="button"
            $variante="fantasma"
            $pequeno
            aria-label="Cerrar aviso"
            onClick={() => onCerrar(id)}
          >
            <IconoAccion nombre="cerrar" />
          </BotonIcono>
        </Aviso>
      ))}
    </Contenedor>
  );
}
