import { describe, expect, it } from 'vitest'

import { AccessToken } from '@/domain/models'

describe('AccessToken', () => {
  it('should create with a value', () => {
    const sut = new AccessToken('any_value')

    expect(sut).toEqual({
      value: 'any_value',
    })
  })

  it('should expire in 1_800_000 ms', () => {
    expect(AccessToken.expirationInMs).toEqual(1800000)
  })
})
