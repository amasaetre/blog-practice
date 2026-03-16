import dayjs from 'dayjs'
import 'dayjs/locale/ru'

export default defineNuxtPlugin(() => {
  dayjs.locale('ru')
})
