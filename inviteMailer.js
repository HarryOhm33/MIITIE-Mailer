require("dotenv").config();

const fs = require("fs");
const path = require("path");
const transporter = require("./sesTransporter");
const founders = require("./incubatees.js");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const FORM_LINK = "https://forms.gle/ZBWHvyrR7cmK5oB59";
const SUBJECT =
  "Invitation to Manthan – National Startup Day Interaction Session | MIITIE";

// simple template engine
function renderTemplate(template, data) {
  return template.replace(/{{(\w+)}}/g, (_, key) => data[key] || "");
}

(async () => {
  try {
    const htmlTemplate = fs.readFileSync(
      path.join(__dirname, "invitation.html"),
      "utf-8"
    );

    for (const founder of founders) {
      const variables = {
        founder: founder.founderName, // {{founder}}
        startupName: founder.companyName, // {{startupName}}
        formLink: FORM_LINK,
      };

      const html = renderTemplate(htmlTemplate, variables);

      const text = `
To,
${founder.founderName}
${founder.companyName}

Subject: Invitation to Manthan – National Startup Day Interaction Session

Dear Madam/Sir,

Greetings from Mithila Institute of Inclusive Technological Innovation and Entrepreneurship (MIITIE),
Incubation Centre, Darbhanga College of Engineering.

We are pleased to invite ${founder.companyName} to participate in
“Manthan” – National Startup Day Interaction Session.

Event Details:
• Event Name: Manthan – National Startup Day
• Date: 16th January 2026
• Time: 02:00 PM onwards
• Venue: Incubation Centre, Darbhanga College of Engineering, Darbhanga

Please confirm your participation by filling out the form below:
${FORM_LINK}

Best regards,

MIITIE Incubation Centre
Darbhanga College of Engineering

For any queries, please contact us at support@miitie.org
      `.trim();

      await transporter.sendMail({
        from: `MIITIE Incubation Cell <${process.env.SES_FROM_EMAIL}>`,
        to: founder.email,
        replyTo: process.env.REPLY_TO_EMAIL,
        subject: SUBJECT,
        text, // plain text
        html, // HTML template
        attachments: [
          {
            filename: "Invitation.pdf",
            path: path.join(__dirname, "invitation.pdf"),
            contentType: "application/pdf",
          },
        ],
      });

      console.log(
        `✅ ${founder.id}. Invitation sent to ${founder.companyName} (${founder.email})`
      );

      await sleep(1500); // SES safe
    }

    console.log("🎉 All invitations sent successfully");
  } catch (err) {
    console.error("❌ Failed to send invitations:", err);
  }
})();
