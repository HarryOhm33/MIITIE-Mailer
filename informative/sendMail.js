require("dotenv").config();

const fs = require("fs");
const path = require("path");
const transporter = require("../utils/sesTransporter");
const founders = require("../utils/incubatees.js");

const REGISTRATION_LINK = "https://forms.gle/ekBtisNQQzdc9gAe8";
const SUBJECT =
  "Follow-up: Pitch Deck Preparation Workshop Registration | MIITIE";
const template = fs.readFileSync(
  path.join(__dirname, "template.html"),
  "utf-8",
);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function escapeHtml(value = "") {
  return String(value).replace(
    /[&<>\"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );
}

function renderTemplate(founder) {
  return template
    .replace(/{{FOUNDER_NAME}}/g, escapeHtml(founder.founderName))
    .replace(/{{COMPANY_NAME}}/g, escapeHtml(founder.companyName))
    .replace(/{{REGISTRATION_LINK}}/g, REGISTRATION_LINK);
}

(async () => {
  try {
    for (const founder of founders) {
      const html = renderTemplate(founder);
      const text = `Dear ${founder.founderName},

Greetings from MIITIE Incubation Centre.

This is a follow-up regarding the upcoming Pitch Deck Preparation Workshop. We invite ${founder.companyName} to register and confirm participation.

Event Details:
Date: 27th July 2026
Reporting Time: 09:30 AM
Venue: Auditorium, Darbhanga College of Engineering, Darbhanga

Register here: ${REGISTRATION_LINK}

If you have already registered, please disregard this email. We look forward to your valuable participation.

Best regards,
MIITIE Incubation Centre
Darbhanga College of Engineering, Darbhanga`;

      await transporter.sendMail({
        from: `MIITIE Incubation Cell <${process.env.SES_FROM_EMAIL}>`,
        to: founder.email,
        replyTo: process.env.REPLY_TO_EMAIL,
        subject: SUBJECT,
        text,
        html,
      });

      console.log(
        `${founder.id}. Follow-up sent to ${founder.email}, ${founder.founderName}`,
      );
      await sleep(2000);
    }

    console.log("All follow-up emails sent successfully");
  } catch (err) {
    console.error("Follow-up email sending failed:", err);
    process.exitCode = 1;
  }
})();
