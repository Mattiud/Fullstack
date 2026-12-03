import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError } from 'axios';
import * as authApi from '../api/auth';
import client, { registrarVencimiento } from '../api/client';
import { renderApp, usuarioAdmin, usuarioPsico } from '../test-utils';

jest.mock('../api/auth');
jest.mock('../api/users');
jest.mock('../api/audit');
// API que consulta el panel de inicio.
jest.mock('../api/menores');
jest.mock('../api/diagnosticos');
jest.mock('../api/sesiones');
jest.mock('../api/informes');
jest.mock('../api/actividad');

const MINUTO = 60 * 1000;
const AVISO = /Su sesión se cerró por inactividad/;

// Canal entre pestañas simulado (jsdom no incluye BroadcastChannel).
class CanalFalso {
  constructor(nombre) {
    this.nombre = nombre;
    this.enviados = [];
    this.onmessage = null;
    this.cerrado = false;
    CanalFalso.instancias.push(this);
  }

  postMessage(datos) {
    this.enviados.push(datos);
  }

  close() {
    this.cerrado = true;
  }
}
CanalFalso.instancias = [];
const canal = () => CanalFalso.instancias.find((c) => !c.cerrado);

const instante = (msDesdeAhora) =>
  new Date(Date.now() + msDesdeAhora).toISOString();

// El servidor informa en cada respuesta el vencimiento (X-Sesion-Vence) y el instante
// desde el que una actividad renueva la sesión (X-Sesion-Renovable).
function informarSesion(venceEn, renovableEn = venceEn - 19 * MINUTO) {
  act(() => {
    registrarVencimiento(instante(venceEn), instante(renovableEn));
  });
}

async function avanzar(ms) {
  await act(async () => {
    await jest.advanceTimersByTimeAsync(ms);
  });
}

async function iniciar(usuario = usuarioPsico) {
  authApi.obtenerSesion.mockResolvedValue(usuario);
  const resultado = renderApp('/');
  await screen.findByRole('heading', { name: 'Panel de inicio' });
  return resultado;
}

function rechazarCon401(data) {
  client.defaults.adapter = async (config) => {
    throw new AxiosError('Error', 'ERR_BAD_REQUEST', config, null, {
      status: 401,
      data,
      headers: {},
      config,
    });
  };
}

function enInicioDeSesionConAviso() {
  expect(
    screen.getByRole('heading', { name: 'Iniciar sesión' })
  ).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent(AVISO);
}

beforeEach(() => {
  CanalFalso.instancias = [];
  globalThis.BroadcastChannel = CanalFalso;
});

afterEach(() => {
  jest.useRealTimers();
  delete globalThis.BroadcastChannel;
  client.defaults.adapter = undefined;
});

describe('Página abierta sin interacción', () => {
  test.each([
    ['psicopedagogo', usuarioPsico],
    ['administrador', usuarioAdmin],
  ])(
    'al vencer, el %s vuelve al inicio de sesión con un aviso',
    async (_rol, usuario) => {
      const { router } = await iniciar(usuario);
      // Al comprobar con el servidor, la sesión ya no es válida.
      authApi.obtenerSesion.mockResolvedValue(null);
      informarSesion(50);

      expect(
        await screen.findByRole('heading', { name: 'Iniciar sesión' })
      ).toBeInTheDocument();
      expect(screen.getByRole('status')).toHaveTextContent(AVISO);
      expect(router.state.location.pathname).toBe('/login');
      // La comprobación es automática: no cuenta como actividad.
      expect(authApi.obtenerSesion).toHaveBeenCalledTimes(2);
      expect(authApi.registrarActividad).not.toHaveBeenCalled();
      // Las demás pestañas reciben el cierre.
      expect(canal().enviados).toEqual([
        { tipo: 'cierre', motivo: 'inactividad' },
      ]);
    }
  );

  test('si el reloj local va adelantado, vuelve a comprobar hasta que vence', async () => {
    await iniciar();
    jest.useFakeTimers();
    informarSesion(50);

    // Primera comprobación: el servidor aún la da por vigente, con el mismo vencimiento.
    await avanzar(1100);
    expect(authApi.obtenerSesion).toHaveBeenCalledTimes(2);
    expect(
      screen.getByRole('heading', { name: 'Panel de inicio' })
    ).toBeInTheDocument();

    // La comprobación se reprograma y cierra cuando el servidor la da por vencida.
    authApi.obtenerSesion.mockResolvedValue(null);
    await avanzar(6100);
    expect(authApi.obtenerSesion).toHaveBeenCalledTimes(3);
    enInicioDeSesionConAviso();
  });

  test('al volver a la pestaña con la sesión vencida se cierra de inmediato', async () => {
    await iniciar();
    jest.useFakeTimers();
    authApi.obtenerSesion.mockResolvedValue(null);
    informarSesion(50);
    // Pasó el vencimiento, pero aún no el temporizador de comprobación.
    await avanzar(100);
    expect(authApi.obtenerSesion).toHaveBeenCalledTimes(1);

    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    enInicioDeSesionConAviso();
  });
});

describe('Usuario trabajando', () => {
  test('la interacción informa actividad solo cuando el servidor admite renovar', async () => {
    authApi.registrarActividad.mockResolvedValue();
    await iniciar();

    // Renovada hace un momento: todavía no corresponde informar.
    informarSesion(20 * MINUTO, 30 * 1000);
    fireEvent.keyDown(window, { key: 'a' });
    fireEvent.pointerDown(window);
    fireEvent.pointerMove(window);
    fireEvent.scroll(window);
    expect(authApi.registrarActividad).not.toHaveBeenCalled();

    // Ya es renovable: mover el mouse mantiene abierta la sesión.
    informarSesion(19 * MINUTO, -1000);
    fireEvent.pointerMove(window);
    await waitFor(() =>
      expect(authApi.registrarActividad).toHaveBeenCalledTimes(1)
    );
    // Las interacciones siguientes no repiten el aviso de inmediato.
    fireEvent.keyDown(window, { key: 'b' });
    fireEvent.pointerMove(window);
    expect(authApi.registrarActividad).toHaveBeenCalledTimes(1);
  });

  test('si otra pestaña renovó la sesión, no se cierra', async () => {
    await iniciar();
    authApi.obtenerSesion.mockImplementation(async () => {
      // El servidor responde con el nuevo vencimiento.
      registrarVencimiento(instante(20 * MINUTO), instante(MINUTO));
      return usuarioPsico;
    });
    informarSesion(50);

    await waitFor(() => expect(authApi.obtenerSesion).toHaveBeenCalledTimes(2));
    await new Promise((resolver) => setTimeout(resolver, 300));
    expect(
      screen.getByRole('heading', { name: 'Panel de inicio' })
    ).toBeInTheDocument();
    expect(screen.queryByText(AVISO)).not.toBeInTheDocument();
  });
});

describe('Problemas de conexión', () => {
  test('si falla el aviso de actividad, se reintenta sin saturar al servidor', async () => {
    authApi.registrarActividad.mockRejectedValue(new Error('Network Error'));
    await iniciar();
    jest.useFakeTimers();
    informarSesion(19 * MINUTO, -1000);

    fireEvent.keyDown(window, { key: 'a' });
    await act(async () => {});
    expect(authApi.registrarActividad).toHaveBeenCalledTimes(1);
    fireEvent.pointerMove(window);
    fireEvent.keyDown(window, { key: 'b' });
    expect(authApi.registrarActividad).toHaveBeenCalledTimes(1);

    // Tras el intervalo de espera, la siguiente interacción lo reintenta.
    await avanzar(16 * 1000);
    authApi.registrarActividad.mockResolvedValue();
    fireEvent.pointerMove(window);
    await act(async () => {});
    expect(authApi.registrarActividad).toHaveBeenCalledTimes(2);
    expect(
      screen.getByRole('heading', { name: 'Panel de inicio' })
    ).toBeInTheDocument();
  });

  test('sin conexión al vencer, reintenta y luego cierra la sesión local', async () => {
    await iniciar();
    jest.useFakeTimers();
    authApi.obtenerSesion.mockRejectedValue(new Error('Network Error'));
    informarSesion(50);

    // Reintentos durante el margen: la sesión sigue abierta.
    await avanzar(1100 + 45 * 1000);
    expect(authApi.obtenerSesion).toHaveBeenCalledTimes(5);
    expect(
      screen.getByRole('heading', { name: 'Panel de inicio' })
    ).toBeInTheDocument();

    // Pasado el margen sin poder confirmarla, se cierra localmente.
    await avanzar(15 * 1000);
    enInicioDeSesionConAviso();
  });
});

describe('Varias pestañas', () => {
  test('un cierre por inactividad en otra pestaña cierra esta', async () => {
    const { router } = await iniciar();
    act(() => {
      canal().onmessage({ data: { tipo: 'cierre', motivo: 'inactividad' } });
    });
    enInicioDeSesionConAviso();
    expect(router.state.location.pathname).toBe('/login');
    // No se reenvía el aviso.
    expect(canal().enviados).toEqual([]);
  });

  test('cerrar sesión manualmente avisa a las demás pestañas, sin aviso de inactividad', async () => {
    authApi.logout.mockResolvedValue();
    await iniciar();
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
    expect(
      await screen.findByRole('heading', { name: 'Iniciar sesión' })
    ).toBeInTheDocument();
    expect(screen.queryByText(AVISO)).not.toBeInTheDocument();
    expect(canal().enviados).toEqual([{ tipo: 'cierre', motivo: null }]);
  });

  test('un cierre manual en otra pestaña cierra esta sin aviso', async () => {
    await iniciar();
    act(() => {
      canal().onmessage({ data: { tipo: 'cierre', motivo: null } });
    });
    expect(
      screen.getByRole('heading', { name: 'Iniciar sesión' })
    ).toBeInTheDocument();
    expect(screen.queryByText(AVISO)).not.toBeInTheDocument();
  });
});

describe('Uso después del vencimiento', () => {
  test('un rechazo por inactividad en cualquier solicitud cierra con aviso', async () => {
    const { router } = await iniciar();
    rechazarCon401({
      error: 'Su sesión se cerró por inactividad. Inicie sesión nuevamente.',
      codigo: 'SESION_EXPIRADA',
    });
    await act(async () => {
      await expect(client.get('/menores')).rejects.toBeInstanceOf(AxiosError);
    });

    expect(
      await screen.findByRole('heading', { name: 'Iniciar sesión' })
    ).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(AVISO);
    expect(router.state.location.pathname).toBe('/login');
  });

  test('sin cookie tras el vencimiento, el rechazo también se informa como inactividad', async () => {
    await iniciar();
    // El navegador ya descartó la cookie vencida: el servidor no envía el código.
    informarSesion(-10);
    rechazarCon401({ error: 'Debe iniciar sesión' });
    await act(async () => {
      await expect(client.get('/menores')).rejects.toBeInstanceOf(AxiosError);
    });
    expect(
      await screen.findByRole('heading', { name: 'Iniciar sesión' })
    ).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(AVISO);
  });

  test('tras el cierre se puede iniciar sesión nuevamente', async () => {
    const user = userEvent.setup();
    await iniciar();
    authApi.obtenerSesion.mockResolvedValue(null);
    informarSesion(50);
    await screen.findByRole('heading', { name: 'Iniciar sesión' });

    authApi.login.mockResolvedValue(usuarioPsico);
    await user.type(
      screen.getByLabelText('Correo electrónico'),
      'psico@ejemplo.cl'
    );
    await user.type(screen.getByLabelText('Contraseña'), 'ClaveFicticia1');
    await user.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(
      await screen.findByRole('heading', { name: 'Panel de inicio' })
    ).toBeInTheDocument();
    expect(screen.queryByText(AVISO)).not.toBeInTheDocument();
  });
});
