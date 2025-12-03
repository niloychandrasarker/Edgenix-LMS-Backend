require("dotenv").config();
import nodemailer, { Transporter } from "nodemailer";
import ejs from "ejs";
import path from "path";

interface EmailOptions {
  email: string;
  subject: string;
  template: string;
  data: { [key: string]: any };
}

export const sendMail = async (options: EmailOptions): Promise<void> => {
  // Create a transporter
  const { email, subject, template, data } = options;

  const port = parseInt(process.env.SMTP_PORT || "587", 10);
  const useSecure = port === 465;

  const transporterOptions: any = {
    auth: {
      user: process.env.SMTP_MAIL,
      pass: process.env.SMTP_PASSWORD,
    },
  };

  // prefer explicit host/port if provided; otherwise allow service
  if (process.env.SMTP_HOST) {
    transporterOptions.host = process.env.SMTP_HOST;
    transporterOptions.port = port;
    transporterOptions.secure = useSecure;
  } else if (process.env.SMTP_SERVICE) {
    transporterOptions.service = process.env.SMTP_SERVICE;
  }

  const transporter: Transporter =
    nodemailer.createTransport(transporterOptions);

  const templatePath = path.join(__dirname, "../mails/", template);

  try {
    const html: string = await ejs.renderFile(templatePath, data);

    const mailOptions = {
      from: process.env.SMTP_MAIL,
      to: email,
      subject: subject,
      html: html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent:", info.messageId || info);
  } catch (err: any) {
    console.error("Error sending email:", err?.message || err);
    throw err;
  }
};

export default sendMail;
