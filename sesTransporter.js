require("dotenv").config(); // Ensure this is at the top
const nodemailer = require("nodemailer");
const { SES, SendRawEmailCommand } = require("@aws-sdk/client-ses");

const sesClient = new SES({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const transporter = nodemailer.createTransport({
  SES: {
    ses: sesClient,
    aws: { SendRawEmailCommand }, // This fixes the "not a function" error
  },
});

module.exports = transporter;
