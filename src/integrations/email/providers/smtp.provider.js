const nodemailer = require('nodemailer');
const { email: emailConfig } = require('../../../config');

let transporter = null;

/**
 * Crée (une seule fois) le transport SMTP à partir de la configuration.
 */
const getTransporter = () => {
    if (!transporter) {
        transporter = nodemailer.createTransport({
            host: emailConfig.smtp.host,
            port: emailConfig.smtp.port,
            secure: emailConfig.smtp.secure,
            auth: {
                user: emailConfig.smtp.user,
                pass: emailConfig.smtp.pass,
            },
        });
    }

    return transporter;
};

/**
 * Envoie un email via un serveur SMTP.
 */
exports.sendMail = ({ from, ...mailOptions }) =>
    getTransporter().sendMail({
        from: `"${from.name}" <${from.email}>`,
        ...mailOptions,
    });
