import { z } from 'zod'

export const UserRegisterSchema = z.object({
  name: z
    .string({ required_error: 'Введите имя' })
    .min(2, 'Имя должно содержать минимум 2 символа')
    .max(120, 'Имя не должно превышать 120 символов'),
  email: z
    .string({ required_error: 'Введите email' })
    .email('Введите корректный email')
    .max(255, 'Email не должен превышать 255 символов'),
  password: z
    .string({ required_error: 'Введите пароль' })
    .min(8, 'Пароль должен содержать минимум 8 символов')
    .max(255, 'Пароль не должен превышать 255 символов')
})

export const UserLoginSchema = z.object({
  email: z
    .string({ required_error: 'Введите email' })
    .email('Введите корректный email')
    .max(255, 'Email не должен превышать 255 символов'),
  password: z
    .string({ required_error: 'Введите пароль' })
    .min(1, 'Введите пароль')
    .max(255, 'Пароль не должен превышать 255 символов')
})

export const UserProfileUpdateSchema = z.object({
  name: z
    .string({ required_error: 'Введите имя' })
    .min(2, 'Имя должно содержать минимум 2 символа')
    .max(120, 'Имя не должно превышать 120 символов'),
  avatarUrl: z
    .string()
    .trim()
    .max(500, 'Ссылка на аватар слишком длинная')
    .optional()
    .or(z.literal(''))
})

export const ArticleCreateSchema = z.object({
  title: z
    .string({ required_error: 'Введите заголовок' })
    .min(5, 'Заголовок должен содержать минимум 5 символов')
    .max(200, 'Заголовок не должен превышать 200 символов'),
  excerpt: z
    .string({ required_error: 'Введите краткое описание' })
    .min(10, 'Краткое описание должно содержать минимум 10 символов')
    .max(500, 'Краткое описание не должно превышать 500 символов'),
  content: z
    .string({ required_error: 'Введите текст статьи' })
    .min(20, 'Текст статьи должен содержать минимум 20 символов'),
  imageUrl: z
    .string()
    .trim()
    .max(500, 'Ссылка на изображение слишком длинная')
    .optional()
    .or(z.literal('')),
  tagIds: z.array(z.number().int().positive()).default([]),
  isPublished: z.boolean().default(false)
})

export const CommentCreateSchema = z.object({
  articleId: z.number().int().positive(),
  content: z
    .string({ required_error: 'Введите комментарий' })
    .min(2, 'Комментарий должен содержать минимум 2 символа')
    .max(1000, 'Комментарий не должен превышать 1000 символов')
})

export const IdParamSchema = z.object({
  id: z.coerce.number().int().positive()
})
