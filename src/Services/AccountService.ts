import {
  AccountBuilder,
  AccountOperationType,
} from "../Builders/AccountBuilder";
import {
  Account,
  AccountBillingAddress,
  AccountEditData,
  AccountList,
  AccountSearchCriteria,
  FmaAccount,
} from "../Entities/GpApi";

/** Accounts operations using a configured GP-API connector. */
export class AccountService {
  public static getAccount(
    id: string,
    configName: string = "default",
    merchantId?: string,
  ): Promise<Account> {
    const builder = new AccountBuilder<Account>(
      AccountOperationType.Get,
    ).withAccountId(id);
    if (merchantId !== undefined) builder.withMerchantId(merchantId);
    return builder.execute(configName);
  }

  public static listAccounts(
    criteria: AccountSearchCriteria = {},
    configName: string = "default",
  ): Promise<AccountList> {
    return new AccountBuilder<AccountList>(AccountOperationType.List)
      .withSearchCriteria(criteria)
      .execute(configName);
  }

  public static editAccount(
    id: string,
    data: AccountEditData,
    configName: string = "default",
    merchantId?: string,
  ): Promise<Account> {
    const builder = new AccountBuilder<Account>(AccountOperationType.Edit)
      .withAccountId(id)
      .withAccountData(data);
    if (merchantId !== undefined) builder.withMerchantId(merchantId);
    return builder.execute(configName);
  }

  /** Address lookup follows the Java accountDetail(...).where(Address, ...) flow. */
  public static getAccountAddresses(
    id: string,
    address: Partial<AccountBillingAddress>,
    configName: string = "default",
  ): Promise<Account> {
    return new AccountBuilder<Account>(AccountOperationType.GetAddresses)
      .withAccountId(id)
      .withAddress(address)
      .execute(configName);
  }

  /** Merchant ID may be omitted when available from the configuration/access token. */
  public static getFmaAccount(
    id: string,
    merchantId?: string,
    configName: string = "default",
  ): Promise<FmaAccount> {
    const builder = new AccountBuilder<FmaAccount>(
      AccountOperationType.GetFma,
    ).withAccountId(id);
    if (merchantId !== undefined) builder.withMerchantId(merchantId);
    return builder.execute(configName);
  }

  public static createBuilder(operation: AccountOperationType): AccountBuilder {
    return new AccountBuilder(operation);
  }
}
