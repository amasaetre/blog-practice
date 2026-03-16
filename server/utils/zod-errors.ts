import type { ZodError } from 'zod'

export const getFirstZodErrorMessage = (error: ZodError): string => {
  const first = error.issues[0]
  if (!first) {
    return 'Некорректные данные запроса'
  }

  return first.message || 'Некорректные данные запроса'
}
