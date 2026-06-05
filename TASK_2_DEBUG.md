# Task 2: Debug

The Zap is showing a green checkmark, but I would not trust that as proof the lead was accepted by Further. In this case, the code can finish successfully from Zapier’s point of view while still sending the wrong request to the API.

## Bugs I found

1. Wrong endpoint

The code is posting to:

js https://api.talkfurther.com/leads 

The challenge says the correct endpoint is:

js https://api.talkfurther.com/api/chat/leads/ingestion/zapier-webhook 

So even if the payload were correct, it is not being sent to the right route.

2. Wrong body format

The API expects multipart/form-data, but the code is trying to send JSON.

js 'Content-Type': 'application/json' 

That does not match the API requirements.

3. The body is not stringified

Even if this API accepted JSON, the body is currently a plain JavaScript object:

js body: payload 

For JSON, it would need to be:

js body: JSON.stringify(payload) 

But for this API, the better fix is to use FormData.

4. Auth header may be wrong

The code uses:

js Authorization: 'Api-Key ' + inputData.apiKey 

Based on the challenge instructions and how I handled Task 1, I would verify the expected auth format. If the API expects a bearer token, this should be:

js Authorization: `Bearer ${inputData.apiKey}` 

A wrong auth format would cause the request to be rejected even if the payload is correct.

5. No check for failed HTTP responses

The code immediately parses the response and returns:

js return { success: result.success }; 

But it never checks response.ok or the HTTP status code. That means Zapier can show the step as successful because the script itself did not throw an error, even if Further returned a 400 or 401.

6. The success value may not exist

The successful response example from Further returns:

json {   "further_lead_id": 1234567,   "external_lead_id": null,   "community_code": "Your Community" } 

It does not show a success field. So this line may return undefined even after a successful lead submission:

js return { success: result.success }; 

A better success check would be based on response.ok and whether further_lead_id is returned.

## Corrected code

js const formData = new FormData();  formData.append('community_id', inputData.communityId); formData.append('first_name', inputData.first); formData.append('last_name', inputData.last); formData.append('email', inputData.emailAddress); formData.append('phone', inputData.phoneNumber);  const response = await fetch('https://api.talkfurther.com/api/chat/leads/ingestion/zapier-webhook', {   method: 'POST',   headers: {     Authorization: `Bearer ${inputData.apiKey}`   },   body: formData });  const responseText = await response.text();  let result; try {   result = JSON.parse(responseText); } catch (error) {   result = { raw_response: responseText }; }  if (!response.ok) {   throw new Error(`Further API request failed with status ${response.status}: ${JSON.stringify(result)}`); }  return {   success: true,   further_lead_id: result.further_lead_id || null,   external_lead_id: result.external_lead_id || null,   community_code: result.community_code || null }; 

## One final additional edge case I would handle

One edge case I would add is missing or badly formatted input before the API request is made. For example, if phoneNumber comes through as (555) 123-4567, I would strip it down to digits before sending it. If it does not end up as exactly 10 digits, I would stop the Zap and return a clear error instead of sending a bad lead to Further.

That would make the Zap easier to debug because failures would happen closer to the actual problem, instead of only showing up later as missing leads.