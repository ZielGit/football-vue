import { describe, expect, it } from 'vitest'
import { ApiError, toMessage } from './errors'

describe('ApiError', () => {
  it('explica el límite de football-data y que lo guardado sigue disponible', () => {
    const e = new ApiError(429, 'EXTERNAL_RATE_LIMIT', 'x', { retry_after: 30 })
    expect(e.retryAfter).toBe(30)
    expect(e.userMessage).toContain('30 s')
    expect(e.userMessage).toContain('football-data.org')
  })

  it('distingue el límite de la propia API', () => {
    const e = new ApiError(429, 'TOO_MANY_REQUESTS', 'x', { retry_after: 5 })
    expect(e.userMessage).toContain('Demasiadas peticiones')
  })

  it('avisa cuando football-data no está disponible', () => {
    expect(new ApiError(503, 'EXTERNAL_SERVICE_UNAVAILABLE', 'x').userMessage).toContain(
      'no está disponible',
    )
  })

  it('mensaje claro para sesión vencida, falta de permiso y falta de red', () => {
    expect(new ApiError(401, 'UNAUTHENTICATED', 'x').userMessage).toContain('sesión venció')
    expect(new ApiError(403, 'FORBIDDEN', 'x').userMessage).toContain('No tienes permiso')
    expect(new ApiError(0, 'NETWORK_ERROR', 'x').userMessage).toContain('No se pudo conectar')
  })

  it('para otros códigos usa el mensaje del servidor', () => {
    expect(new ApiError(404, 'TEAM_NOT_FOUND', 'Equipo con id 9 no existe').userMessage).toBe(
      'Equipo con id 9 no existe',
    )
  })

  it('expone los errores por campo de la validación 422', () => {
    const e = new ApiError(422, 'VALIDATION_ERROR', 'x', { fields: { email: ['Correo inválido'] } })
    expect(e.fieldErrors.email).toEqual(['Correo inválido'])
    expect(new ApiError(404, 'NOT_FOUND', 'x').fieldErrors).toEqual({})
  })

  it('toMessage maneja errores no esperados', () => {
    expect(toMessage(new Error('boom'))).toBe('boom')
    expect(toMessage('???')).toBe('Ocurrió un error inesperado.')
  })
})
