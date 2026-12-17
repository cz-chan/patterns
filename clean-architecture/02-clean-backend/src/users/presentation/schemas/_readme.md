# schemas

aquí se define, con zod, la forma que deben tener los datos que llegan de fuera: qué campos trae el body y de qué tipo es cada uno. si no la cumplen, la petición se rechaza antes de llegar al caso de uso.

existen para no fiarnos de los datos externos: typescript solo comprueba los tipos al compilar, no lo que llega en una petición real. además, de cada esquema se saca su tipo con `z.infer`, sin escribirlo dos veces.

no llevan reglas de negocio: el esquema comprueba que el email sea un string, y la entidad que sea un email válido. van en presentation porque zod es una librería externa y el dominio no puede depender de ella.
