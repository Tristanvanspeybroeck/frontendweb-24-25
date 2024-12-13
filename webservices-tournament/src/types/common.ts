export interface Entity {
  id: number;
}

export interface ListResponse<T> {
  items: T[]
}

export interface IdParams {
  id: number
  memberId?: number
  teamId?: number
}
