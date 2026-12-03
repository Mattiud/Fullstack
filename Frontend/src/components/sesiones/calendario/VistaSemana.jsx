import styled from 'styled-components';
import {
  asignarCarriles,
  etiquetaDia,
  minutosDe,
} from '../../../utils/calendario';
import BloqueSesion from './BloqueSesion';

// Vista semanal del mockup 1i: una columna por día y una fila de 62 px por hora. Las
// horas van de 08:00 a 18:00 y se amplían si alguna sesión queda fuera. Las sesiones
// que se superponen se muestran lado a lado.

const ALTO_HORA = 62;
const HORA_INICIO = 8;
const HORA_FIN = 18;

const Contenedor = styled.div`
  overflow-x: auto;
  border: 1px solid ${({ theme }) => theme.colores.bordeSuave};
  box-shadow: ${({ theme }) => theme.sombraPanel};
  border-radius: ${({ theme }) => theme.radio};
  background: ${({ theme }) => theme.colores.superficie};
`;

const Grilla = styled.div`
  display: grid;
  grid-template-columns: 62px repeat(
      ${({ $dias }) => $dias},
      minmax(140px, 1fr)
    );
  min-width: ${({ $dias }) => 62 + $dias * 140}px;
`;

const Encabezado = styled.div`
  padding: 10px 9px;
  text-align: center;
  font-size: ${({ theme }) => theme.texto.sm};
  font-weight: ${({ theme }) => theme.peso.semi};
  color: ${({ theme, $hoy }) =>
    $hoy ? theme.colores.primarioOscuro : theme.colores.texto};
  border-bottom: 1px solid ${({ theme }) => theme.colores.bordeSuave};
  border-left: 1px solid ${({ theme }) => theme.colores.bordeSuave};
  background: ${({ theme, $hoy }) =>
    $hoy ? theme.colores.lateralActivo : theme.colores.superficieSuave};
`;

const Esquina = styled.div`
  border-bottom: 1px solid ${({ theme }) => theme.colores.bordeSuave};
  background: ${({ theme }) => theme.colores.superficieSuave};
`;

const EtiquetaFila = styled.div`
  padding: 6px;
  font-size: ${({ theme }) => theme.texto.xs};
  color: ${({ theme }) => theme.colores.textoSuave};
  text-align: right;
  border-bottom: 1px solid ${({ theme }) => theme.colores.bordeSuave};
`;

const CeldaSinHorario = styled.div`
  padding: 5px;
  display: grid;
  gap: 4px;
  align-content: start;
  border-left: 1px solid ${({ theme }) => theme.colores.bordeSuave};
  border-bottom: 1px solid ${({ theme }) => theme.colores.bordeSuave};
`;

const Horas = styled.div`
  color: ${({ theme }) => theme.colores.textoSuave};
  font-size: ${({ theme }) => theme.texto.sm};

  div {
    height: ${ALTO_HORA}px;
    padding: 4px 6px;
    text-align: right;
  }
`;

const Dia = styled.div`
  position: relative;
  height: ${({ $alto }) => $alto}px;
  border-left: 1px solid ${({ theme }) => theme.colores.bordeSuave};
  background: repeating-linear-gradient(
    ${({ theme }) => theme.colores.superficie},
    ${({ theme }) => theme.colores.superficie} ${ALTO_HORA - 1}px,
    ${({ theme }) => theme.colores.bordeSuave} ${ALTO_HORA - 1}px,
    ${({ theme }) => theme.colores.bordeSuave} ${ALTO_HORA}px
  );
`;

const dosDigitos = (n) => String(n).padStart(2, '0');
const tieneHorario = (sesion) => Boolean(sesion.horaInicio && sesion.horaFin);

export default function VistaSemana({ dias, sesiones, hoy }) {
  const porDia = new Map(dias.map((dia) => [dia, []]));
  for (const sesion of sesiones) {
    porDia.get(sesion.fecha.slice(0, 10))?.push(sesion);
  }

  const conHorario = sesiones.filter(tieneHorario);
  const inicio = Math.min(
    HORA_INICIO,
    ...conHorario.map((s) => Math.floor(minutosDe(s.horaInicio) / 60))
  );
  const fin = Math.max(
    HORA_FIN,
    ...conHorario.map((s) => Math.ceil(minutosDe(s.horaFin) / 60))
  );
  const horas = Array.from({ length: fin - inicio }, (_, i) => inicio + i);
  const haySinHorario = sesiones.some((s) => !tieneHorario(s));

  return (
    <Contenedor>
      <Grilla $dias={dias.length}>
        <Esquina />
        {dias.map((dia) => (
          <Encabezado key={dia} $hoy={dia === hoy}>
            {etiquetaDia(dia)}
            {dia === hoy && <span className="sr-only"> (hoy)</span>}
          </Encabezado>
        ))}

        {haySinHorario && (
          <>
            <EtiquetaFila>Sin horario</EtiquetaFila>
            {dias.map((dia) => (
              <CeldaSinHorario
                key={dia}
                role="group"
                aria-label={`Sin horario ${etiquetaDia(dia)}`}
              >
                {porDia
                  .get(dia)
                  .filter((s) => !tieneHorario(s))
                  .map((sesion) => (
                    <BloqueSesion key={sesion._id} sesion={sesion} compacto />
                  ))}
              </CeldaSinHorario>
            ))}
          </>
        )}

        <Horas aria-hidden="true">
          {horas.map((hora) => (
            <div key={hora}>{dosDigitos(hora)}:00</div>
          ))}
        </Horas>
        {dias.map((dia) => {
          const delDia = porDia.get(dia).filter(tieneHorario);
          const carriles = asignarCarriles(delDia);
          return (
            <Dia
              key={dia}
              role="group"
              aria-label={etiquetaDia(dia)}
              $alto={horas.length * ALTO_HORA}
            >
              {delDia.map((sesion) => {
                const desde = minutosDe(sesion.horaInicio) - inicio * 60;
                const duracion =
                  minutosDe(sesion.horaFin) - minutosDe(sesion.horaInicio);
                const { carril, carriles: total } = carriles.get(sesion._id);
                return (
                  <BloqueSesion
                    key={sesion._id}
                    sesion={sesion}
                    style={{
                      position: 'absolute',
                      top: `${(desde / 60) * ALTO_HORA + 2}px`,
                      // Altura según la duración; el bloque la usa para poder
                      // expandirse al pasar el mouse.
                      '--alto': `${Math.max((duracion / 60) * ALTO_HORA - 4, 24)}px`,
                      left: `calc(${(carril * 100) / total}% + 4px)`,
                      width: `calc(${100 / total}% - 8px)`,
                    }}
                  />
                );
              })}
            </Dia>
          );
        })}
      </Grilla>
    </Contenedor>
  );
}
