import { useEffect, useState } from 'react';
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../../context/useAuth';
import { useNotificaciones } from '../../context/useNotificaciones';
import { formatearRut } from '../../utils/rut';
import {
  cambiarEstadoMenor,
  listarDocumentos,
  obtenerMenor,
} from '../../api/menores';
import { mensajeDeError } from '../../api/client';
import { PERMISOS } from '../../constants/auth';
import { formatearDia, iniciales } from '../../utils/formato';
import EncabezadoPagina, {
  CuerpoPagina,
} from '../../components/EncabezadoPagina';
import DocumentosMenor from '../../components/documentos/DocumentosMenor';
import ProfesionalesAsignados from '../../components/menores/ProfesionalesAsignados';
import HistorialMenor from '../../components/menores/HistorialMenor';
import Icono from '../../components/Icono';
import DiagnosticosMenor from '../../components/diagnosticos/DiagnosticosMenor';
import DiagnosticoVigente from '../../components/diagnosticos/DiagnosticoVigente';
import { listarDiagnosticosMenor } from '../../api/diagnosticos';
import SesionesMenor from '../../components/sesiones/SesionesMenor';
import { listarSesionesMenor } from '../../api/sesiones';
import InformesMenor from '../../components/informes/InformesMenor';
import { listarInformesMenor } from '../../api/informes';
import {
  Alerta,
  Avatar,
  Boton,
  BotonEnlazado,
  Cargando,
  Chip,
  CuerpoPanel,
  EncabezadoPanel,
  estadosInteractivos,
  Panel,
  TituloSeccion,
} from '../../components/ui';

// Pantalla 1f de los mockups. La pestaña de informes solo aparece para quien los emite
// (el administrador no accede a los informes).

// Pestañas bajo el encabezado, sobre la misma superficie blanca. En pantallas
// angostas se desplazan de lado con un degradado que indica que hay más.
const Pestanas = styled.div`
  position: relative;
  display: flex;
  gap: ${({ theme }) => theme.espacio[1]};
  padding: 0 ${({ theme }) => theme.espacio[6]};
  background: ${({ theme }) => theme.colores.superficie};
  border-bottom: 1px solid ${({ theme }) => theme.colores.bordeSuave};
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  @media (max-width: ${({ theme }) => theme.movil}) {
    padding: 0 ${({ theme }) => theme.espacio[2]};
    mask-image: linear-gradient(to right, #000 85%, transparent);
  }
`;

const Pestana = styled.button`
  position: relative;
  min-height: 48px;
  padding: 0 ${({ theme }) => theme.espacio[3]};
  border: none;
  background: none;
  color: ${({ theme, $activa }) =>
    $activa ? theme.colores.primarioOscuro : theme.colores.textoSuave};
  font-weight: ${({ theme, $activa }) =>
    $activa ? theme.peso.semi : theme.peso.medio};
  white-space: nowrap;
  ${estadosInteractivos}

  &::after {
    content: '';
    position: absolute;
    left: ${({ theme }) => theme.espacio[2]};
    right: ${({ theme }) => theme.espacio[2]};
    bottom: -1px;
    height: 3px;
    border-radius: 3px 3px 0 0;
    background: ${({ theme, $activa }) =>
      $activa ? theme.colores.primario : 'transparent'};
    transition: background-color 0.16s ease;
  }

  &:hover {
    color: ${({ theme }) => theme.colores.texto};
  }

  &:hover::after {
    background: ${({ theme, $activa }) =>
      $activa ? theme.colores.primario : theme.colores.bordeTarjeta};
  }

  &:focus-visible {
    box-shadow: inset 0 0 0 2px ${({ theme }) => theme.colores.primario};
    border-radius: ${({ theme }) => theme.radioControl};
  }
`;

const Contador = styled.span`
  margin-left: 6px;
  padding: 1px 7px;
  border-radius: ${({ theme }) => theme.radioPildora};
  background: ${({ theme }) => theme.colores.superficieSuave};
  color: ${({ theme }) => theme.colores.textoSuave};
  font-size: ${({ theme }) => theme.texto.xs};
  font-weight: ${({ theme }) => theme.peso.semi};
  font-variant-numeric: tabular-nums;
`;

const Columnas = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.espacio[6]};
  grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr));
  align-items: start;
`;

const Datos = styled.dl`
  margin: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(170px, 100%), 1fr));
  gap: ${({ theme }) => `${theme.espacio[4]} ${theme.espacio[5]}`};

  dt {
    color: ${({ theme }) => theme.colores.textoSuave};
    font-size: ${({ theme }) => theme.texto.sm};
    font-weight: ${({ theme }) => theme.peso.medio};
  }

  dd {
    margin: 2px 0 0;
    overflow-wrap: anywhere;
    font-variant-numeric: tabular-nums;
  }
`;

const Texto = styled.p`
  margin: 0;
  white-space: pre-wrap;
`;

function Dato({ etiqueta, children }) {
  return (
    <div>
      <dt>{etiqueta}</dt>
      <dd>{children || '—'}</dd>
    </div>
  );
}

const PESTANAS = [
  { id: 'resumen', etiqueta: 'Resumen' },
  { id: 'diagnosticos', etiqueta: 'Diagnósticos' },
  { id: 'sesiones', etiqueta: 'Sesiones' },
  { id: 'documentos', etiqueta: 'Documentos' },
  { id: 'informes', etiqueta: 'Informes', permiso: PERMISOS.INFORMES_EMITIR },
  { id: 'historial', etiqueta: 'Historial', permiso: PERMISOS.HISTORIAL_LEER },
];

export default function FichaMenor() {
  const { menorId } = useParams();
  const location = useLocation();
  const [parametros, setParametros] = useSearchParams();
  const { tienePermiso } = useAuth();
  const [menor, setMenor] = useState(null);
  const [documentos, setDocumentos] = useState(null);
  const [diagnosticos, setDiagnosticos] = useState(null);
  const [sesiones, setSesiones] = useState(null);
  // null si el usuario no emite informes (no se consultan).
  const [informes, setInformes] = useState(null);
  const [error, setError] = useState('');
  const { notificar, confirmar } = useNotificaciones();
  const navigate = useNavigate();
  // Se incrementa con cada cambio para refrescar el historial.
  const [version, setVersion] = useState(0);

  // Aviso enviado por el formulario al guardar: se muestra una vez y se descarta
  // del historial del navegador para que no se repita al recargar.
  const avisoRecibido = location.state?.aviso;
  useEffect(() => {
    if (!avisoRecibido) return;
    notificar({ tipo: 'exito', mensaje: avisoRecibido });
    navigate(`${location.pathname}${location.search}`, {
      replace: true,
      state: null,
    });
  }, [avisoRecibido, notificar, navigate, location.pathname, location.search]);

  const puedeEditar = tienePermiso(PERMISOS.EXPEDIENTES_ESCRIBIR);
  const emiteInformes = tienePermiso(PERMISOS.INFORMES_EMITIR);
  const pestanas = PESTANAS.filter(
    (p) => !p.permiso || tienePermiso(p.permiso)
  );
  const pestana = pestanas.some((p) => p.id === parametros.get('pestana'))
    ? parametros.get('pestana')
    : 'resumen';

  useEffect(() => {
    let vigente = true;
    setMenor(null);
    setError('');
    Promise.all([
      obtenerMenor(menorId),
      listarDocumentos(menorId),
      listarDiagnosticosMenor(menorId),
      listarSesionesMenor(menorId),
      emiteInformes ? listarInformesMenor(menorId) : null,
    ])
      .then(
        ([
          datosMenor,
          datosDocumentos,
          datosDiagnosticos,
          datosSesiones,
          datosInformes,
        ]) => {
          if (!vigente) return;
          setMenor(datosMenor);
          setDocumentos(datosDocumentos);
          setDiagnosticos(datosDiagnosticos);
          setSesiones(datosSesiones);
          setInformes(datosInformes);
        }
      )
      .catch((err) => {
        if (vigente)
          setError(mensajeDeError(err, 'No se pudo cargar el expediente'));
      });
    return () => {
      vigente = false;
    };
  }, [menorId, emiteInformes]);

  function actualizar(menorActualizado, mensaje) {
    setMenor(menorActualizado);
    setVersion((v) => v + 1);
    if (mensaje) notificar({ tipo: 'exito', mensaje });
  }

  // Tras registrar un diagnóstico se vuelve a pedir el listado (datos de resumen).
  async function handleDiagnosticoGuardado(_diagnostico, mensaje) {
    notificar({ tipo: 'exito', mensaje });
    setVersion((v) => v + 1);
    try {
      setDiagnosticos(await listarDiagnosticosMenor(menorId));
    } catch (err) {
      notificar({
        tipo: 'error',
        mensaje: mensajeDeError(err, 'No se pudo actualizar el listado'),
      });
    }
  }

  async function handleEstado() {
    try {
      if (menor.activo) {
        const actualizado = await confirmar({
          titulo: 'Desactivar ficha',
          mensaje: `La ficha de ${menor.nombre} quedará inactiva. Sus datos se conservarán y podrá reactivarse.`,
          textoConfirmar: 'Desactivar',
          textoProcesando: 'Desactivando…',
          accion: () => cambiarEstadoMenor(menor._id, false),
        });
        if (actualizado)
          actualizar(actualizado, 'Ficha desactivada correctamente');
      } else {
        actualizar(
          await cambiarEstadoMenor(menor._id, true),
          'Ficha reactivada correctamente'
        );
      }
    } catch (err) {
      notificar({
        tipo: 'error',
        mensaje: mensajeDeError(
          err,
          'No fue posible cambiar el estado de la ficha'
        ),
      });
    }
  }

  if (error) {
    return (
      <>
        <EncabezadoPagina titulo="Expediente no disponible" />
        <CuerpoPagina>
          <Alerta role="alert">{error}</Alerta>
          <Link to="/menores">Volver al listado de menores</Link>
        </CuerpoPagina>
      </>
    );
  }

  if (!menor || !documentos || !diagnosticos || !sesiones) {
    return <Cargando role="status">Cargando expediente…</Cargando>;
  }

  const resumen = [
    menor.curso,
    menor.apoderado && `Apoderado: ${menor.apoderado.nombre}`,
    menor.apoderado?.telefono,
  ]
    .filter(Boolean)
    .join(' · ');

  // Cantidad de registros que muestra cada pestaña.
  const cantidades = {
    diagnosticos: diagnosticos.length,
    sesiones: sesiones.length,
    documentos: documentos.documentos.length,
    informes: informes?.length,
  };

  return (
    <>
      <EncabezadoPagina
        migas={<Link to="/menores">Menores</Link>}
        inicio={
          <Avatar $tamano={52} aria-hidden="true">
            {iniciales(menor.nombre)}
          </Avatar>
        }
        titulo={`${menor.nombre} · ${menor.edad} años`}
        complemento={!menor.activo && <Chip $tono="neutro">Inactivo</Chip>}
        detalle={resumen}
      >
        {puedeEditar && (
          <>
            <BotonEnlazado
              to={`/menores/${menor._id}/editar`}
              $variante="edicion"
            >
              <Icono nombre="editar" />
              Editar ficha
            </BotonEnlazado>
            <Boton
              type="button"
              $variante={menor.activo ? 'peligro' : 'secundario'}
              onClick={handleEstado}
            >
              <Icono nombre={menor.activo ? 'desactivar' : 'activar'} />
              {menor.activo ? 'Desactivar' : 'Reactivar'}
            </Boton>
          </>
        )}
      </EncabezadoPagina>

      <Pestanas role="tablist" aria-label="Secciones del expediente">
        {pestanas.map((p) => (
          <Pestana
            key={p.id}
            type="button"
            role="tab"
            id={`pestana-${p.id}`}
            aria-label={
              cantidades[p.id] === undefined
                ? p.etiqueta
                : `${p.etiqueta} (${cantidades[p.id]})`
            }
            aria-selected={pestana === p.id}
            aria-controls={`panel-${p.id}`}
            $activa={pestana === p.id}
            onClick={() => setParametros({ pestana: p.id }, { replace: true })}
          >
            {p.etiqueta}
            {cantidades[p.id] !== undefined && (
              <Contador aria-hidden="true">{cantidades[p.id]}</Contador>
            )}
          </Pestana>
        ))}
      </Pestanas>

      <CuerpoPagina
        role="tabpanel"
        id={`panel-${pestana}`}
        aria-labelledby={`pestana-${pestana}`}
      >
        {pestana === 'resumen' && (
          <Columnas>
            <Panel aria-labelledby="titulo-antecedentes">
              <EncabezadoPanel>
                <TituloSeccion id="titulo-antecedentes">
                  Antecedentes
                </TituloSeccion>
              </EncabezadoPanel>
              <CuerpoPanel>
                <Datos>
                  <Dato etiqueta="Fecha de nacimiento">
                    {formatearDia(menor.fechaNacimiento)}
                  </Dato>
                  <Dato etiqueta="RUT">{formatearRut(menor.rut)}</Dato>
                  <Dato etiqueta="Establecimiento">
                    {menor.establecimiento}
                  </Dato>
                  <Dato etiqueta="Curso">{menor.curso}</Dato>
                  <Dato etiqueta="Apoderado">
                    {menor.apoderado &&
                      `${menor.apoderado.nombre} (${menor.apoderado.parentesco})`}
                  </Dato>
                  <Dato etiqueta="Teléfono del apoderado">
                    {menor.apoderado?.telefono}
                  </Dato>
                  <Dato etiqueta="Ingreso">
                    {formatearDia(menor.fechaIngreso)}
                  </Dato>
                </Datos>
              </CuerpoPanel>
            </Panel>
            <Panel aria-labelledby="titulo-relevantes">
              <EncabezadoPanel>
                <TituloSeccion id="titulo-relevantes">
                  Antecedentes relevantes
                </TituloSeccion>
              </EncabezadoPanel>
              <CuerpoPanel>
                <Texto>{menor.antecedentesRelevantes}</Texto>
              </CuerpoPanel>
            </Panel>
            <DiagnosticoVigente
              menorId={menor._id}
              diagnosticos={diagnosticos}
            />
            <ProfesionalesAsignados
              menor={menor}
              puedeAsignar={tienePermiso(PERMISOS.EXPEDIENTES_ASIGNAR)}
              onActualizado={(m) =>
                actualizar(
                  m,
                  'Profesionales asignados actualizados correctamente'
                )
              }
            />
          </Columnas>
        )}

        {pestana === 'diagnosticos' && (
          <DiagnosticosMenor
            menor={menor}
            diagnosticos={diagnosticos}
            puedeEditar={tienePermiso(PERMISOS.DIAGNOSTICOS_EDITAR)}
            onGuardado={handleDiagnosticoGuardado}
          />
        )}

        {pestana === 'sesiones' && (
          <SesionesMenor
            menor={menor}
            sesiones={sesiones}
            puedeEditar={tienePermiso(PERMISOS.SESIONES_EDITAR)}
          />
        )}

        {pestana === 'documentos' && (
          <DocumentosMenor
            menorId={menor._id}
            documentos={documentos.documentos}
            limites={documentos.limites}
            puedeEditar={puedeEditar}
            onAgregado={(documento) => {
              setDocumentos((d) => ({
                ...d,
                documentos: [documento, ...d.documentos],
              }));
              setVersion((v) => v + 1);
            }}
            onEliminado={(id) => {
              setDocumentos((d) => ({
                ...d,
                documentos: d.documentos.filter((doc) => doc._id !== id),
              }));
              setVersion((v) => v + 1);
            }}
          />
        )}

        {pestana === 'informes' && informes && (
          <InformesMenor menor={menor} informes={informes} />
        )}

        {pestana === 'historial' && (
          <HistorialMenor menorId={menor._id} version={version} />
        )}
      </CuerpoPagina>
    </>
  );
}
