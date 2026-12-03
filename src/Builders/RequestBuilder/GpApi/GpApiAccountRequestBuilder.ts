/* eslint-disable indent */
import { ParsedUrlQuery } from "querystring";
import { AccountBuilder, AccountOperationType } from "../../AccountBuilder";
import { AccountEditData } from "../../../Entities/GpApi/Account";
import { GpApiRequest } from "../../../Entities/GpApi/GpApiRequest";
import { BuilderError } from "../../../Entities/Errors";
import { GpApiConfig } from "../../../ServiceConfigs/Gateways/GpApiConfig";
import { MaskedValueCollection } from "../../../Entities/MaskedValueCollection";
import { StringUtils } from "../../../Utils/StringUtils";

/** GP-API-only request builder, separate from transaction request dispatch. */
export class GpApiAccountRequestBuilder {
  public maskedValues: Record<string, string> = {};

  public canProcess(builder: unknown): boolean {
    return builder instanceof AccountBuilder;
  }

  public buildRequest(
    builder: AccountBuilder,
    config?: GpApiConfig,
  ): GpApiRequest {
    this.maskedValues = {};
    const merchantId =
      builder.merchantId ||
      builder.searchCriteria.merchantId ||
      config?.merchantId;
    const merchantUrl = merchantId?.trim()
      ? `${GpApiRequest.MERCHANT_MANAGEMENT_ENDPOINT}/${encodeURIComponent(
          merchantId,
        )}`
      : "";
    if (builder.operationType === AccountOperationType.List) {
      const criteria = builder.searchCriteria;
      for (const value of [criteria.page, criteria.pageSize]) {
        if (value !== undefined && (!Number.isInteger(value) || value < 1)) {
          throw new BuilderError(
            "Account page and page size must be positive integers.",
          );
        }
      }
      const query: ParsedUrlQuery = {};
      const fields = {
        id: criteria.id,
        name: criteria.name,
        status: criteria.status,
        from_time_created: criteria.fromTimeCreated,
        to_time_created: criteria.toTimeCreated,
        page: (criteria.page ?? 1).toString(),
        page_size: (criteria.pageSize ?? 5).toString(),
        order: criteria.order,
        order_by: criteria.orderBy,
      };
      for (const [key, value] of Object.entries(fields)) {
        if (value !== undefined) query[key] = value;
      }
      return new GpApiRequest(
        `${merchantUrl}${GpApiRequest.ACCOUNTS_ENDPOINT}`,
        "GET",
        "",
        query,
      );
    }

    if (!builder.accountId?.trim()) {
      throw new BuilderError("Account ID is required.");
    }
    const id = encodeURIComponent(builder.accountId);
    const endpoint = `${merchantUrl}${GpApiRequest.ACCOUNTS_ENDPOINT}/${id}`;
    switch (builder.operationType) {
      case AccountOperationType.Get:
        return new GpApiRequest(endpoint, "GET");
      case AccountOperationType.GetAddresses: {
        if (!builder.address)
          throw new BuilderError("Address lookup criteria are required.");
        const query: ParsedUrlQuery = {};
        for (const [key, value] of Object.entries({
          postal_code: builder.address.postalCode,
          line_1: builder.address.line1,
          line_2: builder.address.line2,
        })) {
          if (value !== undefined) query[key] = value;
        }
        return new GpApiRequest(`${endpoint}/addresses`, "GET", "", query);
      }
      case AccountOperationType.Edit:
        return new GpApiRequest(
          endpoint,
          "PATCH",
          this.buildEditPayload(builder.accountData),
        );
      case AccountOperationType.GetFma: {
        const merchantId =
          builder.merchantId ||
          config?.merchantId ||
          config?.accessTokenInfo?.merchantId;
        if (!merchantId?.trim())
          throw new BuilderError("Merchant ID is required for FMA retrieval.");
        return new GpApiRequest(
          `${GpApiRequest.MERCHANT_MANAGEMENT_ENDPOINT}/${encodeURIComponent(
            merchantId,
          )}/accounts/${id}`,
          "GET",
        );
      }
      default:
        throw new BuilderError("Unsupported account operation.");
    }
  }

  private buildEditPayload(data?: AccountEditData): string {
    const paymentMethod = data?.payer?.paymentMethod;
    const address =
      data?.payer?.billingAddress ?? paymentMethod?.billingAddress;
    const card = paymentMethod?.card;
    const limits = data?.processingLimits;
    const numeric = (
      value: number | string | undefined,
      amount: boolean = true,
    ): string | undefined => {
      if (value === undefined || value === null) return undefined;
      const text = String(value);
      if (
        !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text) ||
        !Number.isFinite(Number(text))
      ) {
        throw new BuilderError(
          "Account processing limits must be finite decimal values.",
        );
      }
      return amount ? StringUtils.toNumeric(text) : text;
    };
    let processingLimits: Record<string, string | undefined> | undefined;
    if (limits) {
      processingLimits = {
        allowed_negative_balance_amount: numeric(
          limits.allowedNegativeBalanceAmount,
        ),
        card_transaction_limit_amount: numeric(
          limits.cardTransactionLimitAmount,
        ),
        card_monthly_limit_amount: numeric(limits.cardMonthlyLimitAmount),
        bank_transfer_transaction_limit_amount: numeric(
          limits.bankTransferTransactionLimitAmount,
        ),
        bank_transfer_monthly_limit_amount: numeric(
          limits.bankTransferMonthlyLimitAmount,
        ),
        disable_payout_card_limit_percentage: numeric(
          limits.disablePayoutCardLimitPercentage,
          false,
        ),
        disable_payout_bank_transfer_limit_percentage: numeric(
          limits.disablePayoutBankTransferLimitPercentage,
          false,
        ),
      };
    }
    const payload = {
      status: data?.status,
      status_change_reason: data?.statusChangeReason,
      capabilities: data?.capabilities,
      processing_limits: processingLimits,
      // eslint-disable-next-line indent
      payer: data?.payer
        ? {
            payment_method: paymentMethod
              ? {
                  name: paymentMethod.name,
                  reference: paymentMethod.reference,
                  card: card
                    ? {
                        // eslint-disable-next-line indent
                        name: paymentMethod.name,
                        number: card.number,
                        expiry_month: card.expiryMonth.padStart(2, "0"),
                        expiry_year: card.expiryYear.padStart(4, "0").slice(-2),
                        cvv: card.cvv,
                      }
                    : undefined,
                }
              : undefined,
            billing_address: address
              ? {
                  line_1: address.line1,
                  line_2: address.line2,
                  line_3: address.line3,
                  city: address.city,
                  state: address.state,
                  postal_code: address.postalCode,
                  country: address.country,
                }
              : undefined,
          }
        : undefined,
      card_replacement_reason: data?.cardReplacementReason,
      // eslint-disable-next-line indent
      notifications: data?.notifications
        ? { status_url: data.notifications.statusUrl }
        : undefined,
    };
    const json = JSON.stringify(payload);
    const hasValue = (value: unknown): boolean => {
      if (value === undefined || value === null) return false;
      if (Array.isArray(value)) return true;
      if (typeof value === "object") return Object.values(value).some(hasValue);
      return true;
    };
    if (!hasValue(payload)) {
      throw new BuilderError("Editable account data is required.");
    }
    if (card) {
      const masks = new MaskedValueCollection();
      this.maskedValues = {
        ...masks.hideValue("payer.payment_method.card.number", card.number, 4),
        ...masks.hideValue("payer.payment_method.card.cvv", card.cvv ?? null),
        ...masks.hideValue(
          "payer.payment_method.card.expiry_month",
          card.expiryMonth.padStart(2, "0"),
        ),
        ...masks.hideValue(
          "payer.payment_method.card.expiry_year",
          card.expiryYear.padStart(4, "0").slice(-2),
        ),
      };
    }
    return json;
  }
}
