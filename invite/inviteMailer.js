require("dotenv").config();

const fs = require("fs");
const path = require("path");
const transporter = require("../utils/sesTransporter");
const founders = require("../utils/incubatees.js");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const SUBJECT = "Invitation to Pitch Deck Preparation Workshop | MIITIE";

// Simple template engine
function renderTemplate(template, data) {
  return template.replace(/{{(\w+)}}/g, (_, key) => data[key] || "");
}

(async () => {
  try {
    const htmlTemplate = fs.readFileSync(
      path.join(__dirname, "invitation.html"),
      "utf-8",
    );

    for (const founder of founders) {
      const variables = {
        founder: founder.founderName,
        startupName: founder.companyName,
      };

      const html = renderTemplate(htmlTemplate, variables);

      const text = `
To,
${founder.founderName}
${founder.companyName}

Dear Madam/Sir,

Greetings from Mithila Institute of Inclusive Technological Innovation and Entrepreneurship (MIITIE), Incubation Centre, Darbhanga College of Engineering, Darbhanga.

We are pleased to share with you the invitation for our upcoming **Pitch Deck Preparation Workshop**, being organized by MIITIE Incubation Centre for startup founders, entrepreneurs, and innovators.

The workshop aims to help participants build compelling, investor-ready pitch decks and strengthen their presentation skills for funding and growth opportunities.

Event Details:

• Date: 27th July 2026
• Reporting Time: 09:30 AM
• Venue: Auditorium, Darbhanga College of Engineering, Darbhanga

The detailed invitation has been attached to this email as a PDF. We kindly request you to go through it and join us for this enriching session.

We look forward to your valuable presence and participation.

Best regards,

Ankit Kumar
Asst. Prof. (ME)
Incharge, MIITIE – Incubation Centre
Darbhanga College of Engineering, Darbhanga

For any queries:
Website: https://startup.bihar.gov.in/
Email: startup-bihar@gov.in
Helpline: 1800 345 6214
      `.trim();

      await transporter.sendMail({
        from: `MIITIE Incubation Cell <${process.env.SES_FROM_EMAIL}>`,
        to: founder.email,
        replyTo: process.env.REPLY_TO_EMAIL,
        subject: SUBJECT,
        text,
        html,
        attachments: [
          {
            filename: "Pitch-Deck-Banner.png",
            path: path.join(__dirname, "Pitch-Deck-Banner.png"),
            cid: "pitch-deck-banner",
            contentType: "image/png",
          },
          {
            filename: "Pitch-Deck-Preparation-Workshop.pdf",
            path: path.join(__dirname, "invitation.pdf"),
            contentType: "application/pdf",
          },
        ],
      });

      console.log(
        `✅ ${founder.id}. Invitation sent to ${founder.companyName} (${founder.email})`,
      );

      // Small delay to stay within SES rate limits
      await sleep(1500);
    }

    console.log("🎉 All invitations sent successfully");
  } catch (err) {
    console.error("❌ Failed to send invitations:", err);
  }
})();
