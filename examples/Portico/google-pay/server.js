const http = require("http");
const express = require("express");
const app = express();
const path = require("path");
const bodyParser = require("body-parser");
const rateLimit = require("express-rate-limit");
const transactionRoutes = require("./routes/transaction");

app.disable("x-powered-by");

const limiter = rateLimit({ windowMs: 60 * 1000, max: 100 });
app.use(limiter);

app.use(bodyParser.urlencoded({ extended: false }));
app.use(transactionRoutes);

app.get('/', (req, res, next)=> {
  res.sendFile(path.join(__dirname,'index.html'));
});

app.use((req, res, next) => {
  res.status(404).send("<h1>Page not found</h1>");
});

const PORT = 3000;
app.listen(PORT, ()=> {
  console.log(`Server listening on ${PORT}`);
});

