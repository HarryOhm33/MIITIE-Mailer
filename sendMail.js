require("dotenv").config();

const fs = require("fs");
const path = require("path");
const transporter = require("./sesTransporter");
const founders = require("./incubatees.js");

const template = fs.readFileSync(
  path.join(__dirname, "template.html"),
  "utf-8"
);

// small helper for delay
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

(async () => {
  try {
    for (const founder of founders) {
      const html = template
        .replace(/{{FOUNDER_NAME}}/g, founder.founderName)
        .replace(/{{COMPANY_NAME}}/g, founder.companyName)
        .replace(/{{FORM_LINK}}/g, "https://forms.gle/4BWsfVKtiYGtyYL86");

      await transporter.sendMail({
        from: `MIITIE Incubation Cell <${process.env.SES_FROM_EMAIL}>`,
        to: founder.email,
        replyTo: process.env.REPLY_TO_EMAIL,
        subject: "MIITIE – Incubatee Details Form",
        text: `Dear ${founder.founderName},

Greetings from MIITIE Incubation Cell.

To update our official website with the latest incubatee information, we request ${founder.companyName} to kindly fill out the MIITIE Incubatee Details Form.

First, please check if your details are already visible at: 
https://miitie.org/incubatees

If you don't see your data, then please fill the form:
https://forms.gle/4BWsfVKtiYGtyYL86

We request you to complete the form at the earliest for timely updates. If you have already filled it out, please disregard this message.

Regards,
MIITIE Incubation Cell

⚠️ This is an auto-generated email. Please do not reply to this email. For any doubts, contact us at support@miitie.org`,
        html,
        // No attachments needed since we're using online logo
      });

      console.log(
        `✅ ${founder.id}. sent to ${founder.email}, ${founder.founderName}`
      );

      // prevent SES throttling
      await sleep(2000); // 2 seconds delay
    }

    console.log("🎉 All emails sent successfully");
    process.exit(0);
  } catch (err) {
    console.error("❌ Email sending failed:", err);
    process.exit(1);
  }
})();
