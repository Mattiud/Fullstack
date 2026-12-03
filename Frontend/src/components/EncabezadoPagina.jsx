import { useEffect } from 'react';
import styled from 'styled-components';
import { Migas } from './ui';

const Barra = styled.header`
  min-height: 72px;
  padding: ${({ theme }) => `${theme.espacio[4]} ${theme.espacio[8]}`};
  background: ${({ theme }) => theme.colores.superficie};
  border-bottom: 1px solid ${({ theme }) => theme.colores.bordeSuave};
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => `${theme.espacio[3]} ${theme.espacio[4]}`};

  @media (max-width: ${({ theme }) => theme.movil}) {
    padding: ${({ theme }) => `${theme.espacio[4]} ${theme.espacio[4]}`};
  }
`;

const Titulos = styled.div`
  flex: 1 1 260px;
  min-width: 0;
  display: grid;
  gap: 2px;
`;

const LineaTitulo = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 10px;
  min-width: 0;
`;

const TituloPagina = styled.h1`
  margin: 0;
  font-size: ${({ theme }) => theme.texto.lg};
  font-weight: ${({ theme }) => theme.peso.semi};
  letter-spacing: -0.01em;
  overflow-wrap: anywhere;
`;

const Detalle = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.texto.sm};
  color: ${({ theme }) => theme.colores.textoSuave};
`;

const Acciones = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: ${({ theme }) => `${theme.espacio[2]} ${theme.espacio[3]}`};

  @media (max-width: ${({ theme }) => theme.movil}) {
    flex: 1 1 100%;
    justify-content: flex-start;
  }
`;

export const CuerpoPagina = styled.div`
  width: 100%;
  padding: ${({ theme }) => `${theme.espacio[6]} ${theme.espacio[8]}`};
  display: grid;
  gap: ${({ theme }) => theme.espacio[6]};
  align-content: start;
  min-width: 0;

  @media (max-width: ${({ theme }) => theme.tabletVertical}) {
    padding: ${({ theme }) => `${theme.espacio[5]} ${theme.espacio[5]}`};
  }

  @media (max-width: ${({ theme }) => theme.movil}) {
    padding: ${({ theme }) => theme.espacio[4]};
    gap: ${({ theme }) => theme.espacio[4]};
  }
`;

// Encabezado de cada pantalla: ruta de navegación opcional, título (con un
// complemento opcional, como un chip de estado), una línea de detalle y las
// acciones de la pantalla a la derecha.
export default function EncabezadoPagina({
  titulo,
  migas,
  complemento,
  detalle,
  inicio,
  children,
}) {
  // Título de la pestaña del navegador según la pantalla (WCAG 2.4.2).
  useEffect(() => {
    if (typeof titulo === 'string') {
      document.title = `${titulo} · SGP Psicopedagogía`;
    }
  }, [titulo]);

  return (
    <Barra>
      {inicio}
      <Titulos>
        {migas && <Migas>{migas}</Migas>}
        <LineaTitulo>
          <TituloPagina>{titulo}</TituloPagina>
          {complemento}
        </LineaTitulo>
        {detalle && <Detalle>{detalle}</Detalle>}
      </Titulos>
      {children && <Acciones>{children}</Acciones>}
    </Barra>
  );
}
