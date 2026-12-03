const fs = require('fs');
const {json} = require('micro');
const {promisify} = require('util');
const {
  Address,
  CreditCardData,
  GpEcomConfig,
  ServicesContainer,
  TransactionModifier,
  SampleRequestLogger,
  Logger,
} = require('globalpayments-api');

const readFileAsync = promisify(fs.readFile);

const showIndex = async (res) => {
  const html = await readFileAsync('index.html');
  res.end(html);
};

const configure = () => {
  const config = new GpEcomConfig();

  config.merchantId = 'heartlandgpsandbox';
  config.accountId = 'apitest';
  config.sharedSecret = 'secret';
  config.serviceUrl = 'https://api.sandbox.realexpayments.com/epage-remote.cgi';
  config.requestLogger = new SampleRequestLogger(new Logger("logs"));
  ServicesContainer.configureService(config);
}

module.exports = async (req, res) => {
  switch (req.method) {
    case 'GET':
      await showIndex(res);
      break;
    case 'POST':
      // obtain request data
      const data = await json(req);

      // create payment request with gateway
      configure();

      const card = new CreditCardData();
      card.token = data.response.details.paymentMethodToken.token;
      card.mobileType = data.mobileType;

      const address = new Address();
      address.postalCode = data.response.details.cardInfo.billingAddress.postalCode;

      try {
        const payment = await card.charge('20.00')
          .withCurrency('USD')
          .withAddress(address)
          .withModifier(TransactionModifier.EncryptedMobile)
          .execute();

        res.end(JSON.stringify({
          error: false,
          response: payment,
        }));
      } catch (e) {
        console.log(e);
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({
          error: true,
          exception: {
            code: 'PAYMENT_ERROR',
            message: 'An error occurred processing your payment. Please try again.',
          },
        }));
      }
      break;
    default:
      res.end();
  }
};