const { Contact } = require('../models/ContactSubscription');
const apiResponse = require('../utils/apiResponse');
const { sendEmail } = require('../services/emailService');

const submit = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    const contact = await Contact.create({ name, email, subject, message });
    await sendEmail({ to: email, templateName: 'contactConfirm', templateData: [name] });
    return apiResponse.success(res, contact, 'Message received! We\'ll be in touch within 24 hours.', 201);
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

module.exports = { submit };
