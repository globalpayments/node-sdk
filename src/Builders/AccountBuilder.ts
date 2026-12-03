import { BaseBuilder } from "./BaseBuilder";
import { ServicesContainer } from "../ServicesContainer";
import { GpApiConnector } from "../Gateways/GpApiConnector";
import { UnsupportedTransactionError } from "../Entities/Errors";
import {
  Account,
  AccountBillingAddress,
  AccountEditData,
  AccountList,
  AccountSearchCriteria,
  FmaAccount,
} from "../Entities/GpApi";

export enum AccountOperationType {
  Get = "Get",
  List = "List",
  Edit = "Edit",
  GetFma = "GetFma",
  GetAddresses = "GetAddresses",
}

export type AccountResult = Account | AccountList | FmaAccount;

/** Fluent builder for the GP-API Accounts endpoints. */
export class AccountBuilder<
  T extends AccountResult = AccountResult,
> extends BaseBuilder<T> {
  public accountId?: string;
  public merchantId?: string;
  public accountData?: AccountEditData;
  public address?: Partial<AccountBillingAddress>;
  public searchCriteria: AccountSearchCriteria = {};

  public constructor(public readonly operationType: AccountOperationType) {
    super();
  }

  public async execute(configName: string = "default"): Promise<T> {
    await super.execute();
    const client = ServicesContainer.instance().getClient(configName);
    if (!(client instanceof GpApiConnector)) {
      throw new UnsupportedTransactionError(
        "Accounts require a GP-API gateway.",
      );
    }
    return (await client.processAccount(this)) as T;
  }

  public withAccountId(value: string): this {
    this.accountId = value;
    return this;
  }

  public withMerchantId(value: string): this {
    this.merchantId = value;
    return this;
  }

  public withAccountData(value: AccountEditData): this {
    this.accountData = value;
    return this;
  }

  public withAddress(value: Partial<AccountBillingAddress>): this {
    this.address = value;
    return this;
  }

  public withSearchCriteria(value: AccountSearchCriteria): this {
    this.searchCriteria = { ...this.searchCriteria, ...value };
    return this;
  }

  public withPaging(page: number, pageSize: number): this {
    return this.withSearchCriteria({ page, pageSize });
  }

  public withName(name: string): this {
    return this.withSearchCriteria({ name });
  }

  public withStatus(status: "ACTIVE" | "INACTIVE"): this {
    return this.withSearchCriteria({ status });
  }

  public withFromDate(date: Date): this {
    return this.withSearchCriteria({
      fromTimeCreated: date.toISOString().slice(0, 10),
    });
  }

  public withToDate(date: Date): this {
    return this.withSearchCriteria({
      toTimeCreated: date.toISOString().slice(0, 10),
    });
  }

  public withOrder(order: "ASC" | "DESC" | "asc" | "desc"): this {
    return this.withSearchCriteria({ order });
  }

  public withOrderBy(orderBy: "TIME_CREATED"): this {
    return this.withSearchCriteria({ orderBy });
  }

  protected setupValidations(): void {}
}
