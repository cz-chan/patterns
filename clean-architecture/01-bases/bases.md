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

---

Este curso es: [clean arch de Devtalles](https://cursos.devtalles.com/courses/arquitectura-limpia-ai)
