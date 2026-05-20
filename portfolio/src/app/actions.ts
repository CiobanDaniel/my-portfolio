"use server";
import { getCloudflareContext } from "@opennextjs/cloudflare";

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

export async function sendEmail(prevState: any, formData: FormData) {
  // 1. Extract data from the form payload
  const name = formData.get("name")?.toString().trim() ?? "";
  const email = formData.get("email")?.toString().trim() ?? "";
  const message = formData.get("message")?.toString().trim() ?? "";

  if (!name || !email || !message) {
    return { success: false, error: "Please fill in all fields." };
  }

  try {
    // 2. Safely grab all Cloudflare Secrets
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

    // 3. Send via Brevo API using your robust configuration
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
        subject: `Portfolio Contact — from ${name}`,
        textContent: `Sender: ${name} (${email})\n\nMessage:\n${message}`,
        htmlContent: `
          <h3>New Inquiry from: ${name}</h3>
          <p><strong>Email:</strong> ${email}</p>
          <hr/>
          <p>${message.replace(/\n/g, '<br/>')}</p>
        `
      }),
    });

    if (brevoResponse.ok) {
      return { success: true };
    }

    // 4. Handle Brevo-specific errors gracefully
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

    return { success: false, error: `Could not send message (${brevoResponse.status}).${hint}` };

  } catch (error) {
    console.error("Action error:", error);
    return { success: false, error: "Failed to process request." };
  }
}
