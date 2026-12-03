import { useState } from 'react';
import styled from 'styled-components';
import {
  NOMBRES_ESTADOS_DIAGNOSTICO,
  TONOS_ESTADO_DIAGNOSTICO,
  etiquetaVersion,
} from '../../constants/diagnosticos';
import { formatearDia, formatearFecha } from '../../utils/formato';
import ModalDiagnostico from './ModalDiagnostico';
import TipoDiagnostico from './TipoDiagnostico';
import {
  Boton,
  Chip,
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

const Autor = styled.span`
  display: block;
  color: ${({ theme }) => theme.colores.textoSuave};
  font-size: ${({ theme }) => theme.texto.sm};
`;

// Pestaña "Diagnósticos" de la ficha del menor.
export default function DiagnosticosMenor({
  menor,
  diagnosticos,
  puedeEditar,
  onGuardado,
}) {
  const [registrando, setRegistrando] = useState(false);

  return (
    <Panel aria-labelledby="titulo-diagnosticos">
      <EncabezadoPanel>
        <TituloSeccion id="titulo-diagnosticos">Diagnósticos</TituloSeccion>
        {puedeEditar && (
          <Boton type="button" onClick={() => setRegistrando(true)}>
            <Icono nombre="agregar" />
            Nuevo diagnóstico
          </Boton>
        )}
      </EncabezadoPanel>
      <CuerpoPanel>
        {diagnosticos.length === 0 ? (
          <TextoAyuda as="p">
            Aún no hay diagnósticos registrados para este menor.
          </TextoAyuda>
        ) : (
          <ContenedorTabla>
            <Tabla $apilable>
              <thead>
                <tr>
                  <th scope="col">Tipo</th>
                  <th scope="col">Fecha de evaluación</th>
                  <th scope="col">Estado</th>
                  <th scope="col">Versión</th>
                  <th scope="col">Última modificación</th>
                  <th scope="col">
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {diagnosticos.map((diagnostico) => (
                  <tr key={diagnostico._id}>
                    <td data-label="Tipo">
                      <TipoDiagnostico diagnostico={diagnostico} />
                    </td>
                    <td data-label="Fecha de evaluación">
                      {formatearDia(diagnostico.fechaEvaluacion)}
                    </td>
                    <td data-label="Estado">
                      <Chip
                        $tono={TONOS_ESTADO_DIAGNOSTICO[diagnostico.estado]}
                      >
                        {NOMBRES_ESTADOS_DIAGNOSTICO[diagnostico.estado]}
                      </Chip>
                    </td>
                    <td data-label="Versión">{etiquetaVersion(diagnostico)}</td>
                    <td data-label="Última modificación">
                      {formatearFecha(diagnostico.updatedAt)}
                      <Autor>{diagnostico.actualizadoPor?.nombre}</Autor>
                    </td>
                    <td data-label="">
                      <EnlaceAccion
                        to={`/menores/${menor._id}/diagnosticos/${diagnostico._id}`}
                        aria-label={`Ver diagnóstico ${diagnostico.tipo || 'sin tipo'}`}
                      >
                        <Icono nombre="ver" />
                        Ver
                      </EnlaceAccion>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Tabla>
          </ContenedorTabla>
        )}
      </CuerpoPanel>
      {registrando && (
        <ModalDiagnostico
          menor={{ _id: menor._id, nombre: menor.nombre }}
          onCerrar={() => setRegistrando(false)}
          onGuardado={(diagnostico, mensaje) => {
            setRegistrando(false);
            onGuardado(diagnostico, mensaje);
          }}
        />
      )}
    </Panel>
  );
}
