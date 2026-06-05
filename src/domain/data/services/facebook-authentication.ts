import { LoadFacebookUserApi } from '@/domain/data/contracts/apis'
import { AuthenticationError } from '@/domain/errors'
import { FacebookAuthentication } from '@/domain/features'

export class FacebookAuthenticationService implements FacebookAuthentication {
  constructor(private readonly loadFacebookUserApi: LoadFacebookUserApi) {
  }

  async perform(params: FacebookAuthentication.Params): Promise<FacebookAuthentication.Result> {
    await this.loadFacebookUserApi.load(params)

    return new AuthenticationError()
  }
}
