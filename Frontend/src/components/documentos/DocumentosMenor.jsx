import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import {
  descargarDocumento,
  eliminarDocumento,
  subirDocumento,
} from '../../api/menores';
import { mensajeDeError } from '../../api/client';
import { useNotificaciones } from '../../context/useNotificaciones';
import { formatearFecha, formatearTamano } from '../../utils/formato';
import { validarArchivoLocal } from '../../utils/documentos';
import ZonaCarga from './ZonaCarga';
import VisorDocumento from './VisorDocumento';
import Icono from '../Icono';
import {
  BotonAccion,
  BotonPequeno,
  Chip,
  ContenedorTabla,
  CuerpoPanel,
  EncabezadoPanel,
  GrupoAcciones,
  Panel,
  Tabla,
  TextoAyuda,
  TituloSeccion,
} from '../ui';

const Seccion = styled.div`
  display: grid;
  gap: 16px;
`;

const Acciones = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
  white-space: nowrap;
`;

const Fondo = styled.div`
  position: fixed;
  inset: 0;
  background: ${({ theme }) => theme.overlay};
  display: flex;
  align-items: center;
  justify-content: center;
  padding: ${({ theme }) => theme.espacio[4]};
  z-index: 45;

  @media (max-width: ${({ theme }) => theme.movil}) {
    padding: ${({ theme }) => theme.espacio[2]};
  }
`;

const Dialogo = styled.div`
  width: min(1100px, 100%);
  height: min(90vh, 100%);
  background: ${({ theme }) => theme.colores.superficie};
  border-radius: ${({ theme }) => theme.radio};
  box-shadow: ${({ theme }) => theme.sombraElevada};
  overflow: hidden;
  display: flex;
  flex-direction: column;
  min-height: 0;

  > div:last-child {
    flex: 1;
    min-height: 0;
    padding: 12px;
  }
`;

// Visor ampliado, sobre toda la página (también sobre la barra superior en
// celular). Al abrirse enfoca "Cerrar" y bloquea el desplazamiento de la página;
// el foco queda dentro (Tab recorre solo sus botones), Escape lo cierra y al
// cerrarse el foco vuelve al elemento que lo abrió.
function VisorAmpliado({ menorId, documento, onDescargar, onCerrar }) {
  const cerrarRef = useRef(null);
  const dialogoRef = useRef(null);
  const onCerrarRef = useRef(onCerrar);
  onCerrarRef.current = onCerrar;

  useEffect(() => {
    const anterior = document.activeElement;
    const desplazamiento = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    cerrarRef.current?.focus();
    const alPresionar = (evento) => {
      if (evento.key === 'Escape') onCerrarRef.current();
    };
    window.addEventListener('keydown', alPresionar);
    return () => {
      window.removeEventListener('keydown', alPresionar);
      document.body.style.overflow = desplazamiento;
      if (anterior instanceof HTMLElement && anterior.isConnected)
        anterior.focus();
    };
  }, []);

  function handleKeyDown(evento) {
    if (evento.key !== 'Tab') return;
    const enfocables = [
      ...dialogoRef.current.querySelectorAll('button:not(:disabled), a[href]'),
    ];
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
    <Fondo onClick={onCerrar}>
      <Dialogo
        ref={dialogoRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Visor ampliado: ${documento.nombreOriginal}`}
        onClick={(evento) => evento.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <EncabezadoPanel>
          <strong>{documento.nombreOriginal}</strong>
          <Acciones>
            <BotonPequeno
              type="button"
              $variante="informativo"
              onClick={onDescargar}
            >
              <Icono nombre="descargar" />
              Descargar
            </BotonPequeno>
            <BotonPequeno
              ref={cerrarRef}
              type="button"
              $variante="secundario"
              onClick={onCerrar}
            >
              <Icono nombre="cerrar" />
              Cerrar
            </BotonPequeno>
          </Acciones>
        </EncabezadoPanel>
        <div>
          <VisorDocumento menorId={menorId} documento={documento} alto="100%" />
        </div>
      </Dialogo>
    </Fondo>
  );
}

export default function DocumentosMenor({
  menorId,
  documentos,
  limites,
  puedeEditar,
  onAgregado,
  onEliminado,
}) {
  const [seleccionado, setSeleccionado] = useState(null);
  const [ampliado, setAmpliado] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const [progreso, setProgreso] = useState(0);
  const { notificar, confirmar } = useNotificaciones();

  async function handleArchivo(archivo) {
    const errorLocal = validarArchivoLocal(archivo, limites);
    if (errorLocal) {
      notificar({ tipo: 'error', mensaje: errorLocal });
      return;
    }
    setSubiendo(true);
    setProgreso(0);
    try {
      const documento = await subirDocumento(menorId, archivo, setProgreso);
      onAgregado(documento);
      notificar({
        tipo: 'exito',
        mensaje: 'Documento adjuntado correctamente',
      });
    } catch (err) {
      notificar({
        tipo: 'error',
        mensaje: mensajeDeError(err, 'No fue posible subir el documento'),
      });
    } finally {
      setSubiendo(false);
    }
  }

  async function handleDescargar(documento) {
    try {
      await descargarDocumento(menorId, documento);
    } catch (err) {
      notificar({
        tipo: 'error',
        mensaje: mensajeDeError(err, 'No fue posible descargar el documento'),
      });
    }
  }

  async function handleEliminar(documento) {
    try {
      const eliminado = await confirmar({
        titulo: 'Eliminar documento',
        mensaje: `Se eliminará definitivamente "${documento.nombreOriginal}". Esta acción no se puede deshacer.`,
        textoConfirmar: 'Eliminar',
        textoProcesando: 'Eliminando…',
        accion: () => eliminarDocumento(menorId, documento._id),
      });
      if (!eliminado) return;
      if (seleccionado?._id === documento._id) setSeleccionado(null);
      onEliminado(documento._id);
      notificar({
        tipo: 'exito',
        mensaje: 'Documento eliminado correctamente',
      });
    } catch (err) {
      notificar({
        tipo: 'error',
        mensaje: mensajeDeError(err, 'No fue posible eliminar el documento'),
      });
    }
  }

  return (
    <Seccion>
      <Panel aria-labelledby="titulo-documentos">
        <EncabezadoPanel>
          <TituloSeccion id="titulo-documentos">
            Documentos adjuntos
          </TituloSeccion>
        </EncabezadoPanel>
        <CuerpoPanel>
          <Seccion>
            {documentos.length === 0 ? (
              <TextoAyuda as="p">
                Este expediente aún no tiene documentos adjuntos.
              </TextoAyuda>
            ) : (
              <ContenedorTabla>
                <Tabla $apilable>
                  <thead>
                    <tr>
                      <th scope="col">Documento</th>
                      <th scope="col">Tipo</th>
                      <th scope="col">Tamaño</th>
                      <th scope="col">Cargado</th>
                      <th scope="col">
                        <span className="sr-only">Acciones</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {documentos.map((documento) => (
                      <tr key={documento._id}>
                        <td data-label="Documento">
                          {documento.nombreOriginal}
                        </td>
                        <td data-label="Tipo">
                          <Chip>{documento.tipo.toUpperCase()}</Chip>
                        </td>
                        <td data-label="Tamaño">
                          {formatearTamano(documento.tamano)}
                        </td>
                        <td data-label="Cargado">
                          {formatearFecha(documento.createdAt)}
                          <TextoAyuda as="div">
                            {documento.subidoPor?.nombre}
                          </TextoAyuda>
                        </td>
                        <td data-label="">
                          <GrupoAcciones>
                            <BotonAccion
                              type="button"
                              aria-label={`Ver ${documento.nombreOriginal}`}
                              onClick={() => setSeleccionado(documento)}
                            >
                              <Icono nombre="ver" />
                              Ver
                            </BotonAccion>
                            <BotonAccion
                              type="button"
                              aria-label={`Descargar ${documento.nombreOriginal}`}
                              onClick={() => handleDescargar(documento)}
                            >
                              <Icono nombre="descargar" />
                              Descargar
                            </BotonAccion>
                            {puedeEditar && (
                              <>
                                <BotonAccion
                                  type="button"
                                  $peligro
                                  aria-label={`Eliminar ${documento.nombreOriginal}`}
                                  onClick={() => handleEliminar(documento)}
                                >
                                  <Icono nombre="eliminar" />
                                  Eliminar
                                </BotonAccion>
                              </>
                            )}
                          </GrupoAcciones>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Tabla>
              </ContenedorTabla>
            )}
            {puedeEditar && (
              <ZonaCarga
                limites={limites}
                subiendo={subiendo}
                progreso={progreso}
                onArchivo={handleArchivo}
              />
            )}
          </Seccion>
        </CuerpoPanel>
      </Panel>

      {seleccionado && (
        <Panel aria-label={`Vista de ${seleccionado.nombreOriginal}`}>
          <EncabezadoPanel>
            <strong>{seleccionado.nombreOriginal}</strong>
            <Acciones>
              <BotonPequeno
                type="button"
                $variante="informativo"
                onClick={() => setAmpliado(true)}
              >
                <Icono nombre="ampliar" />
                Ampliar
              </BotonPequeno>
              <BotonPequeno
                type="button"
                $variante="informativo"
                onClick={() => handleDescargar(seleccionado)}
              >
                <Icono nombre="descargar" />
                Descargar
              </BotonPequeno>
              <BotonPequeno
                type="button"
                $variante="secundario"
                onClick={() => setSeleccionado(null)}
              >
                <Icono nombre="cerrar" />
                Cerrar
              </BotonPequeno>
            </Acciones>
          </EncabezadoPanel>
          <CuerpoPanel>
            {ampliado ? (
              <TextoAyuda as="p">
                El documento está abierto en el visor ampliado.
              </TextoAyuda>
            ) : (
              <VisorDocumento menorId={menorId} documento={seleccionado} />
            )}
          </CuerpoPanel>
        </Panel>
      )}

      {seleccionado && ampliado && (
        <VisorAmpliado
          menorId={menorId}
          documento={seleccionado}
          onDescargar={() => handleDescargar(seleccionado)}
          onCerrar={() => setAmpliado(false)}
        />
      )}
    </Seccion>
  );
}
