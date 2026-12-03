import {
  AccountService,
  BuilderError,
  Channel,
  Environment,
  GatewayError,
  GpApiConfig,
  GpApiService,
  ServicesContainer,
  SampleRequestLogger,
  Logger,
} from "../../../../src";
import { BaseGpApiTestConfig } from "../../../Data/BaseGpApiTestConfig";

const BASE_URL = "https://apis.sandbox.globalpay.com/ucp";
const FMA_ID = "FMA_a07e67cdfdc641c4a5fe77a7f9f96cdd";
const MMA_ACCOUNT_ID = "MMA_00709dd629a34a2a9fc688f51041d538";

const RUN_LIVE_SANDBOX = process.env.GPAPI_ACCOUNTS_SANDBOX === "true";
const sandboxDescribe = RUN_LIVE_SANDBOX ? describe : describe.skip;
const pair1ConfigName = "accounts-pair-1";
const pair2ConfigName = "accounts-pair-2";
const pair3ConfigName = "accounts-pair-3";

// Opt in with GPAPI_ACCOUNTS_SANDBOX=true; use the MMA solution test credentials.
sandboxDescribe("GP-API merchant account status sandbox", () => {
  const configName = "accounts-edit-status";
  const merchantId = "MER_20c2b3fcfedd484e9c3723347db56b71";
  const accountId = "FMA_99d20eb3e84d43cd98afa26467c43f64";

  beforeAll(async () => {
    const config = makeConfig(
      BaseGpApiTestConfig.MMA_Solution_APP_ID,
      BaseGpApiTestConfig.MMA_Solution_APP_KEY,
    );
    config.accessTokenInfo = await GpApiService.generateTransactionKey(config);
    config.requestLogger = new SampleRequestLogger(new Logger("logs"));

    ServicesContainer.configureService(config, configName);
  });

  afterAll(() => {
    ServicesContainer.removeConfiguration(configName);
  });

  it("PATCHes the merchant FMA account status to ACTIVE", async () => {
    // Sends { "status": "ACTIVE" } to /merchants/{merchantId}/accounts/{id}.
    // This deliberately leaves the supplied sandbox account ACTIVE.
    const result = await AccountService.editAccount(
      accountId,
      { status: "ACTIVE" },
      configName,
      merchantId,
    );

    expect(result.id).toBe(accountId);
    expect(result.status).toBe("ACTIVE");
    expect(result.action?.resultCode).toBe("SUCCESS");
  });

  it("rejects a status edit without an account ID", async () => {
    await expect(
      AccountService.editAccount(
        "",
        { status: "ACTIVE" },
        configName,
        merchantId,
      ),
    ).rejects.toThrow(new BuilderError("Account ID is required."));
  });

  it("rejects an edit with no editable fields", async () => {
    await expect(
      AccountService.editAccount(accountId, {}, configName, merchantId),
    ).rejects.toThrow(new BuilderError("Editable account data is required."));
  });

  it("rejects a status edit for a non-existent account", async () => {
    await expect(
      AccountService.editAccount(
        "FMA_00000000000000000000000000000000",
        { status: "ACTIVE" },
        configName,
        merchantId,
      ),
    ).rejects.toBeInstanceOf(GatewayError);
  });

  it("rejects an invalid account status", async () => {
    await expect(
      AccountService.editAccount(
        accountId,
        { status: "INVALID" as "ACTIVE" },
        configName,
        merchantId,
      ),
    ).rejects.toBeInstanceOf(GatewayError);
  });

  it("gets the merchant FMA account through both account detail services", async () => {
    const account = await AccountService.getAccount(
      accountId,
      configName,
      merchantId,
    );
    const fma = await AccountService.getFmaAccount(
      accountId,
      merchantId,
      configName,
    );

    expect(account.id).toBe(accountId);
    expect(fma.id).toBe(accountId);
    expect(account.type).toBe("FUND_MANAGEMENT");
    expect(account.status).toBe("ACTIVE");
    expect(account.capabilities).toEqual(fma.capabilities);
    expect(account.platform).toEqual(fma.platform);
    expect(account.paymentProcessingStatistics).toEqual(
      fma.paymentProcessingStatistics,
    );
    expect(account.action?.resultCode).toBe("SUCCESS");
    expect(fma.action?.resultCode).toBe("SUCCESS");
  });
});

function makeConfig(appId: string, appKey: string): GpApiConfig {
  const config = new GpApiConfig();
  config.appId = appId;
  config.appKey = appKey;
  config.channel = Channel.CardNotPresent;
  config.environment = Environment.Test;
  config.serviceUrl = BASE_URL;
  return config;
}

sandboxDescribe(
  "GP-API Accounts sandbox — multiple application credential pairs",
  () => {
    let pair1Config: GpApiConfig;
    let pair2Config: GpApiConfig;
    let pair2MerchantManagementAccountId: string;
    let pair3Config: GpApiConfig | undefined;

    beforeAll(async () => {
      // Pair 1: default GP-API app credentials. Generate a token and configure it
      // for merchant account listing.
      pair1Config = makeConfig(
        BaseGpApiTestConfig.appId,
        BaseGpApiTestConfig.appKey,
      );
      pair1Config.accessTokenInfo =
        await GpApiService.generateTransactionKey(pair1Config);
      ServicesContainer.configureService(pair1Config, pair1ConfigName);

      // Pair 2: merchant/partner app credentials. Read the MMA ID from this pair's
      // access-token account scope, then use its token for detail requests.
      pair2Config = makeConfig(
        BaseGpApiTestConfig.PARTNER_SOLUTION_APP_ID,
        BaseGpApiTestConfig.PARTNER_SOLUTION_APP_KEY,
      );
      pair2Config.accessTokenInfo =
        await GpApiService.generateTransactionKey(pair2Config);
      pair2MerchantManagementAccountId =
        pair2Config.accessTokenInfo.merchantManagementAccountID;
      ServicesContainer.configureService(pair2Config, pair2ConfigName);

      // if (pair3AppId && pair3AppKey) {
      pair3Config = makeConfig(
        BaseGpApiTestConfig.MMA_Solution_APP_ID,
        BaseGpApiTestConfig.MMA_Solution_APP_KEY,
      );
      pair3Config.accessTokenInfo =
        await GpApiService.generateTransactionKey(pair3Config);
      ServicesContainer.configureService(pair3Config, pair3ConfigName);
      // }
    });

    afterAll(() => {
      ServicesContainer.removeConfiguration(pair1ConfigName);
      ServicesContainer.removeConfiguration(pair2ConfigName);
      if (pair3Config) ServicesContainer.removeConfiguration(pair3ConfigName);
    });

    it("uses Pair 1 token to get merchant accounts", async () => {
      const result = await AccountService.listAccounts(
        { page: 1, pageSize: 10 },
        pair1ConfigName,
      );

      expect(Array.isArray(result.accounts)).toBe(true);
      expect(result.accounts.length).toBeLessThanOrEqual(10);
      expect(result.paging?.page).toBe(1);
      expect(pair1Config.accessTokenInfo.accessToken).toBeTruthy();
    });

    it("uses Pair 2 token and its token-scope account ID to get a single account", async () => {
      expect(pair2Config.accessTokenInfo.accessToken).toBeTruthy();
      expect(pair2MerchantManagementAccountId).toMatch(/^MMA_/);

      const result = await AccountService.getAccount(
        pair2MerchantManagementAccountId,
        pair2ConfigName,
      );

      expect(result.id).toBe(pair2MerchantManagementAccountId);
    });

    it("uses Pair 2 token to get the specified FMA account at /accounts/{id}", async () => {
      const result = await AccountService.getAccount(FMA_ID, pair2ConfigName);

      expect(result.id).toBe(FMA_ID);
      expect(result.type).toBe("FUND_MANAGEMENT");
    });

    (BaseGpApiTestConfig.MMA_Solution_APP_ID &&
      BaseGpApiTestConfig.MMA_Solution_APP_KEY
      ? it
      : it.skip)(
      "uses Pair 3 token to get the supplied MMA account at /accounts/{id}",
      async () => {
        expect(pair3Config?.accessTokenInfo.accessToken).toBeTruthy();
        const result = await AccountService.getAccount(
          MMA_ACCOUNT_ID,
          pair3ConfigName,
        );

        expect(result.id).toBe(MMA_ACCOUNT_ID);
        expect(result.type).toBe("MERCHANT_MANAGEMENT");
      },
    );

    it("rejects getFmaAccount with a wrong merchant ID", async () => {
      const wrongMerchantId = "MER_00000000000000000000000000000000";

      await expect(
        AccountService.getFmaAccount(FMA_ID, wrongMerchantId, pair2ConfigName),
      ).rejects.toBeInstanceOf(GatewayError);
    });

    it("rejects getAccount with a wrong merchant ID", async () => {
      const wrongMerchantId = "MER_00000000000000000000000000000000";

      await expect(
        AccountService.getAccount(FMA_ID, pair2ConfigName, wrongMerchantId),
      ).rejects.toBeInstanceOf(GatewayError);
    });

    it("rejects getFmaAccount with a non-existent FMA account ID", async () => {
      const nonExistentAccountId = "FMA_00000000000000000000000000000000";

      await expect(
        AccountService.getFmaAccount(
          nonExistentAccountId,
          pair2MerchantManagementAccountId,
          pair2ConfigName,
        ),
      ).rejects.toBeInstanceOf(GatewayError);
    });
    it("rejects getFmaAccount with a null merchant ID", async () => {
      const nullMerchantId: any = null;

      await expect(
        AccountService.getFmaAccount(FMA_ID, nullMerchantId, pair2ConfigName),
      ).rejects.toBeInstanceOf(GatewayError);
    });
  },
);
