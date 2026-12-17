const sent = [];

/**
 * Fake provider de test : mémorise les emails envoyés sans contacter de serveur.
 */
exports.sendMail = async (mailOptions) => {
    sent.push(mailOptions);
    return { accepted: [mailOptions.to] };
};

exports.sent = sent;

/**
 * Vide la liste des emails mémorisés.
 */
exports.reset = () => {
    sent.splice(0, sent.length);
};
