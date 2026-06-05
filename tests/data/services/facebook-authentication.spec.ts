import { FacebookAuthentication } from '@/domain/features'

interface LoadFacebookUserApi {
  load: (params: LoadFacebookUserApi.Params) => Promise<LoadFacebookUserApi.Result>
}

namespace LoadFacebookUserApi {
  export type Params = {
    token: string
  }
  export type Result = void
}

class LoadFacebookUserApiSpy implements LoadFacebookUserApi {
  token?: string

  load(params: LoadFacebookUserApi.Params): Promise<LoadFacebookUserApi.Result> {
    this.token = params.token
  }
}

class FacebookAuthenticationService implements FacebookAuthentication {
  constructor(private readonly loadFacebookUserApi: LoadFacebookUserApi) {
  }

  async perform(params: FacebookAuthentication.Params): Promise<FacebookAuthentication.Result> {
    await this.loadFacebookUserApi.load(params)
  }
}

describe('FacebookAuthenticationService', () => {
  it('Should call LoadFacebookUserAPI with correct params', async () => {
    const loadFacebookUserApi = new LoadFacebookUserApiSpy()
    const sut = new FacebookAuthenticationService(loadFacebookUserApi)

    await sut.perform({ token: 'any_token' })

    expect(loadFacebookUserApi.token).toBe('any_token')
  })
})
