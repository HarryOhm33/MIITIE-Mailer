const path = require("path");
const fs = require("fs");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const transporter = require("../utils/sesTransporter");
const experts = require("./experts.js");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const SUBJECT = "Invitation to Pitch Deck Preparation Workshop | MIITIE";

// Simple template engine for placeholder replacement
function renderTemplate(template, data) {
  return template.replace(/{{(\w+)}}/g, (_, key) => data[key] !== undefined ? data[key] : "");
}

(async () => {
  try {
    const templatePath = path.join(__dirname, "inviteExpert.html");
    if (!fs.existsSync(templatePath)) {
      throw new Error(`HTML template not found at ${templatePath}`);
    }

    const htmlTemplate = fs.readFileSync(templatePath, "utf-8");
    const posterPath = path.join(__dirname, "invite_expert.jpeg");
    const logoPath = path.join(__dirname, "../utils/miitie-logo.png");

    console.log(`🚀 Starting expert invitation mailer process for ${experts.length} expert(s)...\n`);

    for (const expert of experts) {
      const variables = {
        id: expert.id,
        name: expert.name || "Expert",
        email: expert.email,
        designation: expert.designation || "Founder"
      };

      const html = renderTemplate(htmlTemplate, variables);

      const text = `
To,
${variables.name}
${variables.designation}

Subject: Invitation to Pitch Deck Preparation Workshop | MIITIE

Respected ${variables.name} Sir,

Greetings from Mithila Institute of Inclusive Technological Innovation and Entrepreneurship (MIITIE), Incubation Centre, Darbhanga College of Engineering, Darbhanga.

We are pleased to extend a cordial invitation to you for our upcoming Pitch Deck Preparation Workshop, organized by the Startup Cell, DCE Darbhanga under MIITIE Incubation Centre and supported by Startup Bihar (Government of Bihar Initiative).

The workshop aims to help participants build compelling, investor-ready pitch decks and strengthen their presentation skills for funding and growth opportunities.

Event Details:
• Event: Pitch Deck Preparation Workshop
• Date: Monday, 27th July 2026
• Reporting Time: 09:30 AM
• Session Timing: 10:00 AM – 12:30 PM
• Venue: Auditorium, Darbhanga College of Engineering, Darbhanga

The detailed invitation poster (invite_expert.jpeg) has been attached to this email. We kindly request you to go through it and join us for this enriching session.

We look forward to your valuable presence and participation.

Best regards,

Ankit Kumar
Asst. Prof. (ME)
Incharge, MIITIE – Incubation Centre
Darbhanga College of Engineering, Darbhanga

Website: https://startup.bihar.gov.in/
Email: startup-bihar@gov.in
Helpline: 1800 345 6214
      `.trim();

      const attachments = [];

      // 1. Inline CID attachment for MIITIE Logo (renders directly in email header)
      if (fs.existsSync(logoPath)) {
        attachments.push({
          filename: "miitie-logo.png",
          path: logoPath,
          cid: "miitie-logo",
          contentType: "image/png"
        });
      }

      // 2. Regular photo attachment (attached as file to mail, not embedded inline in body)
      if (fs.existsSync(posterPath)) {
        attachments.push({
          filename: "invite_expert.jpeg",
          path: posterPath,
          contentType: "image/jpeg"
        });
      }

      await transporter.sendMail({
        from: `MIITIE Incubation Cell <${process.env.SES_FROM_EMAIL}>`,
        to: expert.email,
        replyTo: process.env.REPLY_TO_EMAIL,
        subject: SUBJECT,
        text,
        html,
        attachments
      });

      console.log(`✅ [ID: ${expert.id}] Invitation sent to ${expert.name} (${expert.email})`);

      // Rate limit protection
      await sleep(1500);
    }

    console.log("\n🎉 All expert invitations sent successfully!");
  } catch (err) {
    console.error("❌ Failed to send expert invitations:", err);
  }
})();
