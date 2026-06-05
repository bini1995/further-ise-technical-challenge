# Further ISE Technical Challenge - Task 1

This is a simple lead capture form for Task 1 of the Further ISE Technical Challenge.

## What it does

The form collects:

- First name
- Last name
- Email
- Phone number

On submit, the backend validates the data in code before sending anything to Further:

- Email must match a basic email format.
- Phone number is cleaned down to digits only and must be exactly 10 digits.

If validation passes, the app sends the lead to the Further Lead API using `multipart/form-data`.

If validation fails, the app writes the attempted lead and validation reason to `invalid-leads.log`.
I chose a local log file because this is a small take-home project and it keeps the failed records easy to inspect without adding extra services like a database or Google Sheet. In a production version, I would send these to a database table or monitoring tool so the team could track recurring bad inputs over time.

## Tech stack

- Node.js
- Express
- Vanilla HTML/CSS/JavaScript
- `multipart/form-data` submitted to the Further API

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a local `.env` file:

```bash
cp .env.example .env
```

3. Add the API key from Further to `.env`:

```bash
FURTHER_API_KEY=your_api_key_here
PORT=3000
```

4. Start the app:

```bash
npm start
```

5. Open the form in your browser:

```bash
http://localhost:3000
```

## How I handled the API request

The browser submits the form to my local Express backend. The backend validates the input and then sends the lead to Further using `FormData`, not JSON. I did not manually set the `Content-Type` header because `FormData` needs the runtime to add the correct multipart boundary.

## Notes / tradeoffs

I intentionally kept the UI simple because the main goal of this task is the integration flow, validation, and error handling.

I also kept the API key on the backend only. This avoids exposing the API key in frontend JavaScript.

One assumption I made is that the API key should be sent as a bearer token in the `Authorization` header. If Further expects a different auth format, I would adjust that header after confirming the exact credential format.
