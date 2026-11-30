import type { AbilityRule } from '@/types/api'
import { createMongoAbility, type MongoAbility, type RawRuleOf } from '@casl/ability'

export type AppAbility = MongoAbility<[string, string]>

export const ability: AppAbility = createMongoAbility<AppAbility>()

export function toRules(rules: AbilityRule[]): RawRuleOf<AppAbility>[] {
  return rules.map(({ action, subject }) => ({ action, subject }))
}

export function updateAbility(rules: AbilityRule[]): void {
  ability.update(toRules(rules))
}

export function resetAbility(): void {
  ability.update([])
}
