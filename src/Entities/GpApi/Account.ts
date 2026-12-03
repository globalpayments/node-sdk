import { GpApiAccount } from "./GpApiAccount";
import type { AccountPaymentProcessingStatistics } from "./FmaAccount";

/** Processing platform shared by an account and its configurations. */
export class AccountPlatform {
  public id?: string;
  public reference?: string;
  public name?: string;
  public platformName?: string;
  public platformMid?: string;
  public maskedCertstrKeyLast4?: string;
  public termId?: string;
  public country?: string;
  public email?: string;
  public authentication?: string;
  public maskedSecretKeyLast4?: string;
}

/** GP-API action metadata returned with account operations. */
export class AccountAction {
  public id?: string;
  public type?: string;
  public timeCreated?: string;
  public resultCode?: string;
  public appId?: string;
  public appName?: string;
}

/** A supported combination of payment processing settings. */
export class AccountConfiguration {
  public id?: string;
  public status?: string;
  public serialNumber?: string;
  public actions?: string[];
  public platform?: AccountPlatform;
  public countries?: string[];
  public currencies?: string[];
  public channels?: string[];
  public paymentMethods?: string[];
}

/** Account details; absent gateway fields remain undefined. */
export class Account extends GpApiAccount {
  public type?: string;
  public status?: string;
  public countries?: string[];
  public channels?: string[];
  public currencies?: string[];
  public paymentMethods?: string[];
  public configurations?: (AccountConfiguration | string)[];
  public accountConfigurations?: AccountConfiguration[];
  public capabilities?: string[];
  public platform?: AccountPlatform;
  public paymentProcessingStatistics?: AccountPaymentProcessingStatistics;
  public addresses?: Partial<AccountBillingAddress>[];
  public emailId?: string;
  public timeCreated?: string;
  public timeLastUpdated?: string;
  public merchantId?: string;
  public merchantName?: string;
  public cardReplacementReason?: string;
  public action?: AccountAction;

  public constructor(id: string = "", name: string = "") {
    super(id, name);
  }
}

/** Documented GET /accounts query parameters. Dates use YYYY-MM-DD. */
export interface AccountSearchCriteria {
  merchantId?: string;
  id?: string;
  name?: string;
  status?: "ACTIVE" | "INACTIVE";
  fromTimeCreated?: string;
  toTimeCreated?: string;
  page?: number;
  pageSize?: number;
  order?: "ASC" | "DESC" | "asc" | "desc";
  orderBy?: "TIME_CREATED";
}

export interface AccountPaging {
  page?: number;
  pageSize?: number;
  order?: string;
  orderBy?: string;
}

/** List response including all gateway filtering and pagination metadata. */
export class AccountList {
  public accounts: Account[] = [];
  public totalRecordCount?: number;
  public currentPageSize?: number;
  public merchantId?: string;
  public merchantName?: string;
  public filter?: Pick<
    AccountSearchCriteria,
    "fromTimeCreated" | "toTimeCreated"
  >;
  public paging?: AccountPaging;
  public action?: AccountAction;
}

export interface AccountBillingAddress {
  line1: string;
  line2?: string;
  line3?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface AccountPayerPaymentMethod {
  name?: string;
  reference?: string;
  card?: {
    number: string;
    expiryMonth: string;
    expiryYear: string;
    cvv?: string;
  };
  /** @deprecated Prefer payer.billingAddress, matching the Java SDK payload. */
  billingAddress?: AccountBillingAddress;
}

/** Amounts use major units; percentages are unscaled. Omitted limits are unchanged. */
export interface AccountProcessingLimits {
  allowedNegativeBalanceAmount?: number | string;
  cardTransactionLimitAmount?: number | string;
  cardMonthlyLimitAmount?: number | string;
  bankTransferTransactionLimitAmount?: number | string;
  bankTransferMonthlyLimitAmount?: number | string;
  disablePayoutCardLimitPercentage?: number | string;
  disablePayoutBankTransferLimitPercentage?: number | string;
}

/** Editable fields for PATCH /accounts/{id} and merchant-scoped accounts. */
export interface AccountEditData {
  status?: "ACTIVE" | "INACTIVE";
  statusChangeReason?: string;
  capabilities?: string[];
  processingLimits?: AccountProcessingLimits;
  payer?: {
    paymentMethod?: AccountPayerPaymentMethod;
    billingAddress?: Partial<AccountBillingAddress>;
  };
  cardReplacementReason?: string;
  notifications?: { statusUrl?: string };
}
