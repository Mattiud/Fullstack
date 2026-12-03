const request = require('supertest');
const jwt = require('jsonwebtoken');
const User = require('../src/models/User');
const { ROLES } = require('../src/config/roles');
const config = require('../src/config/env');
const {
  app,
  PASSWORD,
  usarBaseDeDatosDePrueba,
  crearUsuario,
  iniciarSesion,
  cookieDeSesion,
  buscarAuditoria,
} = require('./helpers');

usarBaseDeDatosDePrueba();

describe('POST /api/auth/login', () => {
  test('inicia sesión con credenciales válidas y emite una cookie HttpOnly', async () => {
    const user = await crearUsuario();

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: PASSWORD });

    expect(res.status).toBe(200);
    expect(res.body.usuario).toMatchObject({ email: user.email, rol: ROLES.PSICOPEDAGOGO });
    expect(res.body.usuario.permisos).toEqual(
      expect.arrayContaining(['expedientes:leer'])
    );
    expect(res.body.usuario).not.toHaveProperty('passwordHash');
    expect(res.body.usuario).not.toHaveProperty('versionSesion');

    const cookie = cookieDeSesion(res);
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/SameSite=Strict/);
    expect(cookie).toMatch(/Path=\/api/);
    // El token solo viaja en la cookie, nunca en el cuerpo.
    const token = cookie.split(';')[0].split('=')[1];
    expect(JSON.stringify(res.body)).not.toContain(token);

    expect(await buscarAuditoria({ accion: 'LOGIN_EXITOSO', usuario: user._id })).toHaveLength(1);
  });

  test.each([ROLES.ADMIN, ROLES.PSICOPEDAGOGO])(
    'la sesión de %s dura el tiempo de inactividad configurado (token y cookie)',
    async (rol) => {
      const user = await crearUsuario({ rol });
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: user.email, password: PASSWORD });

      const duracion = config.inactividadMaximaMs / 1000;
      const cookie = cookieDeSesion(res);
      expect(cookie).toMatch(new RegExp(`Max-Age=${duracion}(;|$)`));
      const token = cookie.split(';')[0].split('=')[1];
      const { iat, exp } = jwt.decode(token);
      expect(exp - iat).toBe(duracion);
      expect(res.headers['x-sesion-vence']).toBe(new Date(exp * 1000).toISOString());
      expect(res.headers['x-sesion-renovable']).toBe(
        new Date(iat * 1000 + config.renovacionMinimaMs).toISOString()
      );
    }
  );

  test('normaliza el correo antes de buscar la cuenta', async () => {
    const user = await crearUsuario();
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: `  ${user.email.toUpperCase()} `, password: PASSWORD });
    expect(res.status).toBe(200);
  });

  test('rechaza una contraseña incorrecta con un mensaje genérico y lo registra', async () => {
    const user = await crearUsuario();

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: 'OtraClave999' });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Credenciales inválidas' });
    expect(cookieDeSesion(res)).toBeUndefined();

    const [registro] = await buscarAuditoria({ accion: 'LOGIN_FALLIDO' });
    expect(registro.detalle.motivo).toBe('password_incorrecta');
    expect(JSON.stringify(registro)).not.toContain('OtraClave999');
  });

  test('responde igual cuando la cuenta no existe', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'inexistente@prueba.cl', password: PASSWORD });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Credenciales inválidas' });
  });

  test('rechaza una cuenta deshabilitada aunque la contraseña sea correcta', async () => {
    const user = await crearUsuario({ activo: false });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: PASSWORD });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Credenciales inválidas' });
    const [registro] = await buscarAuditoria({ accion: 'LOGIN_FALLIDO' });
    expect(registro.detalle.motivo).toBe('cuenta_deshabilitada');
  });

  test('valida los datos obligatorios y rechaza operadores de consulta', async () => {
    await crearUsuario();

    const vacio = await request(app).post('/api/auth/login').send({});
    expect(vacio.status).toBe(400);

    const inyeccion = await request(app)
      .post('/api/auth/login')
      .send({ email: { $ne: null }, password: { $ne: null } });
    expect(inyeccion.status).toBe(400);
  });

  test('rechaza una contraseña más larga que el límite de bcrypt aunque comparta el prefijo', async () => {
    const password72 = `${'a'.repeat(70)}12`;
    const user = await crearUsuario({ password: password72 });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: `${password72}extra` });

    expect(res.status).toBe(401);
  });
});

describe('Sesión', () => {
  test('GET /api/auth/me sin cookie responde 401 sin registrar la comprobación inicial', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
    expect(await buscarAuditoria({ accion: 'ACCESO_NO_AUTENTICADO' })).toHaveLength(0);
  });

  test('la sesión persiste entre solicitudes (recarga de la aplicación)', async () => {
    const user = await crearUsuario();
    const agent = await iniciarSesion(user.email);

    const primera = await agent.get('/api/auth/me');
    const segunda = await agent.get('/api/auth/me');

    expect(primera.status).toBe(200);
    expect(segunda.status).toBe(200);
    expect(segunda.body.usuario.email).toBe(user.email);
    expect(segunda.body.usuario).not.toHaveProperty('passwordHash');
  });

  test('rechaza un token manipulado y lo registra', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', 'sgp_session=token.manipulado.invalido');

    expect(res.status).toBe(401);
    const [registro] = await buscarAuditoria({ accion: 'ACCESO_NO_AUTENTICADO' });
    expect(registro.detalle.motivo).toBe('token_invalido');
  });

  test('rechaza un token firmado con otro secreto', async () => {
    const user = await crearUsuario();
    const token = jwt.sign({ sv: 0 }, 'otro-secreto-cualquiera-de-al-menos-32-chars', {
      subject: String(user._id),
    });

    const res = await request(app).get('/api/auth/me').set('Cookie', `sgp_session=${token}`);
    expect(res.status).toBe(401);
  });

  test('rechaza un token vencido', async () => {
    const user = await crearUsuario();
    const token = jwt.sign(
      { sv: 0, exp: Math.floor(Date.now() / 1000) - 10 },
      process.env.JWT_SECRET,
      { subject: String(user._id) }
    );

    const res = await request(app).get('/api/auth/me').set('Cookie', `sgp_session=${token}`);
    expect(res.status).toBe(401);
  });

  test('deshabilitar la cuenta corta la sesión abierta', async () => {
    const user = await crearUsuario();
    const agent = await iniciarSesion(user.email);

    await User.updateOne({ _id: user._id }, { activo: false });
    const res = await agent.get('/api/auth/me');

    expect(res.status).toBe(401);
    const [registro] = await buscarAuditoria({ accion: 'ACCESO_NO_AUTENTICADO' });
    expect(registro.detalle.motivo).toBe('cuenta_deshabilitada');
  });
});

describe('Configuración del tiempo de inactividad', () => {
  const original = process.env.SESION_INACTIVIDAD_MINUTOS;
  afterEach(() => {
    if (original === undefined) delete process.env.SESION_INACTIVIDAD_MINUTOS;
    else process.env.SESION_INACTIVIDAD_MINUTOS = original;
  });

  function cargarConfig(valor) {
    if (valor === undefined) delete process.env.SESION_INACTIVIDAD_MINUTOS;
    else process.env.SESION_INACTIVIDAD_MINUTOS = valor;
    let cargada;
    jest.isolateModules(() => {
      cargada = require('../src/config/env');
    });
    return cargada;
  }

  test('por defecto cierra tras 20 minutos y renueva como máximo una vez por minuto', () => {
    const cargada = cargarConfig(undefined);
    expect(cargada.inactividadMaximaMs).toBe(20 * 60 * 1000);
    expect(cargada.renovacionMinimaMs).toBe(60 * 1000);
  });

  test.each(['15', '30'])('acepta %s minutos', (valor) => {
    expect(cargarConfig(valor).inactividadMaximaMs).toBe(Number(valor) * 60 * 1000);
  });

  test.each(['10', '14', '31', '720', '20.5', 'abc', ''])(
    'rechaza el valor «%s» al iniciar el servidor',
    (valor) => {
      expect(() => cargarConfig(valor)).toThrow(/SESION_INACTIVIDAD_MINUTOS/);
    }
  );
});

describe('Cierre de sesión por inactividad', () => {
  const MINUTO = 60;
  const DURACION = config.inactividadMaximaMs / 1000;
  const RENOVACION = config.renovacionMinimaMs / 1000;

  // Token firmado como lo emite el servidor, con la antigüedad indicada.
  function tokenEmitidoHace(user, segundos, duracion = DURACION) {
    const iat = Math.floor(Date.now() / 1000) - segundos;
    return jwt.sign({ sv: user.versionSesion, iat, exp: iat + duracion }, process.env.JWT_SECRET, {
      subject: String(user._id),
    });
  }

  const conCookie = (token) => `sgp_session=${token}`;

  function tokenDe(res) {
    const cookie = cookieDeSesion(res);
    return cookie ? cookie.split(';')[0].split('=')[1] : null;
  }

  test.each([ROLES.ADMIN, ROLES.PSICOPEDAGOGO])(
    'la actividad de %s renueva la sesión por el plazo completo desde ese momento',
    async (rol) => {
      const user = await crearUsuario({ rol });
      // Usuario trabajando: su última renovación fue hace 2 minutos.
      const anterior = tokenEmitidoHace(user, 2 * MINUTO);

      const res = await request(app).get('/api/menores').set('Cookie', conCookie(anterior));
      expect(res.status).toBe(200);
      const renovado = tokenDe(res);
      expect(renovado).toBeTruthy();
      const { iat, exp } = jwt.decode(renovado);
      const ahora = Math.floor(Date.now() / 1000);
      expect(exp).toBeGreaterThanOrEqual(ahora + DURACION - 5);
      expect(cookieDeSesion(res)).toMatch(new RegExp(`Max-Age=${DURACION}(;|$)`));
      expect(res.headers['x-sesion-vence']).toBe(new Date(exp * 1000).toISOString());
      expect(res.headers['x-sesion-renovable']).toBe(
        new Date((iat + RENOVACION) * 1000).toISOString()
      );

      // El token renovado sigue dando acceso.
      expect(
        (await request(app).get('/api/auth/me').set('Cookie', conCookie(renovado))).status
      ).toBe(200);
    }
  );

  test('trabajar más tiempo que el plazo de inactividad no cierra la sesión', async () => {
    const user = await crearUsuario();
    // Sesión iniciada hace casi todo el plazo; el usuario sigue usando el sistema y
    // cada solicitud la extiende.
    let token = tokenEmitidoHace(user, DURACION - 30);
    const res = await request(app).get('/api/menores').set('Cookie', conCookie(token));
    expect(res.status).toBe(200);
    token = tokenDe(res);
    const { iat, exp } = jwt.decode(token);
    expect(exp - iat).toBe(DURACION);
    expect(
      (await request(app).get('/api/informes').set('Cookie', conCookie(token))).status
    ).toBe(200);
  });

  test('se renueva como máximo una vez por minuto', async () => {
    const user = await crearUsuario();
    const reciente = tokenEmitidoHace(user, RENOVACION - 10);
    const res = await request(app).get('/api/menores').set('Cookie', conCookie(reciente));
    expect(res.status).toBe(200);
    expect(tokenDe(res)).toBeNull();
    const { iat, exp } = jwt.decode(reciente);
    expect(res.headers['x-sesion-vence']).toBe(new Date(exp * 1000).toISOString());
    expect(res.headers['x-sesion-renovable']).toBe(
      new Date((iat + RENOVACION) * 1000).toISOString()
    );
  });

  test('las comprobaciones automáticas no cuentan como actividad', async () => {
    const user = await crearUsuario();
    const anterior = tokenEmitidoHace(user, 5 * MINUTO);
    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', conCookie(anterior))
      .set('X-Solicitud-Automatica', '1');
    expect(res.status).toBe(200);
    expect(tokenDe(res)).toBeNull();
    const vence = new Date(jwt.decode(anterior).exp * 1000).toISOString();
    expect(res.body.sesionVence).toBe(vence);
    expect(res.headers['x-sesion-vence']).toBe(vence);
  });

  test.each([ROLES.ADMIN, ROLES.PSICOPEDAGOGO])(
    'tras el plazo sin actividad el backend rechaza la sesión de %s',
    async (rol) => {
      const user = await crearUsuario({ rol });
      const vencido = tokenEmitidoHace(user, DURACION + 60);
      for (const ruta of ['/api/menores', '/api/auth/me', '/api/informes']) {
        const res = await request(app).get(ruta).set('Cookie', conCookie(vencido));
        expect(res.status).toBe(401);
        expect(res.body.codigo).toBe('SESION_EXPIRADA');
        expect(cookieDeSesion(res)).toMatch(/Expires=Thu, 01 Jan 1970/);
      }
      // Ni una solicitud automática ni un aviso de actividad reviven la sesión.
      const automatica = await request(app)
        .get('/api/auth/me')
        .set('Cookie', conCookie(vencido))
        .set('X-Solicitud-Automatica', '1');
      expect(automatica.status).toBe(401);
      const actividad = await request(app)
        .post('/api/auth/actividad')
        .set('Cookie', conCookie(vencido));
      expect(actividad.status).toBe(401);
      expect(tokenDe(actividad)).toBe('');
    }
  );

  test('tras vencer, un nuevo inicio de sesión funciona con normalidad', async () => {
    const user = await crearUsuario();
    const vencido = tokenEmitidoHace(user, DURACION + 60);
    expect(
      (await request(app).get('/api/menores').set('Cookie', conCookie(vencido))).status
    ).toBe(401);

    const agent = await iniciarSesion(user.email);
    expect((await agent.get('/api/menores')).status).toBe(200);
  });

  test('POST /api/auth/actividad mantiene abierta la sesión', async () => {
    const user = await crearUsuario({ rol: ROLES.ADMIN });
    const anterior = tokenEmitidoHace(user, 3 * MINUTO);
    const res = await request(app)
      .post('/api/auth/actividad')
      .set('Cookie', conCookie(anterior));
    expect(res.status).toBe(204);
    expect(jwt.decode(tokenDe(res)).exp).toBeGreaterThan(jwt.decode(anterior).exp);

    expect((await request(app).post('/api/auth/actividad')).status).toBe(401);
  });
});

describe('POST /api/auth/logout', () => {
  test('elimina la cookie y revoca el token en el servidor', async () => {
    const user = await crearUsuario();
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: PASSWORD });
    const cookie = cookieDeSesion(login).split(';')[0];

    const res = await request(app).post('/api/auth/logout').set('Cookie', cookie);

    expect(res.status).toBe(204);
    const eliminada = cookieDeSesion(res);
    expect(eliminada).toMatch(/^sgp_session=;/);
    expect(eliminada).toMatch(/Expires=Thu, 01 Jan 1970/);
    expect(await buscarAuditoria({ accion: 'LOGOUT', usuario: user._id })).toHaveLength(1);

    // Reutilizar el token anterior ya no es posible.
    const reutilizado = await request(app).get('/api/auth/me').set('Cookie', cookie);
    expect(reutilizado.status).toBe(401);
    const [registro] = await buscarAuditoria({ accion: 'ACCESO_NO_AUTENTICADO' });
    expect(registro.detalle.motivo).toBe('sesion_revocada');
  });

  test('responde 204 aunque no exista sesión', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.status).toBe(204);
  });
});

describe('Protección CSRF por origen', () => {
  test('rechaza solicitudes que modifican datos desde otro origen', async () => {
    const user = await crearUsuario();

    const res = await request(app)
      .post('/api/auth/login')
      .set('Origin', 'https://sitio-malicioso.example')
      .send({ email: user.email, password: PASSWORD });

    expect(res.status).toBe(403);
    expect(await buscarAuditoria({ accion: 'ORIGEN_RECHAZADO' })).toHaveLength(1);
  });

  test('acepta solicitudes desde el origen del frontend', async () => {
    const user = await crearUsuario();

    const res = await request(app)
      .post('/api/auth/login')
      .set('Origin', 'http://localhost:5173')
      .send({ email: user.email, password: PASSWORD });

    expect(res.status).toBe(200);
  });
});

describe('Contraseña temporal', () => {
  test('exige cambiarla antes de usar funcionalidades protegidas', async () => {
    const admin = await crearUsuario({ rol: ROLES.ADMIN, debeCambiarPassword: true });
    const agent = await iniciarSesion(admin.email);

    const me = await agent.get('/api/auth/me');
    expect(me.body.usuario.debeCambiarPassword).toBe(true);

    const bloqueado = await agent.get('/api/users');
    expect(bloqueado.status).toBe(403);
    expect(bloqueado.body.codigo).toBe('CAMBIO_PASSWORD_REQUERIDO');

    const incorrecta = await agent
      .post('/api/auth/password')
      .send({ passwordActual: 'NoEsLaClave1', passwordNueva: 'NuevaClave2024' });
    expect(incorrecta.status).toBe(400);

    const debil = await agent
      .post('/api/auth/password')
      .send({ passwordActual: PASSWORD, passwordNueva: 'corta' });
    expect(debil.status).toBe(400);

    const cambio = await agent
      .post('/api/auth/password')
      .send({ passwordActual: PASSWORD, passwordNueva: 'NuevaClave2024' });
    expect(cambio.status).toBe(200);
    expect(cambio.body.usuario.debeCambiarPassword).toBe(false);

    // La sesión se renueva con la nueva cookie y ya puede usar el sistema.
    const permitido = await agent.get('/api/users');
    expect(permitido.status).toBe(200);
    expect(await buscarAuditoria({ accion: 'CAMBIO_PASSWORD', resultado: 'exito' })).toHaveLength(1);
  });
});

describe('Limitación de intentos de inicio de sesión', () => {
  test('bloquea la cuenta tras 5 intentos fallidos desde la misma IP', async () => {
    const user = await crearUsuario();

    for (let i = 0; i < 5; i += 1) {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: user.email, password: `Incorrecta${i}x` });
      expect(res.status).toBe(401);
    }

    // Incluso con la contraseña correcta, el sexto intento queda bloqueado.
    const bloqueado = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: PASSWORD });

    expect(bloqueado.status).toBe(429);
    expect(await buscarAuditoria({ accion: 'INTENTOS_EXCEDIDOS' })).toHaveLength(1);
  });
});
