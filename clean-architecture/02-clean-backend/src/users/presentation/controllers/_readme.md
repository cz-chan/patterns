# controllers

aquí se traduce entre HTTP y la aplicación: cada controller recibe la petición, llama a su caso de uso y convierte el resultado en una respuesta.

existen para que los casos de uso no sepan nada de HTTP. no llevan reglas de negocio ni acceden a los repositorios.

van en presentation y no en infrastructure porque son la entrada: el controller usa el caso de uso, mientras que un repositorio implementa un contrato que el caso de uso necesita.
