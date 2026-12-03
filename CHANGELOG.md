# Changelog
## Latest - v3.18.00 (12/03/26):
- [GP-API] - Added account management through AccountService: getAccount, listAccounts, editAccount and getFmaAccount.
- [Synk-fixes] - Fixed XSS and error-leak issues, added rate limiting and removed a hardcoded API key.
- [Dependencies] - Upgraded qs, express, body-parser and related packages.

## v3.17.00 (11/19/26):
### Enhancements:
- [GP-API] - Added Funds Management credit/debit FMA accounts, retrieve and list funds with date filtering, idempotency support, and comprehensive response metadata

## v3.16.00 (11/05/26):
### Enhancements:
- [GP-API] - Added Actions reporting: ReportingService.findActionsPaged() lists actions with 11 filter options (ActionId, ActionType, Resource, ResourceStatus, ResourceId, MerchantName, AccountName, AppName, Version, ResponseCode, HttpResponseCode), date range filtering, and sorting support; ReportingService.actionDetail(id) retrieves single action details. New entities: ActionSummary, ActionPagedResult, ActionMetadata, ActionSortProperty.

## v3.15.00 (10/29/26):
### Enhancements:
- [GP-API] - Expanded Disputes list/detail response mappings, including action, merchant/account scope, payer and merchant amounts, card metadata, financial adjustments, provider evidence, and transaction details.
- [GP-API] - Added Disputes order reference and acquirer code filters, Mastercard pre-dispute stage, and the document ID helper. Document download exposes both `b64Content` and `b64_content`.
- [GP-API] - Accept and Challenge retain the `Transaction` response and now expose mapped `disputeSummary` and `action` details. Accept sends no request body.
- [GP-API] - Added deterministic field-level tests and expanded sandbox dispute examples.

## v3.14.00 (10/15/26):
### Enhancements:
- [GP-API] - Complete Access Token feature : Added support for all GP-API request parameters (restrictedToken) and response fields (type, appId, appName, timeCreated, secondsToExpire, intervalToExpire, email, merchantName, fileProcessingAccount fields, scope accounts array). AccessTokenInfo now exposes all token metadata for full GP-API spec compliance.
-[UPA-MITC] - Enhance UPA refund flow and improved transaction response mapping.

## v3.13.00 (10/01/26):
### Enhancements:
- [UPA-MITC] - Added UPA Capture/AuthCompletion support, including capture amount, pre-authorization amount, tax, tip, invoice, and CPC processing fields.
- [UPA-MITC] - Improved UPA request serialization for clerk ID, card-on-file indicators, pre-authorization amounts, base amounts, and direct marketing fields.
- [UPA-MITC] - Enhanced transaction response mapping for tax amount, card brand transaction ID, approval details, device response data, invoice number, clerk ID, and card metadata.
- [UPA-MITC] - Added validation coverage for Capture, Void, and enhanced UPA transaction workflows.

## v3.12.00 (09/24/26):
### Enhancements:
- [UPA-MITC] - Expanded Terminal Builder support with recurring, shipping, tax, healthcare, confirmation, and surcharge transaction fields.
- [UPA-MITC] - Enhanced UPA transaction mapping for Capture, Refund, Delete PreAuth, lodging updates, Auth, and Sale, including tip, cashback, tax, invoice, purchase order, clerk, and CPC processing fields.
- [UPA-MITC] - Added `preAuthAmount`, `taxAmount`, and `processCPC` response mappings with GP-API fallback support.


## v3.11.04 (08/27/26):
### Enhancements:
- [UPA-MITC] - Added UPA SDK for key sale, authorize, refund, verify, tipAdjust, and line-item workflows, including clerkId, cardBrandTransId, shipping/invoice data, line items, and refund request handling

## v3.11.03 (08/20/26):
### Enhancements:
- [UPA-MITC] - Improved UPA error mapping to expose full failure responses through GatewayError.Expanded UPA error-response test coverage across Sale, Void, and Refund flows
- [UPA-MITC] - Added missing response field mappings across EOD, SAF, batch, and report flows.

## v3.11.02 (08/13/26):
### Enhancements:
- [UPA-MITC] - Added `Scan` command with optional ScanData parameters; parameterless calls supported; scanData response in GP-API and MITC paths.
- [UPA-MITC] - Added `Void` command with dual identifier support (tranNo/terminalRefNumber or referenceNumber/transactionId).

## v3.11.01 (08/06/26):
### Enhancements:
- [UPA-MITC] - Added targeted support for Mexico GP API CP UPA type handling in the Node SDK. Updated request/response flows to correctly recognize the new UPA type.

## v3.11.00 (07/23/26):
### Enhancements:
- [UPA-MITC] - Added Semi-Integrated (SI) support in the Node SDK for UPA device commands in MEET_IN_THE_CLOUD mode, exposed through DeviceService.create(config), with UPA-spec message dispatch and request/response logging.

  Commands added in this release:
    - **Admin:** `ping`, `reboot`, `cancel`, `registerPOS`, `getSignature`, `endOfDay`, `sendStoreAndForward`, `deleteSaf`
    - **Transaction:** `sale`, `verify`, `balance`, `reverse`, `deletePreAuth`, `startCardTransaction`, `updateLodgingDetail().withLodgingData()`
    - **Reporting:** `getSAFReport`, `findBatches`, `getBatchReport`, `getBatchDetails`, `getOpenTabDetails`

## v3.10.15 (07/08/26):
### Enhancements:
- [Other] fix formatting setting
- [Portico] Added txn id mapping
- [GP-API] Portico Credentials Support for GP-API Access Token

## v3.10.14 (06/24/26):
### Enhancements:
- [GP-API] Added support for Visa Direct Account Funding Transactions (AFT)

## v3.10.13 (05/27/26):
### Enhancements:
- [Portico] Added clerkId in Portico 

## v3.10.12 (02/18/26):
### Enhancements:
- [GP-API] Added EU Data Residency support 

## v3.10.11 (02/11/26):
### Enhancements:
- [GP-API] Added in APM added PAYU for OB 

## v3.10.10 (01/15/26):
### Enhancements:
- [GP-API] Added Blik alternative payment method support to SDK

##  v3.10.9 (12/04/25):
### Enhancements:
- [Portico] Added withstartdate and withenddate for reporting
- [Portico] Implemented amountIndicator element 

## v3.10.8 (10/03/25):

### Enhancements:

- [Other] Unify all branding under Global Payments

## v3.10.7 (07/23/25):

### Enhancements:

- [Portico] Added AutoSubstantiation coverage to Portico

## v3.10.6 (05/13/25):

### Enhancements:

- [Portico] Fix to reporting response mapping

## v3.10.5 (04/09/25):

### Enhancements:

- [Other] Updates to code to address security vulnerabilities
- [Dependencies] Update dependency versions to address security vulnerabilities

## v3.10.4 (03/21/25):

### Enhancements:

- [Recurring] Fix typing issues with recurring payments

## v3.10.3 (11/06/24):

### Enhancements:

- [Portico] Map additional response messages

## v3.10.2 (10/31/24):

### Enhancements:

- [Other] E2E sample app GooglePay API and Portico
- [Portico] Added 3d secure credit transactions

## v3.10.1 (09/10/24):

### Enhancements:

- [Other] Fix to entities Exports
- [Dependencies] Change to webpack version

## v3.10.0 (08/27/24):

### Enhancements:

- [GP-API] Added support DCC

## v3.9.0 (08/20/24):

### Enhancements:

- [GP-API] Added support for ACH, APM and EBT

## v3.8.2 (08/14/24):

### Enhancements:

- [Portico] Added support for incremental Auth.

## v3.8.1 (08/05/24):

### Enhancements:

- [Portico] Added support for lvl iii transactions.
- [Portico] Fix to tokenAction block scope issue.

## v3.8.0 (07/16/24):

### Enhancements:

- [GP-API] Add disputes feature
- [GP-ECOM] Add HPP capture article updates
- [Other] Switch automated tests from Ava to Jest

## v3.7.0 (06/18/24):

### Enhancements:

- [GP-API] Add deposits feature
- [GP-API] Fix authorization code mapping
- [GP-API] Improve testing
- [Validations] Improve validations mechanism
- [Portico] Added support for unique MUT request.

## v3.6.2 (06/07/24):

### Enhancements:

- [Portico] Fix code to conform to linting rules.

## v3.6.1 (06/04/24):

### Enhancements:

- [Portico] Add 'update token expiry' and 'delete token' functionality.

## v3.6.0 (05/30/24):

### Enhancements:

- [GP-API] Add 3D Secure features

## v3.5.3 (05/23/24):

### Fix:

- [Portico] Handle async response for debit reversal testcase.
- [Package.json]  Added files configuration to be included in npm publish due to a change.

## v3.5.2 (05/21/24):

### Enhancements:

- [Portico] Added DebitReversal portico support with fromId.

## v3.5.1-fix-4 (04/26/24):

### Fix:

- Fix issue on Npm registry with missing lib folder.

## v3.5.0 (04/10/24):

### Enhancements:

- [GP-API] Add Transaction API methods

## v3.4.0 (03/12/24):

### Enhancements:

- [GP-API] Add stored payments and reports for stored payments

## v3.3.3 (02/27/24):

### Enhancements:

- PayPlan Enhancements: - Added payment methods to customer response
    - Cardtype, NameOnAccount , and Last4 of both credit card and ACH are included in payment response
    - Fix for Processor Configuration error response message
    - Added 204 as a success code when Request is successful; but response contains no data

## v3.3.2 (02/22/24):

### Enhancements:

- Code cleanup

## v3.3.1 (02/08/24):

### Enhancements:

- [RequestLogger] Backfill request logger on missing places

## v3.3.0 (01/31/24):

### Enhancements:

- [RequestLogger] Add request logger implementation on GpEcom and GpApi

## v3.2.0 (01/18/24):

### Enhancements:

- [UPA-MIC] Add MiC connector for UPA via GP-API

## v3.1.0 (10/31/23)

### Enhancements:

- [GP-API] Generate Access Token for GP API users
    - https://developer.globalpay.com/api/access-token

### Bug Fixes:

- Change tslint with eslint and fix existing lint errors

## v3.0.0 (10/03/23)

### Enhancements:

- Upgrade Typescript to v5 to use latest functionalities

## v2.0.0 (09/21/23)

### Enhancements:

- [GP-ECOM] Add configuration and use it in existing functionality
- From now on we are going to use containers in order to configure the services in Node SDK.

## v1.4.9 (05/17/23)

#### Profac Enhancements

- Profac Implementation - Implement profac functionality.

#### Reporting Enhancements

- SdkNameVersion Identifier: Name and Version of the SDK used for integration, where applicable.

## v1.4.8 (12/13/22)

####     
