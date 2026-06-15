import { beforeAll, beforeEach, describe, expect, it, type Mocked, vi } from 'vitest'
import { LoadFacebookUserApi } from '@/domain/data/contracts/apis'
import { HttpGetClient } from '@/infra/gateways/clients'

class FacebookApi {
  private baseUrl = 'https://graph.facebook.com'

  constructor(
    private readonly httpClient: HttpGetClient,
    private readonly clientId: string,
    private readonly clientSecret: string,
  ) {}

  async load(params: LoadFacebookUserApi.Params): Promise<void> {
    this.httpClient.get({
      url: `${this.baseUrl}/oauth/access_token`,
      params: {
        client_id: this.clientId,
        client_secret: this.clientSecret,
        grant_type: 'client_credentials',
      },
    })
  }
}

describe('facebookApi', () => {
  let client_id: string
  let client_secret: string
  let grant_type: string

  let httpClient: Mocked<HttpGetClient>
  let sut: FacebookApi

  beforeAll(() => {
    httpClient = {
      get: vi.fn(),
    } as Mocked<HttpGetClient>
    client_id = 'any_client_id'
    client_secret = 'any_client_secret'
    grant_type = 'client_credentials'
  })

  beforeEach(() => {
    sut = new FacebookApi(httpClient, client_id, client_secret)
  })

  it('Should get app token', async () => {
    await sut.load({ token: 'any_client_token' })

    expect(httpClient.get).toHaveBeenCalledWith({
      url: 'https://graph.facebook.com/oauth/access_token',
      params: {
        client_id,
        client_secret,
        grant_type,
      },
    })
  })
})
