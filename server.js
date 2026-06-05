require('dotenv').config();

const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const app = express();
const upload = multer();
const PORT = process.env.PORT || 3000;

const FURTHER_API_URL = 'https://api.talkfurther.com/api/chat/leads/ingestion/zapier-webhook';
const COMMUNITY_ID = '142430';

app.use(express.static(path.join(__dirname, 'public')));

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function cleanPhone(phone) {
  return String(phone || '').replace(/\D/g, '');
}

function logInvalidLead(lead, reasons) {
  const logEntry = {
    timestamp: new Date().toISOString(),
    lead,
    reasons
  };

  fs.appendFileSync(
    path.join(__dirname, 'invalid-leads.log'),
    JSON.stringify(logEntry) + '\n'
  );
}

app.post('/submit-lead', upload.none(), async (req, res) => {
  const firstName = String(req.body.first_name || '').trim();
  const lastName = String(req.body.last_name || '').trim();
  const email = String(req.body.email || '').trim();
  const rawPhone = String(req.body.phone || '').trim();
  const phone = cleanPhone(rawPhone);

  const validationErrors = [];

  if (!firstName) validationErrors.push('First name is required.');
  if (!lastName) validationErrors.push('Last name is required.');
  if (!isValidEmail(email)) validationErrors.push('Email must be in a valid format.');
  if (phone.length !== 10) validationErrors.push('Phone number must contain exactly 10 digits.');

  if (validationErrors.length > 0) {
    logInvalidLead(
      { first_name: firstName, last_name: lastName, email, phone: rawPhone },
      validationErrors
    );

    return res.status(400).json({
      success: false,
      message: validationErrors.join(' ')
    });
  }

  if (!process.env.FURTHER_API_KEY) {
    return res.status(500).json({
      success: false,
      message: 'Server is missing the Further API key. Please check the .env file.'
    });
  }

  try {
    const formData = new FormData();
    formData.append('community_id', COMMUNITY_ID);
    formData.append('first_name', firstName);
    formData.append('last_name', lastName);
    formData.append('email', email);
    formData.append('phone', phone);

    const furtherResponse = await fetch(FURTHER_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.FURTHER_API_KEY}`
      },
      body: formData
    });

    const responseText = await furtherResponse.text();
    let data;

    try {
      data = JSON.parse(responseText);
    } catch {
      data = { raw_response: responseText };
    }

    if (!furtherResponse.ok) {
      return res.status(furtherResponse.status).json({
        success: false,
        message: 'The lead passed validation, but Further returned an error.',
        details: data
      });
    }

    return res.json({
      success: true,
      message: `Lead submitted successfully. Further Lead ID: ${data.further_lead_id || 'not returned'}`,
      data
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Something went wrong while sending the lead to Further.',
      details: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Lead form running at http://localhost:${PORT}`);
});
