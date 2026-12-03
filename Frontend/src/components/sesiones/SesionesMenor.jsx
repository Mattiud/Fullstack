import styled from 'styled-components';
import { horario, resumenObjetivos } from '../../constants/sesiones';
import { formatearDia } from '../../utils/formato';
import { ChipAsistencia, ChipEstadoSesion } from './EstadoSesion';
import {
  BotonEnlazado,
  ContenedorTabla,
  CuerpoPanel,
  EncabezadoPanel,
  EnlaceAccion,
  Panel,
  Tabla,
  TextoAyuda,
  TituloSeccion,
} from '../ui';
import Icono from '../Icono';

const Chips = styled.div`
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
`;

// Pestaña "Sesiones" de la ficha del menor: borradores primero y luego el historial
// de sesiones planificadas, de la más reciente a la más antigua.
export default function SesionesMenor({ menor, sesiones, puedeEditar }) {
  return (
    <Panel aria-labelledby="titulo-sesiones">
      <EncabezadoPanel>
        <TituloSeccion id="titulo-sesiones">Sesiones</TituloSeccion>
        {puedeEditar && (
          <BotonEnlazado to={`/sesiones/nueva?menor=${menor._id}`}>
            <Icono nombre="agregar" />
            Nueva sesión
          </BotonEnlazado>
        )}
      </EncabezadoPanel>
      <CuerpoPanel>
        {sesiones.length === 0 ? (
          <TextoAyuda as="p">
            Aún no hay sesiones registradas para este menor.
          </TextoAyuda>
        ) : (
          <ContenedorTabla>
            <Tabla $apilable>
              <thead>
                <tr>
                  <th scope="col">Sesión</th>
                  <th scope="col">Fecha</th>
                  <th scope="col">Horario</th>
                  <th scope="col">Objetivos</th>
                  <th scope="col">Profesional</th>
                  <th scope="col">Estado</th>
                  <th scope="col">
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {sesiones.map((sesion) => {
                  const nombre = sesion.numero
                    ? `Sesión ${sesion.numero}`
                    : 'Borrador';
                  return (
                    <tr key={sesion._id}>
                      <td data-label="Sesión">{nombre}</td>
                      <td data-label="Fecha">{formatearDia(sesion.fecha)}</td>
                      <td data-label="Horario">{horario(sesion)}</td>
                      <td data-label="Objetivos">{resumenObjetivos(sesion)}</td>
                      <td data-label="Profesional">
                        {sesion.profesional?.nombre ?? '—'}
                      </td>
                      <td data-label="Estado">
                        <Chips>
                          <ChipEstadoSesion estado={sesion.estado} />
                          {sesion.asistencia && (
                            <ChipAsistencia asistencia={sesion.asistencia} />
                          )}
                        </Chips>
                      </td>
                      <td data-label="">
                        <EnlaceAccion
                          to={`/menores/${menor._id}/sesiones/${sesion._id}`}
                          aria-label={`Ver ${nombre.toLowerCase()}`}
                        >
                          <Icono nombre="ver" />
                          Ver
                        </EnlaceAccion>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Tabla>
          </ContenedorTabla>
        )}
      </CuerpoPanel>
    </Panel>
  );
}
