import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { listarInformes } from '../../api/informes';
import { mensajeDeError } from '../../api/client';
import { estadoInforme, tonoEstadoInforme } from '../../constants/informes';
import { formatearDia, formatearFecha } from '../../utils/formato';
import EncabezadoPagina, {
  CuerpoPagina,
} from '../../components/EncabezadoPagina';
import {
  Alerta,
  BotonEnlazado,
  BotonIcono,
  Cargando,
  Chip,
  ContenedorTabla,
  EnlaceAccion,
  Tabla,
  TextoAyuda,
} from '../../components/ui';
import Icono from '../../components/Icono';

// Listado general de informes psicopedagógicos. El backend devuelve solo los de los
// menores a los que el profesional tiene acceso, sin el contenido de los informes.

const EnlaceMenor = styled(Link)`
  font-weight: 700;
  color: inherit;
`;

const Pie = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  color: ${({ theme }) => theme.colores.textoSuave};
`;

const Paginas = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

export default function ListadoInformes() {
  const [pagina, setPagina] = useState(1);
  const [resultado, setResultado] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let vigente = true;
    listarInformes({ pagina })
      .then((datos) => {
        if (!vigente) return;
        setResultado(datos);
        setError('');
      })
      .catch((err) => {
        if (vigente)
          setError(mensajeDeError(err, 'No se pudo cargar el listado'));
      });
    return () => {
      vigente = false;
    };
  }, [pagina]);

  const totalPaginas = resultado
    ? Math.max(1, Math.ceil(resultado.total / resultado.limite))
    : 1;

  return (
    <>
      <EncabezadoPagina
        titulo={
          <>
            Informes{' '}
            {resultado && (
              <TextoAyuda as="span">({resultado.total})</TextoAyuda>
            )}
          </>
        }
      >
        <BotonEnlazado to="/informes/nuevo">
          <Icono nombre="agregar" />
          Nuevo informe
        </BotonEnlazado>
      </EncabezadoPagina>
      <CuerpoPagina>
        {error && <Alerta role="alert">{error}</Alerta>}
        {!resultado && !error && (
          <Cargando role="status">Cargando informes…</Cargando>
        )}
        {resultado?.informes.length === 0 && (
          <TextoAyuda as="p">Aún no hay informes registrados.</TextoAyuda>
        )}
        {resultado?.informes.length > 0 && (
          <>
            <ContenedorTabla $tarjeta $apilable>
              <Tabla $apilable>
                <thead>
                  <tr>
                    <th scope="col">Menor</th>
                    <th scope="col">Fecha del informe</th>
                    <th scope="col">Estado</th>
                    <th scope="col">Última modificación</th>
                    <th scope="col">Profesional</th>
                    <th scope="col">
                      <span className="sr-only">Acciones</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {resultado.informes.map((informe) => (
                    <tr key={informe._id}>
                      <td data-label="Menor">
                        <EnlaceMenor
                          to={`/menores/${informe.menor._id}?pestana=informes`}
                        >
                          {informe.menor.nombre}
                        </EnlaceMenor>
                      </td>
                      <td data-label="Fecha del informe">
                        {formatearDia(informe.fechaInforme)}
                      </td>
                      <td data-label="Estado">
                        <Chip $tono={tonoEstadoInforme(informe)}>
                          {estadoInforme(informe)}
                        </Chip>
                      </td>
                      <td data-label="Última modificación">
                        {formatearFecha(informe.contenidoActualizadoEn)}
                      </td>
                      <td data-label="Profesional">
                        {informe.creadoPor?.nombre ?? '—'}
                      </td>
                      <td data-label="">
                        <EnlaceAccion
                          to={`/menores/${informe.menor._id}/informes/${informe._id}`}
                          aria-label={`Abrir informe de ${informe.menor.nombre} del ${formatearDia(informe.fechaInforme)}`}
                        >
                          <Icono nombre="pdf" />
                          Abrir
                        </EnlaceAccion>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Tabla>
            </ContenedorTabla>
            <Pie>
              <span>
                Mostrando {resultado.informes.length} de {resultado.total}
              </span>
              <Paginas>
                <BotonIcono
                  $pequeno
                  type="button"
                  $variante="secundario"
                  aria-label="Página anterior"
                  disabled={pagina <= 1}
                  onClick={() => setPagina((p) => p - 1)}
                >
                  <Icono nombre="anterior" />
                </BotonIcono>
                <span>
                  {pagina} / {totalPaginas}
                </span>
                <BotonIcono
                  $pequeno
                  type="button"
                  $variante="secundario"
                  aria-label="Página siguiente"
                  disabled={pagina >= totalPaginas}
                  onClick={() => setPagina((p) => p + 1)}
                >
                  <Icono nombre="siguiente" />
                </BotonIcono>
              </Paginas>
            </Pie>
          </>
        )}
      </CuerpoPagina>
    </>
  );
}
