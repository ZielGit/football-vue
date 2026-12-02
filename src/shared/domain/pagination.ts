export interface Page<T> {
  items: T[]
  page: number
  perPage: number
  total: number
  lastPage: number
}

export interface PageDto {
  page: number
  per_page: number
  total: number
  last_page: number
}

export function toPage<T, D>(items: D[], meta: PageDto, map: (dto: D) => T): Page<T> {
  return {
    items: items.map(map),
    page: meta.page,
    perPage: meta.per_page,
    total: meta.total,
    lastPage: meta.last_page,
  }
}
