import {
  AccountOperationType,
  AccountResult,
} from "../Builders/AccountBuilder";
import {
  Account,
  AccountAction,
  AccountBillingAddress,
  AccountConfiguration,
  AccountList,
  AccountPlatform,
  AccountPaymentProcessingStatistics,
  FmaAccount,
} from "../Entities/GpApi";
import { ApiError } from "../Entities/Errors";
import { StringUtils } from "../Utils/StringUtils";

type JsonObject = Record<string, unknown>;

function object(value: unknown): JsonObject {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new ApiError("Invalid account response object.");
  }
  return value as JsonObject;
}

function string(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function number(value: unknown): number | undefined {
  return typeof value === "number" ? value : undefined;
}

function strings(value: unknown): string[] | undefined {
  return Array.isArray(value) &&
    value.every((item: unknown) => typeof item === "string")
    ? (value as string[])
    : undefined;
}

/** Explicit mappings for all response variants in the Accounts API contract. */
export class GpApiAccountMapping {
  public static mapResponse(
    response: unknown,
    operation: AccountOperationType,
  ): AccountResult {
    let parsed = response;
    if (typeof response === "string") {
      try {
        parsed = JSON.parse(response) as unknown;
      } catch {
        throw new ApiError("Invalid account response JSON.");
      }
    }
    const data = object(parsed);
    if (operation === AccountOperationType.List) {
      if (!Array.isArray(data.accounts))
        throw new ApiError("Account list response must contain accounts.");
      const result = new AccountList();
      result.accounts = data.accounts.map((item: unknown) =>
        this.mapAccount(object(item)),
      );
      result.totalRecordCount =
        number(data.total_record_count) ??
        number(data.total_count) ??
        number(data.current_page_size);
      result.currentPageSize = number(data.current_page_size);
      result.merchantId = string(data.merchant_id);
      result.merchantName = string(data.merchant_name);
      result.action = this.mapAction(data.action);
      if (data.filter) {
        const filter = object(data.filter);
        result.filter = {
          fromTimeCreated: string(filter.from_time_created),
          toTimeCreated: string(filter.to_time_created),
        };
      }
      if (data.paging) {
        const paging = object(data.paging);
        result.paging = {
          page: number(paging.page),
          pageSize: number(paging.page_size),
          order: string(paging.order),
          orderBy: string(paging.order_by),
        };
      }
      return result;
    }
    const account = this.mapAccount(
      data,
      operation === AccountOperationType.GetFma
        ? new FmaAccount()
        : new Account(),
      operation === AccountOperationType.GetAddresses,
    );
    return account;
  }

  private static mapAccount(
    data: JsonObject,
    account: Account = new Account(),
    addressLookup: boolean = false,
  ): Account {
    const id = string(data.id);
    if (!id && !addressLookup)
      throw new ApiError("Account response must contain an ID.");
    account.id = id ?? "";
    account.name = string(data.name) ?? "";
    account.type = string(data.type);
    account.status = string(data.status);
    account.permissions = strings(data.permissions);
    account.countries = strings(data.countries);
    account.channels = strings(data.channels);
    account.currencies = strings(data.currencies);
    account.paymentMethods = strings(data.payment_methods);
    account.emailId = string(data.email_id);
    account.timeCreated = string(data.time_created);
    account.timeLastUpdated = string(data.time_last_updated);
    account.merchantId = string(data.merchant_id);
    account.merchantName = string(data.merchant_name);
    // The PATCH response schema contains the legacy misspelling.
    account.cardReplacementReason =
      string(data.card_replacement_reason) ??
      string(data.card_replacment_reason);
    account.action = this.mapAction(data.action);
    account.capabilities = strings(data.capabilities);
    account.platform = this.mapPlatform(data.platform);
    account.paymentProcessingStatistics = this.mapStatistics(
      data.payment_processing_statistics,
    );
    if (Array.isArray(data.addresses)) {
      account.addresses = data.addresses.map(
        (item: unknown): Partial<AccountBillingAddress> => {
          const address = object(item);
          return {
            line1: string(address.line_1),
            line2: string(address.line_2),
            line3: string(address.line_3),
            city: string(address.city),
            state: string(address.state),
            postalCode: string(address.postal_code),
            country: string(address.country),
          };
        },
      );
    }
    if (Array.isArray(data.configurations)) {
      account.configurations = data.configurations.map((item: unknown) => {
        if (typeof item === "string") return item;
        const config = object(item);
        const result = new AccountConfiguration();
        result.id = string(config.id);
        result.status = string(config.status);
        result.serialNumber = string(config.serial_number);
        result.actions = strings(config.actions);
        result.platform = this.mapPlatform(config.platform);
        result.countries = strings(config.countries);
        result.currencies = strings(config.currencies);
        result.channels = strings(config.channels);
        result.paymentMethods = strings(config.payment_methods);
        return result;
      });
      account.accountConfigurations = account.configurations.filter(
        (item): item is AccountConfiguration => typeof item !== "string",
      );
    }
    return account;
  }

  private static mapPlatform(value: unknown): AccountPlatform | undefined {
    if (value === undefined || value === null) return undefined;
    const data = object(value);
    const result = new AccountPlatform();
    result.id = string(data.id);
    result.reference = string(data.reference);
    result.name = string(data.name);
    result.platformName = string(data.platform_name);
    result.platformMid = string(data.platform_mid);
    result.maskedCertstrKeyLast4 = string(data.masked_certstr_key_last4);
    result.termId = string(data.termid);
    result.country = string(data.country);
    result.email = string(data.email);
    result.authentication = string(data.authentication);
    result.maskedSecretKeyLast4 = string(data.masked_secretkey_last4);
    return result;
  }

  private static mapStatistics(
    value: unknown,
  ): AccountPaymentProcessingStatistics | undefined {
    if (value === undefined || value === null) return undefined;
    const data = object(value);
    const result = new AccountPaymentProcessingStatistics();
    const fields: Record<keyof AccountPaymentProcessingStatistics, string> = {
      cardTransactionLimitAmount: "card_transaction_limit_amount",
      cardMonthlyLimitAmount: "card_monthly_limit_amount",
      bankTransferPerTransactionLimitAmount:
        "bank_transfer_per_transaction_limit_amount",
      bankTransferMonthlyLimitAmount: "bank_transfer_monthly_limit_amount",
      bankTransferMonthToDateProcessedAmount:
        "bank_transfer_month_to_date_processed_amount",
      cardMonthToDateProcessedAmount: "card_month_to_date_processed_amount",
      availableBalanceAmount: "available_balance_amount",
      pendingBalanceAmount: "pending_balance_amount",
      reserveBalanceAmount: "reserve_balance_amount",
      allowedNegativeBalanceAmount: "allowed_negative_balance_amount",
      disablePayoutCardLimitPercentage: "disable_payout_card_limit_percentage",
      disablePayoutBankTransferLimitPercentage:
        "disable_payout_bank_transfer_limit_percentage",
      cardMonthToDateProcessedPercentage:
        "card_month_to_date_processed_percentage",
      bankTransferMonthToDateProcessedPercentage:
        "bank_transfer_month_to_date_processed_percentage",
    };
    for (const key of Object.keys(
      fields,
    ) as (keyof AccountPaymentProcessingStatistics)[]) {
      const raw = data[fields[key]];
      if (raw === undefined || raw === null || raw === "") continue;
      const text =
        typeof raw === "number" || typeof raw === "string" ? String(raw) : "";
      if (
        !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text) ||
        !Number.isFinite(Number(text))
      ) {
        throw new ApiError(`Invalid GP-API account statistic: ${fields[key]}`);
      }
      result[key] = key.endsWith("Percentage")
        ? text
        : StringUtils.toAmount(text);
    }
    return result;
  }

  private static mapAction(value: unknown): AccountAction | undefined {
    if (value === undefined || value === null) return undefined;
    const data = object(value);
    const action = new AccountAction();
    action.id = string(data.id);
    action.type = string(data.type);
    action.timeCreated = string(data.time_created);
    action.resultCode = string(data.result_code);
    action.appId = string(data.app_id);
    action.appName = string(data.app_name);
    return action;
  }
}
