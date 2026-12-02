import { afterEach, describe, expect, it } from 'vitest'
import { ability, resetAbility, updateAbility } from './ability'

describe('ability (CASL)', () => {
  afterEach(() => resetAbility())

  it('sin reglas no se puede nada', () => {
    expect(ability.can('view', 'competitions')).toBe(false)
  })

  it('aplica las reglas { action, subject } que entrega GET /me', () => {
    updateAbility([
      { action: 'view', subject: 'competitions' },
      { action: 'import', subject: 'competitions' },
      { action: 'view', subject: 'teams' },
    ])

    expect(ability.can('import', 'competitions')).toBe(true)
    expect(ability.can('view', 'teams')).toBe(true)
    expect(ability.can('manage', 'users')).toBe(false)
    expect(ability.can('import', 'teams')).toBe(false)
  })

  it('"manage" cubre cualquier acción sobre ese sujeto', () => {
    updateAbility([{ action: 'manage', subject: 'users' }])

    expect(ability.can('manage', 'users')).toBe(true)
    expect(ability.can('view', 'users')).toBe(true)
    expect(ability.can('view', 'roles')).toBe(false)
  })

  it('al cerrar sesión se vacían los permisos', () => {
    updateAbility([{ action: 'view', subject: 'players' }])
    resetAbility()

    expect(ability.can('view', 'players')).toBe(false)
  })
})
