/**
 * Email Notification Service
 */

const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
const { config } = require('../config/config');

let transporter = null;

function initTransporter() {
  if (!config.email.enabled) {
    return null;
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.email.host,
      port: config.email.port,
      secure: config.email.secure,
      auth: {
        user: config.email.user,
        pass: config.email.pass,
      },
    });
  }
  return transporter;
}

function renderTemplate(templateName, variables = {}) {
  const htmlPath = path.join(__dirname, '..', 'templates', 'email', `${templateName}.html`);
  const textPath = path.join(__dirname, '..', 'templates', 'email', `${templateName}.txt`);

  const html = fs.existsSync(htmlPath) ? fs.readFileSync(htmlPath, 'utf8') : '';
  const text = fs.existsSync(textPath) ? fs.readFileSync(textPath, 'utf8') : '';

  const replaceVars = (content) => {
    return Object.entries(variables).reduce((acc, [key, value]) => {
      return acc.replace(new RegExp(`{{\\s*${key}\\s*}}`, 'g'), String(value));
    }, content);
  };

  return {
    html: replaceVars(html),
    text: replaceVars(text || html.replace(/<[^>]+>/g, '')),
  };
}

async function sendEmail({ to, subject, template, variables = {} }) {
  const tx = initTransporter();
  if (!tx) {
    return { skipped: true, reason: 'Email not configured' };
  }

  const { html, text } = renderTemplate(template, variables);

  const info = await tx.sendMail({
    from: config.email.from,
    to,
    subject,
    html,
    text,
    replyTo: config.email.replyTo || undefined,
  });

  return { success: true, messageId: info.messageId };
}

module.exports = {
  sendEmail,
};
