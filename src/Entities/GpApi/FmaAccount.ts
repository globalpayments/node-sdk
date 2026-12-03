import { Account } from "./Account";

/** Amounts are major-unit strings ("10000" maps to "100"); percentages are unscaled. */
export class AccountPaymentProcessingStatistics {
  public cardTransactionLimitAmount?: string;
  public cardMonthlyLimitAmount?: string;
  public bankTransferPerTransactionLimitAmount?: string;
  public bankTransferMonthlyLimitAmount?: string;
  public bankTransferMonthToDateProcessedAmount?: string;
  public cardMonthToDateProcessedAmount?: string;
  public availableBalanceAmount?: string;
  public pendingBalanceAmount?: string;
  public reserveBalanceAmount?: string;
  public allowedNegativeBalanceAmount?: string;
  public disablePayoutCardLimitPercentage?: string;
  public disablePayoutBankTransferLimitPercentage?: string;
  public cardMonthToDateProcessedPercentage?: string;
  public bankTransferMonthToDateProcessedPercentage?: string;
}

/** GET /merchants/{merchantId}/accounts/{fmaId}. */
export class FmaAccount extends Account {}
