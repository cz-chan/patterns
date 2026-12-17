/*
  en el proyecto original se usa express pero yo voy a usar Hono (https://hono.dev/) para
  practicar esta librería para poyectos que estoy haciendo como qiip.me o squint.me (WIPs ambos)
*/

import { createApp } from "./app.composition.ts";

const PORT = Number(process.env.PORT ?? 3000);

// creación de la app de hono
try {
	/*
    al estar en entorno bun y no node y usar hono en vez de express,
    necesito el runtime que es bun. express al ser por defecto para node,
    da por hecho de que existe un método .listen()

    express: const server = createApp().listen(port:PORT, ()=> {...})

    tb necesito usar trycatch porque bun.serve es síncono y lanza errores
    al momento en caso de node, sería con: server.on('error', (error)=> {...})
  */
	const server = Bun.serve({ port: PORT, fetch: createApp().fetch });
	console.log(`API available at ${server.url} on port ${server.port}`);
} catch (error) {
	// p. ej. el puerto ya está en uso
	console.error(
		"Could not start the API:",
		error instanceof Error ? error.message : error,
	);

	process.exit(1);
}
