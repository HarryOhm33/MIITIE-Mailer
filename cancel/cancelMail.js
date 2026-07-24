require("dotenv").config();

const transporter = require("../utils/sesTransporter");
const founders = require("../utils/incubatees.js");

// delay helper (SES safe)
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

(async () => {
  try {
    for (const founder of founders) {
      const text = `Dear ${founder.founderName},

Greetings from MIITIE Incubation Cell.

Due to official state-level participation in Avinya 2.0 – National Startup Day (Patna),
the Manthan event has been rescheduled.

The new date will be announced soon.

Thank you for your valuable support.

Regards,
MIITIE Incubation Cell

For any queries, please contact us at support@miitie.org`;

      await transporter.sendMail({
        from: `MIITIE Incubation Cell <${process.env.SES_FROM_EMAIL}>`,
        to: founder.email,
        subject: "Update: Manthan Event Rescheduled | MIITIE",
        text,
      });

      console.log(
        `✅ ${founder.id}. sent to ${founder.email}, ${founder.founderName}`
      );

      // prevent SES throttling
      await sleep(2000);
    }

    console.log("🎉 All emails sent successfully");
    process.exit(0);
  } catch (err) {
    console.error("❌ Email sending failed:", err);
    process.exit(1);
  }
})();
