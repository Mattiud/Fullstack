import { useId, useRef, useState } from 'react';
import styled from 'styled-components';
import { formatearTamano } from '../../utils/formato';
import { BotonPequeno, TextoAyuda } from '../ui';
import Icono from '../Icono';

const Zona = styled.div`
  border: 1.5px dashed
    ${({ theme, $activa }) =>
      $activa ? theme.colores.primario : theme.colores.bordeTarjeta};
  background: ${({ theme, $activa }) =>
    $activa ? theme.colores.lateral : theme.colores.superficieSuave};
  transition:
    border-color 0.16s ease,
    background-color 0.16s ease;
  border-radius: ${({ theme }) => theme.radio};
  padding: ${({ theme }) => theme.espacio[6]};
  display: grid;
  justify-items: center;
  gap: 8px;
  text-align: center;
  color: ${({ theme }) => theme.colores.textoSuave};
`;

// Zona "arrastrar archivos aquí" del mockup 1f, con selector de archivo accesible.
// Los textos se pueden adaptar para otros archivos (por ejemplo, el logo de informes).
export default function ZonaCarga({
  limites,
  subiendo,
  progreso,
  onArchivo,
  etiqueta = 'Adjuntar documento',
  textoSubiendo = 'Subiendo documento…',
  textoAyuda,
}) {
  const id = useId();
  const entradaRef = useRef(null);
  const [activa, setActiva] = useState(false);

  function recibir(archivos) {
    const [archivo] = archivos;
    if (archivo) onArchivo(archivo);
    if (entradaRef.current) entradaRef.current.value = '';
  }

  return (
    <Zona
      $activa={activa}
      onDragOver={(evento) => {
        evento.preventDefault();
        setActiva(true);
      }}
      onDragLeave={() => setActiva(false)}
      onDrop={(evento) => {
        evento.preventDefault();
        setActiva(false);
        if (!subiendo) recibir(evento.dataTransfer.files);
      }}
    >
      {subiendo ? (
        <span role="status">
          {textoSubiendo} {progreso}%
        </span>
      ) : (
        <>
          <span>Arrastrar archivos aquí</span>
          <BotonPequeno
            type="button"
            $variante="secundario"
            onClick={() => entradaRef.current?.click()}
          >
            <Icono nombre="subirArchivo" />
            Seleccionar archivo
          </BotonPequeno>
        </>
      )}
      <input
        ref={entradaRef}
        id={id}
        type="file"
        hidden
        aria-label={etiqueta}
        accept={[...limites.extensiones, ...limites.mimes].join(',')}
        onChange={(evento) => recibir(evento.target.files)}
      />
      <TextoAyuda>
        {textoAyuda ??
          `PDF, DOC o DOCX · máximo ${formatearTamano(limites.maxBytes)}`}
      </TextoAyuda>
    </Zona>
  );
}
