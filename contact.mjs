const maxBodyBytes = 16 * 1024;
const emailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;
const minute = 60 * 1000;
const week = 7 * 24 * 60 * minute;

const readField = (field) => typeof field === 'string' ? field.trim() : '';

function reply(body, status, headers = {}) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

async function readJson(request) {
  const reader = request.body?.getReader();
  if (!reader) throw new SyntaxError();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let bytes = 0;
  let text = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return JSON.parse(text + decoder.decode());
    bytes += value.byteLength;
    if (bytes > maxBodyBytes) {
      await reader.cancel();
      throw new RangeError();
    }
    text += decoder.decode(value, { stream: true });
  }
}

export async function contact(request, database) {
  if (request.method !== 'POST') return reply({ error: 'Método no permitido.' }, 405, { Allow: 'POST' });
  if (request.headers.get('Sec-Fetch-Site') === 'cross-site') return reply({ error: 'Envío no permitido.' }, 403);
  if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return reply({ error: 'Formato de mensaje no admitido.' }, 415);
  }

  let fields;
  try {
    fields = await readJson(request);
  } catch (error) {
    return error instanceof RangeError
      ? reply({ error: 'El mensaje excede el tamaño permitido.' }, 413)
      : reply({ error: 'No se pudo leer el mensaje.' }, 400);
  }
  const name = readField(fields?.name);
  const email = readField(fields?.email);
  const message = readField(fields?.message);
  if (fields?.company || !name || name.length > 100 || email.length > 254 || !emailFormat.test(email)
      || message.length < 10 || message.length > 2000) {
    return reply({ error: 'Revisa el nombre, el correo y el mensaje (entre 10 y 2.000 caracteres).' }, 400);
  }

  const id = crypto.randomUUID();
  const now = Date.now();
  try {
    await database.prepare('DELETE FROM contact_messages WHERE created_at < ?').bind(now - week).run();
    const saved = await database.prepare(`
      INSERT INTO contact_messages (id, name, email, message, created_at)
      SELECT ?, ?, ?, ?, ?
      WHERE (SELECT COUNT(*) FROM contact_messages WHERE created_at >= ?) < 30
    `).bind(id, name, email, message, now, now - minute).run();
    if (saved.meta.changes === 0) {
      return reply({ error: 'Hay muchos envíos ahora. Prueba en un minuto.' }, 429, { 'Retry-After': '60' });
    }
    return reply({ id }, 201);
  } catch (error) {
    console.error('Error al guardar el mensaje:', error.name);
    return reply({ error: 'No se pudo guardar el mensaje. Inténtalo más tarde.' }, 503);
  }
}
