export const getErrorMessage = (error: unknown, fallback = 'Произошла ошибка. Попробуйте еще раз.'): string => {
  const e = error as any
  const raw =
    e?.data?.statusMessage ||
    e?.statusMessage ||
    e?.data?.message ||
    e?.message

  if (!raw || typeof raw !== 'string') {
    return fallback
  }

  const message = raw.trim()
  if (!message) {
    return fallback
  }

  if (message.includes('Failed to fetch') || message.includes('Network Error')) {
    return 'Не удалось связаться с сервером. Проверьте подключение к интернету.'
  }

  if (message === 'Unauthorized') {
    return 'Необходима авторизация'
  }

  if (message === 'Forbidden') {
    return 'Недостаточно прав для выполнения действия'
  }

  return message
}
