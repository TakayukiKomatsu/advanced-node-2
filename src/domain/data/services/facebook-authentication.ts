import { LoadFacebookUserApi } from '@/domain/data/contracts/apis'
import { LoadUserAccountRepository, SaveFacebookAccountRepository } from '@/domain/data/contracts/repos'
import { AuthenticationError } from '@/domain/errors'
import { FacebookAuthentication } from '@/domain/features'

export class FacebookAuthenticationService implements FacebookAuthentication {
  constructor(
    private readonly facebookApi: LoadFacebookUserApi,
    private readonly userAccountRepo: LoadUserAccountRepository & SaveFacebookAccountRepository,
  ) {}

  async perform(params: FacebookAuthentication.Params): Promise<FacebookAuthentication.Result> {
    const fbData = await this.facebookApi.load(params)

    if (fbData !== undefined) {
      const accountData = await this.userAccountRepo.load({ email: fbData.email })
      const userAccount = new UserAccount({
        id: accountData?.id,
        name: accountData?.name,
      })

      const facebookAccount = userAccount.updateWithFacebook(fbData)
      await this.userAccountRepo.saveWithFacebook(facebookAccount)
    }

    return new AuthenticationError()
  }
}

class UserAccount {
  constructor(
    private readonly model: {
      id?: string
      name?: string
    },
  ) {}

  updateWithFacebook(model: { name: string; email: string; facebookId: string }): SaveFacebookAccountRepository.Params {
    return {
      id: this.model.id,
      name: this.model.name ?? model.name,
      email: model.email,
      facebookId: model.facebookId,
    }
  }
}
