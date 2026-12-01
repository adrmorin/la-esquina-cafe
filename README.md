# La Esquina Café

Landing en español para una cafetería ficticia de Madrid. Incluye carta, galería, horarios, ubicación de muestra y un formulario que recibe y conserva mensajes de prueba.

## Ejecutar en local

Requiere Node.js 22.13 o posterior. Desde esta carpeta:

```sh
npm ci
npm run build
npm start
```

Abre http://127.0.0.1:4173. También puedes usar `npm run dev` para editar la página con recarga en directo. Si el entorno restringe el acceso de Vite en Windows, utiliza los comandos anteriores.

Puedes cambiar el puerto con la variable de entorno `PORT`. El servidor local escucha en la interfaz de bucle local.

## Probar y consultar el formulario

Introduce un nombre y un correo inventados (por ejemplo, `prueba@example.com`) y escribe un mensaje de al menos diez caracteres. La página confirma el envío cuando el servidor lo guarda. Para consultar las últimas 50 entradas de la base de datos local:

```sh
node server.mjs --messages
```

Los envíos locales se guardan en `.data/contact.sqlite`. En el alojamiento de Sites, el Worker usa el enlace `DB` de Cloudflare D1 y la migración de `drizzle/`. La confirmación corresponde al guardado en la base de datos. El proyecto no tiene un proveedor de correo ni una bandeja pública de mensajes. En los dos entornos, cada nuevo envío válido limpia los registros de más de siete días.

La dirección, los horarios y los precios son de muestra. Las fotografías se generaron para esta cafetería ficticia. La tipografía, las fotografías y los recursos de marca se sirven desde el propio proyecto. Los tres motivos gestuales, en SVG con fondo transparente, están en `public/gestos/`.
