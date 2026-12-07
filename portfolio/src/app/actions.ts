"use server";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export type ContactActionState = {
  success: boolean;
  error?: string;
} | null;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ALLOWED_TOPICS = new Set([
  "Role / Internship",
  "Request CV",
  "Collaboration",
  "General Inquiry",
]);

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normalizeHttpUrl(raw: string): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

// Safely extract environment variables on Cloudflare Edge
async function getRuntimeVar(name: string): Promise<string | undefined> {
  const fromProcess = process.env[name]?.trim();
  if (fromProcess) return fromProcess;

  try {
    const { env } = await getCloudflareContext({ async: true });
    const value = (env as Record<string, unknown>)[name];
    return typeof value === "string" ? value.trim() : undefined;
  } catch {
    return undefined;
  }
}

export async function sendEmail(
  _prevState: ContactActionState,
  formData: FormData
): Promise<ContactActionState> {
  // Honeypot trap: bots filling hidden fields get a silent no-op success
  const honeypot = formData.get("website")?.toString().trim() ?? "";
  if (honeypot) {
    return { success: true };
  }

  const rawTopic = formData.get("topic")?.toString().trim() ?? "";
  const topic = ALLOWED_TOPICS.has(rawTopic) ? rawTopic : "General Inquiry";
  const name = formData.get("name")?.toString().trim() ?? "";
  const email = formData.get("email")?.toString().trim() ?? "";
  const rawSubject = formData.get("subject")?.toString().trim() ?? "";
  const rawReferenceUrl = formData.get("referenceUrl")?.toString().trim() ?? "";
  const message = formData.get("message")?.toString().trim() ?? "";

  if (!name || !email || !message) {
    return { success: false, error: "Please fill in your name, email, and message." };
  }
  if (name.length < 2 || name.length > 100) {
    return { success: false, error: "Name must be between 2 and 100 characters." };
  }
  if (email.length > 254 || !EMAIL_REGEX.test(email)) {
    return { success: false, error: "Please enter a valid email address." };
  }
  if (rawSubject.length > 150) {
    return { success: false, error: "Subject must be 150 characters or fewer." };
  }

  let validatedReferenceUrl: string | null = null;
  if (rawReferenceUrl) {
    if (rawReferenceUrl.length > 500) {
      return { success: false, error: "Reference link is too long." };
    }
    validatedReferenceUrl = normalizeHttpUrl(rawReferenceUrl);
    if (!validatedReferenceUrl) {
      return {
        success: false,
        error: "Reference link must be a valid http:// or https:// URL.",
      };
    }
  }

  if (message.length < 10 || message.length > 5000) {
    return { success: false, error: "Message must be between 10 and 5000 characters." };
  }

  // Optional Cloudflare Turnstile verification
  const turnstileSecret = await getRuntimeVar("TURNSTILE_SECRET_KEY");
  if (turnstileSecret) {
    const token = formData.get("cf-turnstile-response")?.toString().trim() ?? "";
    if (!token) {
      return { success: false, error: "Please complete the verification check." };
    }

    try {
      const verifyRes = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          headers: { "content-type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            secret: turnstileSecret,
            response: token,
          }),
        }
      );
      const verifyData = (await verifyRes.json()) as { success?: boolean };
      if (!verifyData.success) {
        return { success: false, error: "Verification failed. Please try again." };
      }
    } catch (error) {
      console.error("Turnstile verification error:", error);
      return { success: false, error: "Could not verify request. Please try again." };
    }
  }

  try {
    const [apiKey, senderEmail, receiverEmail, senderName] = await Promise.all([
      getRuntimeVar("BREVO_API_KEY"),
      getRuntimeVar("BREVO_SENDER_EMAIL"),
      getRuntimeVar("BREVO_TO_EMAIL"),
      getRuntimeVar("BREVO_SENDER_NAME"),
    ]);

    if (!apiKey) {
      console.error("Missing BREVO_API_KEY");
      return { success: false, error: "Email service not configured properly." };
    }

    if (!senderEmail || !receiverEmail) {
      console.error("Missing BREVO_SENDER_EMAIL or BREVO_TO_EMAIL");
      return { success: false, error: "Email routing not configured." };
    }

    const cleanName = name.replace(/[\r\n]+/g, " ");
    const cleanSubject = rawSubject.replace(/[\r\n]+/g, " ");
    const emailSubject = cleanSubject
      ? `[${topic}] ${cleanSubject} — ${cleanName}`
      : `[${topic}] Portfolio Contact — from ${cleanName}`;

    const safeNameHtml = escapeHtml(name);
    const safeEmailHtml = escapeHtml(email);
    const safeTopicHtml = escapeHtml(topic);
    const safeSubjectHtml = cleanSubject ? escapeHtml(cleanSubject) : "";
    const safeLinkHtml = validatedReferenceUrl ? escapeHtml(validatedReferenceUrl) : "";
    const safeMessageHtml = escapeHtml(message).replace(/\n/g, "<br/>");

    const textLines = [
      `Topic: ${topic}`,
      `Sender: ${name} (${email})`,
      ...(cleanSubject ? [`Subject: ${cleanSubject}`] : []),
      ...(validatedReferenceUrl ? [`Reference Link: ${validatedReferenceUrl}`] : []),
      "",
      "Message:",
      message,
    ];

    const brevoResponse = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": apiKey,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        sender: {
          name: senderName || "Portfolio Bot",
          email: senderEmail,
        },
        to: [{ email: receiverEmail }],
        replyTo: { email, name: cleanName },
        subject: emailSubject,
        textContent: textLines.join("\n"),
        htmlContent: `
          <div style="font-family: sans-serif; line-height: 1.5; color: #18150e;">
            <p style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #b45309; margin: 0 0 6px;">${safeTopicHtml}</p>
            <h3 style="margin: 0 0 12px;">${safeSubjectHtml || "New Portfolio Inquiry"}</h3>
            <p style="margin: 4px 0;"><strong>From:</strong> ${safeNameHtml}</p>
            <p style="margin: 4px 0;"><strong>Email:</strong> ${safeEmailHtml}</p>
            ${
              safeLinkHtml
                ? `<p style="margin: 4px 0;"><strong>Link:</strong> <a href="${safeLinkHtml}">${safeLinkHtml}</a></p>`
                : ""
            }
            <hr style="border: none; border-top: 1px solid #e5e0d8; margin: 16px 0;" />
            <p style="white-space: normal;">${safeMessageHtml}</p>
          </div>
        `,
      }),
    });

    if (brevoResponse.ok) {
      return { success: true };
    }

    let hint = "";
    try {
      const data = (await brevoResponse.json()) as { message?: string };
      const msg = data.message?.toLowerCase() ?? "";
      if (msg.includes("sender") || msg.includes("not valid")) {
        hint = " Verify sender email in Brevo SMTP & API settings.";
      }
      console.error(`Brevo API Error: ${msg}`);
    } catch {
      // No-op
    }

    return {
      success: false,
      error: `Could not send message (${brevoResponse.status}).${hint}`,
    };
  } catch (error) {
    console.error("Action error:", error);
    return { success: false, error: "Failed to process request." };
  }
}
