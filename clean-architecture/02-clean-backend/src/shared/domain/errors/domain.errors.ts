/*
  estos son los errores compartidos de domino que podrían haber.
  expresan validación y permiten distinguir fallos por significado
*/

export class ValidationError extends Error {}
export class ConflictError extends Error {}
export class NotFoundError extends Error {}
