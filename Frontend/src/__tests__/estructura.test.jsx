import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from 'styled-components';
import * as authApi from '../api/auth';
import * as menoresApi from '../api/menores';
import { theme } from '../styles/theme';
import { Alerta, Chip } from '../components/ui';
import { renderApp, usuarioAdmin, usuarioPsico } from '../test-utils';

jest.mock('../api/auth');
jest.mock('../api/menores');

// Estructura común (AppLayout): barra lateral, menú desplegable para pantallas
// angostas y enlace para saltar al contenido. Las pruebas corren sin media
// queries, así que la barra superior del menú existe pero está oculta: se busca
// con hidden: true.

beforeEach(() => {
  menoresApi.listarMenores.mockResolvedValue({
    menores: [],
    total: 0,
    pagina: 1,
    totalPaginas: 1,
  });
});

async function abrir(usuario, ruta = '/menores') {
  authApi.obtenerSesion.mockResolvedValue(usuario);
  const user = userEvent.setup();
  const resultado = renderApp(ruta);
  await screen.findByRole('navigation', { name: 'Principal' });
  return { user, ...resultado };
}

function botonMenu() {
  return screen.getByRole('button', { name: 'Abrir menú', hidden: true });
}

describe('Estructura de la aplicación', () => {
  test('el enlace «Ir al contenido» apunta al contenido principal', async () => {
    await abrir(usuarioPsico);
    const enlace = screen.getByRole('link', { name: 'Ir al contenido' });
    expect(enlace).toHaveAttribute('href', '#contenido');
    expect(screen.getByRole('main')).toHaveAttribute('id', 'contenido');
  });

  test('la cuenta y «Cerrar sesión» están en la barra lateral junto a la navegación', async () => {
    await abrir(usuarioAdmin, '/usuarios');
    const lateral = document.getElementById('menu-lateral');
    expect(
      within(lateral).getByRole('navigation', { name: 'Principal' })
    ).toBeInTheDocument();
    expect(
      within(lateral).getByRole('button', { name: 'Cerrar sesión' })
    ).toBeInTheDocument();
    expect(
      within(lateral).getByRole('link', { name: 'Usuarios' })
    ).toBeInTheDocument();
  });

  test('el botón de menú abre el menú y Escape lo cierra devolviendo el foco', async () => {
    const { user } = await abrir(usuarioPsico);
    const boton = botonMenu();
    expect(boton).toHaveAttribute('aria-expanded', 'false');
    expect(boton).toHaveAttribute('aria-controls', 'menu-lateral');

    await user.click(boton);
    expect(boton).toHaveAttribute('aria-expanded', 'true');
    expect(document.body.style.overflow).toBe('hidden');
    // El foco pasa al primer control del menú: el botón para cerrarlo.
    expect(document.activeElement).toHaveAttribute('aria-label', 'Cerrar menú');

    await user.keyboard('{Escape}');
    expect(boton).toHaveAttribute('aria-expanded', 'false');
    expect(document.body.style.overflow).toBe('');
    expect(boton).toHaveFocus();
  });

  test('el menú se cierra al navegar a otra pantalla', async () => {
    const { user, router } = await abrir(usuarioPsico);
    await user.click(botonMenu());
    expect(botonMenu()).toHaveAttribute('aria-expanded', 'true');

    await user.click(screen.getByRole('link', { name: 'Inicio' }));
    expect(router.state.location.pathname).toBe('/');
    expect(botonMenu()).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('Chips y alertas', () => {
  function renderConTema(contenido) {
    return render(<ThemeProvider theme={theme}>{contenido}</ThemeProvider>);
  }

  function fondo(elemento) {
    return window.getComputedStyle(elemento).backgroundColor;
  }

  test('el tono del chip comunica el estado', () => {
    renderConTema(
      <>
        <Chip $tono="exito">Vigente</Chip>
        <Chip $tono="advertencia">Borrador</Chip>
        <Chip>Etiqueta</Chip>
      </>
    );
    expect(fondo(screen.getByText('Vigente'))).toBe('rgb(236, 253, 243)');
    expect(fondo(screen.getByText('Borrador'))).toBe('rgb(255, 250, 235)');
    expect(fondo(screen.getByText('Etiqueta'))).toBe('rgb(246, 242, 244)');
  });

  test('la alerta muestra el ícono de su tipo sin alterar el texto', () => {
    renderConTema(
      <Alerta $tipo="exito" role="status">
        Cambios guardados
      </Alerta>
    );
    const alerta = screen.getByRole('status');
    expect(alerta).toHaveTextContent('Cambios guardados');
    expect(alerta.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });
});
