import { useState } from 'react';
import styled from 'styled-components';
import {
  actualizarUsuario,
  asignarPasswordTemporal,
  eliminarUsuario,
} from '../../api/users';
import { mensajeDeError } from '../../api/client';
import { NOMBRES_ROLES, ROLES } from '../../constants/auth';
import { useNotificaciones } from '../../context/useNotificaciones';
import { formatearFecha, iniciales } from '../../utils/formato';
import { validarNombre, validarPassword } from '../../utils/validacion';
import {
  Avatar,
  BotonAccion,
  BotonPequeno,
  Campo,
  Chip,
  Entrada,
  ErrorCampo,
  Etiqueta,
  GrupoAcciones,
  Selector,
  TextoAyuda,
} from '../ui';
import Icono from '../Icono';

const Acciones = styled(GrupoAcciones)`
  flex-wrap: nowrap;
  white-space: nowrap;
`;

const Persona = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-weight: ${({ theme }) => theme.peso.semi};
`;

const Edicion = styled.div`
  display: grid;
  gap: 14px;
  padding: 4px 0 6px;
`;

const FilaCampos = styled.form`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: flex-end;

  > div {
    flex: 1 1 200px;
    max-width: 280px;
  }
`;

const Botones = styled.div`
  display: flex;
  gap: 8px;
`;

export default function FilaUsuario({
  usuario,
  esPropio,
  onActualizado,
  onEliminado,
}) {
  const { notificar, confirmar } = useNotificaciones();
  const [editando, setEditando] = useState(false);
  const [valores, setValores] = useState({
    nombre: usuario.nombre,
    rol: usuario.rol,
  });
  const [passwordTemporal, setPasswordTemporal] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  async function guardar(accion, aviso) {
    setGuardando(true);
    setError('');
    try {
      const actualizado = await accion();
      onActualizado(actualizado);
      notificar({ tipo: 'exito', mensaje: aviso });
      return true;
    } catch (err) {
      notificar({
        tipo: 'error',
        mensaje: mensajeDeError(err, 'No fue posible guardar los cambios'),
      });
      return false;
    } finally {
      setGuardando(false);
    }
  }

  function abrirEdicion() {
    setValores({ nombre: usuario.nombre, rol: usuario.rol });
    setPasswordTemporal('');
    setError('');
    setEditando(true);
  }

  async function handleEstado() {
    if (!usuario.activo) {
      guardar(
        () => actualizarUsuario(usuario._id, { activo: true }),
        `Se activó la cuenta de ${usuario.nombre}.`
      );
      return;
    }
    try {
      const actualizado = await confirmar({
        titulo: 'Desactivar cuenta',
        mensaje: `${usuario.nombre} no podrá iniciar sesión hasta que su cuenta se vuelva a activar.`,
        textoConfirmar: 'Desactivar',
        textoProcesando: 'Desactivando…',
        accion: () => actualizarUsuario(usuario._id, { activo: false }),
      });
      if (!actualizado) return;
      onActualizado(actualizado);
      notificar({
        tipo: 'exito',
        mensaje: `Se desactivó la cuenta de ${usuario.nombre}.`,
      });
    } catch (err) {
      notificar({
        tipo: 'error',
        mensaje: mensajeDeError(err, 'No fue posible desactivar la cuenta'),
      });
    }
  }

  // Eliminación definitiva. El servidor la rechaza si la cuenta tiene información
  // asociada y explica qué hacer (desactivarla); ese mensaje se muestra tal cual.
  async function handleEliminar() {
    try {
      const eliminado = await confirmar({
        titulo: 'Eliminar cuenta',
        mensaje: `Se eliminará definitivamente la cuenta de ${usuario.nombre} (${usuario.email}). Esta acción no se puede deshacer. Solo se pueden eliminar cuentas sin información asociada; en los demás casos, desactívela.`,
        textoConfirmar: 'Eliminar',
        textoProcesando: 'Eliminando…',
        accion: () => eliminarUsuario(usuario._id),
      });
      if (!eliminado) return;
      onEliminado(usuario._id);
      notificar({
        tipo: 'exito',
        mensaje: `Se eliminó la cuenta de ${usuario.nombre}.`,
      });
    } catch (err) {
      notificar({
        tipo: 'error',
        mensaje: mensajeDeError(err, 'No fue posible eliminar la cuenta'),
      });
    }
  }

  async function handleGuardarEdicion(evento) {
    evento.preventDefault();
    const errorNombre = validarNombre(valores.nombre);
    if (errorNombre) {
      setError(errorNombre);
      return;
    }
    const cambios = {};
    if (valores.nombre.trim() !== usuario.nombre)
      cambios.nombre = valores.nombre.trim();
    if (valores.rol !== usuario.rol) cambios.rol = valores.rol;
    if (Object.keys(cambios).length === 0) {
      setEditando(false);
      return;
    }
    const aviso = cambios.rol
      ? `Se cambió el rol de ${usuario.nombre} a ${NOMBRES_ROLES[cambios.rol]}.`
      : `Se actualizó la cuenta de ${usuario.nombre}.`;
    if (await guardar(() => actualizarUsuario(usuario._id, cambios), aviso)) {
      setEditando(false);
    }
  }

  async function handlePasswordTemporal(evento) {
    evento.preventDefault();
    const errorPassword = validarPassword(passwordTemporal);
    if (errorPassword) {
      setError(errorPassword);
      return;
    }
    const ok = await guardar(
      () => asignarPasswordTemporal(usuario._id, passwordTemporal),
      `Se asignó una contraseña temporal a ${usuario.nombre}.`
    );
    if (ok) setPasswordTemporal('');
  }

  return (
    <>
      <tr>
        <td data-label="Usuario">
          <Persona>
            <Avatar aria-hidden="true">{iniciales(usuario.nombre)}</Avatar>
            <strong>{usuario.nombre}</strong>
          </Persona>
        </td>
        <td data-label="Correo">{usuario.email}</td>
        <td data-label="Rol">
          <Chip $tono={usuario.rol === ROLES.ADMIN ? 'primario' : 'neutro'}>
            {NOMBRES_ROLES[usuario.rol] ?? usuario.rol}
          </Chip>
        </td>
        <td data-label="Estado">
          <Chip $tono={usuario.activo ? 'exito' : 'neutro'}>
            {usuario.activo ? 'Activo' : 'Inactivo'}
          </Chip>
        </td>
        <td data-label="Último acceso">
          {formatearFecha(usuario.ultimoAcceso)}
        </td>
        <td data-label="">
          <Acciones>
            <BotonAccion
              type="button"
              onClick={editando ? () => setEditando(false) : abrirEdicion}
              aria-expanded={editando}
              aria-label={`Editar a ${usuario.nombre}`}
              disabled={guardando}
            >
              <Icono nombre="editar" />
              Editar
            </BotonAccion>
            {esPropio ? (
              <TextoAyuda>(su cuenta)</TextoAyuda>
            ) : (
              <>
                <BotonAccion
                  type="button"
                  $peligro={usuario.activo}
                  onClick={handleEstado}
                  disabled={guardando}
                  aria-label={`${usuario.activo ? 'Desactivar' : 'Activar'} a ${usuario.nombre}`}
                >
                  <Icono nombre={usuario.activo ? 'desactivar' : 'activar'} />
                  {usuario.activo ? 'Desactivar' : 'Activar'}
                </BotonAccion>
                <BotonAccion
                  type="button"
                  $peligro
                  onClick={handleEliminar}
                  disabled={guardando}
                  aria-label={`Eliminar a ${usuario.nombre}`}
                >
                  <Icono nombre="eliminar" />
                  Eliminar
                </BotonAccion>
              </>
            )}
          </Acciones>
          {!editando && error && <ErrorCampo role="alert">{error}</ErrorCampo>}
        </td>
      </tr>
      {editando && (
        <tr>
          <td colSpan={6} data-label="">
            <Edicion>
              <FilaCampos onSubmit={handleGuardarEdicion} noValidate>
                <Campo>
                  <Etiqueta htmlFor={`nombre-${usuario._id}`}>Nombre</Etiqueta>
                  <Entrada
                    id={`nombre-${usuario._id}`}
                    value={valores.nombre}
                    onChange={(evento) =>
                      setValores({ ...valores, nombre: evento.target.value })
                    }
                  />
                </Campo>
                <Campo>
                  <Etiqueta htmlFor={`rol-${usuario._id}`}>Rol</Etiqueta>
                  <Selector
                    id={`rol-${usuario._id}`}
                    value={valores.rol}
                    onChange={(evento) =>
                      setValores({ ...valores, rol: evento.target.value })
                    }
                    disabled={esPropio}
                  >
                    {Object.entries(NOMBRES_ROLES).map(([valor, nombre]) => (
                      <option key={valor} value={valor}>
                        {nombre}
                      </option>
                    ))}
                  </Selector>
                </Campo>
                <Botones>
                  <BotonPequeno type="submit" disabled={guardando}>
                    Guardar cambios
                  </BotonPequeno>
                  <BotonPequeno
                    type="button"
                    $variante="secundario"
                    onClick={() => setEditando(false)}
                  >
                    Cancelar
                  </BotonPequeno>
                </Botones>
              </FilaCampos>
              {!esPropio && (
                <FilaCampos onSubmit={handlePasswordTemporal} noValidate>
                  <Campo>
                    <Etiqueta htmlFor={`password-${usuario._id}`}>
                      Contraseña temporal
                    </Etiqueta>
                    <Entrada
                      id={`password-${usuario._id}`}
                      type="password"
                      autoComplete="new-password"
                      value={passwordTemporal}
                      onChange={(evento) =>
                        setPasswordTemporal(evento.target.value)
                      }
                    />
                  </Campo>
                  <Botones>
                    <BotonPequeno
                      type="submit"
                      $variante="secundario"
                      disabled={guardando}
                    >
                      Asignar contraseña temporal
                    </BotonPequeno>
                  </Botones>
                </FilaCampos>
              )}
              {error && <ErrorCampo role="alert">{error}</ErrorCampo>}
            </Edicion>
          </td>
        </tr>
      )}
    </>
  );
}
