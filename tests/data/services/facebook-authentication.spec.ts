import { beforeEach, describe, expect, it, vi } from 'vitest'
import { LoadFacebookUserApi } from '@/domain/data/contracts/apis'
import { LoadUserAccountRepository, SaveFacebookAccountRepository } from '@/domain/data/contracts/repos'
import { FacebookAuthenticationService } from '@/domain/data/services'
import { AuthenticationError } from '@/domain/errors'

describe('FacebookAuthenticationService', () => {
  let facebookApi: LoadFacebookUserApi
  let userAccountRepo: LoadUserAccountRepository & SaveFacebookAccountRepository
  let sut: FacebookAuthenticationService

  const token = 'any_token'

  beforeEach(() => {
    facebookApi = {
      load: vi.fn().mockResolvedValue({
        name: 'any_fb_name',
        email: 'any_fb_email',
        facebookId: 'any_fb_facebookId',
      }),
    }
    userAccountRepo = {
      load: vi.fn().mockResolvedValue(undefined),
      saveWithFacebook: vi.fn().mockResolvedValue(undefined),
    }

    sut = new FacebookAuthenticationService(facebookApi, userAccountRepo)
  })

  it('Should call LoadUserAccountRepo with correct params', async () => {
    await sut.perform({ token })

    expect(facebookApi.load).toHaveBeenCalledWith({ token })
    expect(facebookApi.load).toHaveBeenCalledTimes(1)
  })

  it('Should return AuthenticationError when LoadUserAccountRepo returns undefined', async () => {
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

  it('Should call userAccountRepo when LoadUserAccountRepo returns undefined', async () => {
    await sut.perform({ token })

    expect(userAccountRepo.saveWithFacebook).toHaveBeenCalledWith({
      email: 'any_fb_email',
      name: 'any_fb_name',
      facebookId: 'any_fb_facebookId',
    })
    expect(userAccountRepo.saveWithFacebook).toHaveBeenCalledTimes(1)
  })

  it('Should call UpdateFacebookAccountRepo when LoadUserAccountRepo returns data', async () => {
    vi.mocked(userAccountRepo.load).mockResolvedValueOnce({
      name: 'any_name',
      id: 'any_id',
    })

    await sut.perform({ token })

    expect(userAccountRepo.saveWithFacebook).toHaveBeenCalledWith({
      id: 'any_id',
      name: 'any_name',
      facebookId: 'any_fb_facebookId',
      email: 'any_fb_email',
    })
    expect(userAccountRepo.saveWithFacebook).toHaveBeenCalledTimes(1)
  })

  it('Should update account name', async () => {
    vi.mocked(userAccountRepo.load).mockResolvedValueOnce({
      name: 'any_fb_name',
      id: 'any_id',
    })

    await sut.perform({ token })

    expect(userAccountRepo.saveWithFacebook).toHaveBeenCalledWith({
      id: 'any_id',
      name: 'any_fb_name',
      facebookId: 'any_fb_facebookId',
      email: 'any_fb_email',
    })
    expect(userAccountRepo.saveWithFacebook).toHaveBeenCalledTimes(1)
  })
})
