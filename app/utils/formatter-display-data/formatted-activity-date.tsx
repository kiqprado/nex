import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'

type DateInput = Date | string | null | undefined

function ToValidDate(value: DateInput): Date | null {
  if(!value) return null

  const date = typeof value === 'string' ? parseISO(value): value

  return Number.isNaN(date.getTime()) ? null : date
}

export function FormattedActivityDate(value: DateInput): string {
  const date = ToValidDate(value)
  if(!date) return ''

  const formatted = format(date, "dd 'de' MMM 'às' HH:mm'hrs'", {
    locale: ptBR
  })

  return formatted.replace(/de ([a-zá-ú])/, (_, letter: string) => `de ${letter.toUpperCase()}`)
}

export function FormattedActivityDateWithYear(value: DateInput): string {
  const date = ToValidDate(value)
  if(!date) return ''

  const formatted = format(date, "dd ' - ' MMM ' - ' yyyy 'às' HH:mm", {
    locale: ptBR
  })

  return formatted.replace(/ - ([a-zá-ú])/, (_, letter: string) => ` - ${letter.toUpperCase()}`)
}