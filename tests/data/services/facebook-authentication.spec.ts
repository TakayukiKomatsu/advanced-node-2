import { beforeAll, beforeEach, describe, expect, it, type Mocked, vi } from 'vitest'
import { LoadFacebookUserApi } from '@/domain/data/contracts/apis'
import { TokenGenerator } from '@/domain/data/contracts/crypto'
import { LoadUserAccountRepository, SaveFacebookAccountRepository } from '@/domain/data/contracts/repos'
import { FacebookAuthenticationService } from '@/domain/data/services'
import { AuthenticationError } from '@/domain/errors'
import { AccessToken, FacebookAccount } from '@/domain/models'

vi.mock('@/domain/models/facebook-account', () => ({
  FacebookAccount: vi.fn(),
}))

describe('FacebookAuthenticationService', () => {
  let facebookApi: Mocked<LoadFacebookUserApi>
  let crypto: Mocked<TokenGenerator>
  let userAccountRepo: Mocked<LoadUserAccountRepository & SaveFacebookAccountRepository>
  let sut: FacebookAuthenticationService

  let token: string

  beforeAll(() => {
    facebookApi = {
      load: vi.fn().mockResolvedValue({
        name: 'any_fb_name',
        email: 'any_fb_email',
        facebookId: 'any_fb_facebookId',
      }),
    }

    userAccountRepo = {
      load: vi.fn().mockResolvedValue(undefined),
      saveWithFacebook: vi.fn().mockResolvedValue({
        id: 'any_account_id',
      }),
    }

    crypto = {
      generateToken: vi.fn().mockResolvedValue('any_generated_token'),
    }

    token = 'any_token'
  })

  beforeEach(() => {
    sut = new FacebookAuthenticationService(facebookApi, userAccountRepo, crypto)
  })

  it('Should call LoadUserAccountRepo with correct params', async () => {
    await sut.perform({ token })

    expect(facebookApi.load).toHaveBeenCalledWith({ token })
    expect(facebookApi.load).toHaveBeenCalledTimes(1)
  })

  it('Should return AuthenticationError when LoadFacebookUserApi returns undefined', async () => {
    facebookApi.load.mockResolvedValueOnce(undefined)

    const authResult = await sut.perform({ token })

    expect(authResult).toEqual(new AuthenticationError())
  })

  it('Should call userAccountRepo when LoadUserAccountRepo returns data', async () => {
    await sut.perform({ token })

    expect(userAccountRepo.load).toHaveBeenCalledWith({
      email: 'any_fb_email',
    })
    expect(userAccountRepo.load).toHaveBeenCalledTimes(1)
  })

  it('Should call SaveFacebookAccountRepository with FacebookAccount', async () => {
    await sut.perform({ token })

    const [facebookAccountInstance] = vi.mocked(FacebookAccount).mock.instances
    expect(userAccountRepo.saveWithFacebook).toHaveBeenCalledWith(facebookAccountInstance)
    expect(userAccountRepo.saveWithFacebook).toHaveBeenCalledTimes(1)
  })

  it('Should call TokenGenerator with correct params', async () => {
    await sut.perform({ token })

    expect(crypto.generateToken).toHaveBeenCalledWith({
      key: 'any_account_id',
      expirationInMs: AccessToken.expirationInMs,
    })

    expect(crypto.generateToken).toHaveBeenCalledTimes(1)
  })

  it('Should return an AccessToken on success', async () => {
    const authResult = await sut.perform({ token })

    expect(authResult).toEqual(new AccessToken('any_generated_token'))
  })

  it('Should rethrow if LoadFacebookUserApi throws', async () => {
    facebookApi.load.mockRejectedValueOnce(new Error('any_error'))

    const promise = sut.perform({ token })

    await expect(promise).rejects.toThrow(new Error('any_error'))
  })

  it('Should rethrow if LoadUserAccountRepository throws', async () => {
    userAccountRepo.load.mockRejectedValueOnce(new Error('any_error'))

    const promise = sut.perform({ token })

    await expect(promise).rejects.toThrow(new Error('any_error'))
  })

  it('Should rethrow if SaveFacebookAccountRepository throws', async () => {
    userAccountRepo.saveWithFacebook.mockRejectedValueOnce(new Error('saveWithFacebook_error'))

    const promise = sut.perform({ token })

    await expect(promise).rejects.toThrow(new Error('saveWithFacebook_error'))
  })

  it('Should rethrow if Crypto throws', async () => {
    crypto.generateToken.mockRejectedValueOnce(new Error('crypto_generateToken_error'))

    const promise = sut.perform({ token })

    await expect(promise).rejects.toThrow(new Error('crypto_generateToken_error'))
  })
})
