import { NextResponse } from "next/server";
import { createMailer } from "@/lib/mailer";
import { escapeHtml } from "@/lib/escapeHtml";
import { errorSummary } from "@/lib/safeLog";

export async function POST(req: Request) {
  try {
    // Extract data from request
    const { name, email, countryCode, contactNo, inquiry, subject, message } =
      await req.json();

    if (
      !name ||
      !email ||
      !countryCode ||
      !contactNo ||
      !inquiry ||
      !subject ||
      !message
    ) {
      return new Response(
        JSON.stringify({ error: "All fields are required" }),
        { status: 400 }
      );
    }

    // ✅ Setup Nodemailer Transporter
    // Mailbox credentials come from server-side environment variables only.
    const emailUser = process.env.EMAIL_USER;
    const emailPassword = process.env.EMAIL_PASSWORD;
    if (!emailUser || !emailPassword) {
      console.error("EMAIL_USER / EMAIL_PASSWORD are not configured.");
      return NextResponse.json({ error: "Email is not configured" }, { status: 500 });
    }
    const transporter = createMailer(emailUser, emailPassword);

    // ✅ Email Content
    const mailOptions = {
      from: { name: "Onyx Renders", address: emailUser },
      to: "inquiries@onyxrenders.com",
      replyTo: email,
      subject: `📩 New Quote Request: ${subject}`,
      html: `
        <div style="
            font-family: Arial, sans-serif; 
            max-width: 600px; 
            margin: 0 auto; 
            padding: 20px; 
            border: 1px solid #ddd; 
            border-radius: 8px; 
            background-color: #f9f9f9;">

            <h2 style="color: #114046; text-align: center;">📢 New Quote Inquiry</h2>
            <p style="font-size: 16px; text-align: center; color: #555;">
            You have received a new quote request. Below are the details:
            </p>

            <div style="background: #fff; padding: 15px; border-radius: 8px; box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);">
            <p><strong>👤 Name:</strong> ${escapeHtml(name)}</p>
            <p><strong>📧 Email:</strong> <a href="mailto:${escapeHtml(email)}" style="color: #007bff; text-decoration: none;">${escapeHtml(email)}</a></p>
            <p><strong>📞 Contact:</strong> ${escapeHtml(countryCode)} ${escapeHtml(contactNo)}</p>
            <p><strong>📌 Inquiry Type:</strong> ${escapeHtml(inquiry)}</p>
            <p><strong>📝 Message:</strong> ${escapeHtml(message)}</p>
            </div>

            <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">

            <p style="font-size: 14px; color: #888; text-align: center;">
            This email was sent automatically via the website's "Get a Quote" form.
            </p>
        </div>
        `,
    };

    // ✅ Send Email
    await transporter.sendMail(mailOptions);

    return NextResponse.json({ message: "Email sent successfully" });
  } catch (error) {
    console.error("Quote email failed:", errorSummary(error));
    return NextResponse.json(
      { error: "Failed to send email" },
      { status: 500 }
    );
  }
}
