# Bases de la arquitectura limpia (CA)

El objetivo es organizar un sistema con tal de que pueda escalar y evolucionar sin que sea difícil de mantener.

La CA es similar a las capas de una cebolla, de más externas a menos y con los que se van a trabajar en este curso son:

1. **Frameworks y Drivers** -> Conexiones al mundo externo -> es lo más propenso a cambiar: frameworks, librerías, dbs...
2. **Adaptadores** -> Capa de conexión entre lo que cambia mucho vs. la lógica de negocio y lo que no debería cambiar
3. **Casos de uso** -> acciones concretas que tu proyecto hace, para lo que está hecha. serían los pasos necesarios para completar una acción (las funciones/clases)
4. **Entidades/Dominio** -> reglas de negocio. son los datos que le hacen falta a tu app para funcionar.

La regla inquebrantables de esta CA son:

- **inversión de dependencias**: las capas externas conocen a las internas pero nunca al revés.

Para este proyecto las capas viven dentro de cada feature (se usa el clean arch combinada con al screaming arch): la CA te dirá quién puede conocer a quien y los features models para agrupar las funcionalidades entre sí.

Cada una de las feature habrán como mucho 4 directorios:

1. **/domain** -> reglas de negocio y contratos
2. **/application** -> casos de uso
3. **/presentation** -> entrada y salida
4. **/infrastructure** -> persistencia e integraciones

## Mismos conceptos, distintos nombres

Clean arch, hexagonal, onion y DDD hablan de casi lo mismo, pero cada una le pone su propio nombre. Cada fila es un mismo concepto (de dentro hacia fuera) y cada celda es cómo se suele llamar la carpeta en esa arquitectura:

| Concepto                                    | Este proyecto                                             | Clean arch (Uncle Bob)                            | Hexagonal (ports & adapters)                                  | Onion                    | DDD (capas)                                           |
| ------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------- | ------------------------ | ----------------------------------------------------- |
| Reglas de negocio                           | `domain/entities/` → `User`                               | `entities/`                                       | `core/domain/`                                                | `domain/model/`          | `domain/model/` (entities, value-objects, aggregates) |
| Contrato de lo que la app necesita de fuera | `domain/repositories/` → `UserRepository`                 | `use-cases/gateways/` (output ports)              | `ports/out/` (o `ports/driven/`)                              | `domain/services/`       | `domain/repositories/`                                |
| Acciones que hace la app                    | `application/use-cases/` → `RegisterUserUseCase`          | `use-cases/` (interactors)                        | `core/application/` + `ports/in/` (o `ports/driving/`)        | `application/services/`  | `application/services/`                               |
| Entrada: el mundo te habla                  | `presentation/` (routes, controllers, `.astro`)           | `interface-adapters/controllers/` + `presenters/` | `adapters/in/` (o `adapters/primary/`, `adapters/driving/`)   | `ui/` (o `web/`, `api/`) | `presentation/` (o `interfaces/`, `ui/`)              |
| Salida: tú le hablas al mundo               | `infrastructure/repositories/` → `InMemoryUserRepository` | `interface-adapters/gateways/`                    | `adapters/out/` (o `adapters/secondary/`, `adapters/driven/`) | `infrastructure/`        | `infrastructure/` (persistence, messaging…)           |
| Lo de fuera                                 | Express/Hono, SQLite, la API de un LLM…                   | `frameworks-drivers/` (o `frameworks/`)           | — (actors: driving / driven)                                  | — (fuera de la cebolla)  | — (fuera de las capas)                                |

Cosas a tener en cuenta al leer la tabla:

- **Filas 1-2 son domain, la 3 es application, la 4-5 son los adaptadores y la 6 es el mundo exterior.** Cuanto más abajo, más cerca del mundo exterior y más probable que cambie.
- **Clean arch mete entrada y salida en la misma capa** (Interface Adapters). Hexagonal es la que las separa en primario y secundario, y este proyecto también lo hace con `presentation` e `infrastructure`.
- **Hexagonal no separa entidades de casos de uso**: todo eso es "el núcleo". Solo distingue entre lo de dentro del hexágono, los puertos y los adaptadores. La división en `core/domain/` y `core/application/` es una convención habitual, no algo que el patrón exija.
- **Estos nombres de carpeta son convenciones, no reglas.** Cada equipo y cada framework los adapta; lo importante es que se respete la dirección de las dependencias.
- **En hexagonal, el puerto primario** sería una interfaz para el caso de uso (por ejemplo `RegisterUser`) que el controlador llama. En este proyecto el controlador llamará a la clase `RegisterUserUseCase` directamente, sin interfaz, y es lo más habitual.

## Puertos y adaptadores: dónde encajan

Hay dos vocabularios que se mezclan, el de la arquitectura hexagonal (ports & adapters) y el de clean arch / DDD:

| Concepto                 | Hexagonal     | Clean arch / DDD (lo que uso en el código)                    |
| ------------------------ | ------------- | ------------------------------------------------------------- |
| Lo que define el dominio | **Puerto**    | **Repositorio** (interfaz) → `UserRepository`                 |
| Lo que lo implementa     | **Adaptador** | **Implementación del repositorio** → `InMemoryUserRepository` |

- `InMemoryUserRepository` es las dos cosas: un repositorio por lo que hace (guardar y buscar entidades) y un adaptador por dónde está (traduce entre el dominio y una tecnología). Se nombra por lo que hace.
- La interfaz no menciona ninguna tecnología porque el dominio no debe saber cómo se guarda nada. La implementación lleva la tecnología como prefijo (`InMemory…`, `Sqlite…`, `Postgres…`) para poder tener varias y elegir una en el punto de arranque (`index.ts`).

### presentation e infrastructure son adaptadores

Para saber qué va en presentation o en infra, piensa en **quién inicia la conversación**. Si es el mundo exterior el que le pide algo al producto, es presentation, pero si es el producto el que la inicia (pide o manda algo) va en infra. Y ambos son adapters porque **adaptan** la cómo se comunican con el mundo exterior a cómo está construido el producto y qué es lo que le hace falta.

- **presentation** es el **adaptador primario (driving), la entrada**. El mundo exterior llama a la app: llega una petición HTTP, se valida y se llama al caso de uso.
- **infrastructure** es el **adaptador secundario (driven), la salida**. La app llama al mundo exterior: el caso de uso hace `repository.save()` y la implementación habla con la memoria, la db o la API.

Las llamadas van en sentidos distintos, pero **las dependencias del código siempre apuntan hacia dentro**:

```
HTTP ─▶ presentation ─▶ application ─▶ domain ◀─ infrastructure ─▶ memoria/db
        (entrada)                     (puerto)    (salida)
```

En la salida, la llamada va hacia fuera (caso de uso → db), pero `InMemoryUserRepository` importa `UserRepository`, así que la dependencia va hacia dentro. El puerto existe para que la dependencia vaya en sentido contrario a la llamada, y eso es la inversión de dependencias.

### presentation ≠ interfaz visual

presentation es la capa por la que el mundo exterior entra en la app. Qué contiene depende del tipo de proyecto:

- **backend / API**: rutas, controladores, validación (zod) y config del servidor. No hay `.css` porque devuelve JSON.
- **frontend / fullstack** (Astro, React…): `.astro`, `.tsx`, `.css`, páginas.
- **CLI**: el parser de comandos y lo que se imprime en la terminal.

Si el framework exige una carpeta concreta (por ejemplo `src/pages/` en Astro), los archivos van donde diga el framework y hacen de capa de presentación igualmente. Lo importante no es la carpeta, sino que **domain y application no importen nada del framework, de CSS ni de HTTP**.

## qué tipo de errores pueden haber y cuándo y dónde se validan los errores

Existen 2 tipos de errores:

- **esperados o de negocio**: son las situaciones que sabes que se pueden dar en algún punto. estos necesitas **modelarlos**, es decir, crear clases que los representen para así poder reutilizarlos.
  en la mayoría de casos estos mensajes van a ser de tipo 4xx y en el momento que suceden (en la parte de la app concreta) tienes que lanzarlo (lo lanza domain, application o infrastructure) y mostrárselo (lo muestra presentaion) al usuario para que sepa que es lo que ha psado.

- **inesperados o técnicos**: son aquellos que no deberían pasar. por lo general van a ser errores 5xx. estos errores tienes que dejarlos subir (\*1) pero no mandárselo al usuario, simplemente informar de que ha habido un _internal server error_ y es en los logs donde envías la información detallada.

En este proyecto, los errores esperados deberán estar en la carpeta `shared/domain/errors`. Domain no sabe qué tipo de error ha pasado en otra parte (no sabe de status codes), simplemente sabe cómo nombrarlos y cuándo hacerlo.

\*1: dejar subir un error significa no capturarlo: no poner try/catch y dejar que el error llegue solo a la función que llamó a la tuya. al hacer el throw la función se corta en ese punto y JS busca un catch, si la funciónactual no lo tiene, mira la que la llamo, si esa tp lo tiene, mira la siguiente hacia fuera y así hasta encontrar alguno. en caso de no haber, el proceso normalmente se cae e imprime el error en la terminal (cosa que no queremos). tanto los errores técnicos como los de negocio deben subir hasta presentation que es donde se capturan.

### dónde y cuándo se valida un error

para saber dónde validarlo necesitas hacerte algunas preguntas sobre el diseño de tu app, cómo funciona esta y cómo lo has estructurado aunque la idea clave es que **valida cada cosa en la capa más interna que tenga información para saber aquello que necesita ser validado**. Por eso en muchos casos hay diversas validaciones en la mayoría de capas pero casi siempre es presentation la que captura y muestra los errores con try/catch. En caso de ser un error inesperado también mostrará un error _Internal server error_ (5xx).

Dónde se va a validar un dato dependerá de la información a evaluar porque validará la capa que conozca la información y las reglas con la que va a ser contrastado.

Las validaciones siempre se hacen justo antes de la acción que necesita que el dato sea correcto, por ejemplo validar si un nombre o un email si son correctos antes de crear el usuario.

Un ejemplo del manejo de los errores en cada una de las capas podría ser:

- **domain**: a la hora de crear un usuario, comprobar que el nombre sigue unas reglas concretas (más de 2 caracteres y empezar por una letra) o si el email tiene la estructura correcta de email (con un regex).

  esta validación se hace en domain porque es una **regla de negocio**, nuestro producto funciona con nombres y emails, si no son como quiero, no podemos crear un usuario.

- **application**: es la capa orquestadora, su función es controlar qué es lo que se puede hacer y validar los datos para que se haga de manera correcta. si domain son las reglas de negocio, esto es cómo se comporta el producto validando por el camino aquellos elementos que, aún pasando los controles del mundo exterior (los adapters (infra y present)) para tener un formato correcto, depende de lo que ya existe en la app y hay que consultarlo.

  un ejemplo de esto sería a la hora de registrar un usuario, domain le dice qué es lo que tieine que tener el usuario, presentation valida que los campos necesario que introduce sean válidos y cuando llega a application, esta tiene que preguntar al repository si el email ya existe.

  se hace en este punto porque es la capa más interna que puede hacerlo ya que application (use cases) conoce al repository. el repository es el contrato con el que la app guarda y busca entidades sin saber dónde ni cómo se almacenan. hace falta para que los casos de uso puedan usar los datos sin depender de una tecnología concreta.

- **infrastructure**: esta es la capa externa que conoce otros productos. se comunica con otros productos (ella inicia la conversación) y es la que valida cómo llega la información y la transforma a cómo le hace falta al producto ya que esta tiene acceso a domain (importa las reglas de negocio) para así obtener la forma de los datos indicados. por ejemplo, esta capa es la que se encarga de llamar a una api externa y traduce sus datos a la forma en la que mi producto los entiende.

  infra tb puede traducir errores tanto de negocio (un email está duplicado y lo transforma a ConflictError) o inesperados como sería el de una conexión a la db caida que en este caso, lo dejaría subir para que fuera presentation quién lo muesta como _internal server error_.

- **presentation**: esta la otra capa externa que también valida aquello cosas del mundo exterior pero en este caso que viene del mundo exterior hacia el producto, es decir, valida todo dato que se inicia desde el mundo exterior y quiere entrar en el producto (le pide algo al producto).

  aclaro que la conversación la empieza el exterior porque infra tb conoce el mundo exterior pero es el producto el que inicia la conversación (pide algo). por ejemplo, un esquema de zod validando los campos de un json que estamos esperando.

## tests

cuando vayas a hacer tests tienes que tener en cuenta de pensar los test para que comprueben **todos** los posibles caminos a los que se puede ir desde ese archivo, desde los lugares correctos hasta los errores con sus respectivos _throws_ y mensajes.

---

Este curso es: [clean arch de Devtalles](https://cursos.devtalles.com/courses/arquitectura-limpia-ai)
