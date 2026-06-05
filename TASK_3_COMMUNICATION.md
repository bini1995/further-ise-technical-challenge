# Task 3: Communicate

## Customer response

Hi there,

Thanks for flagging this. I understand why this is urgent, especially since the leads are visible in the Further Dashboard but are not making it into your CRM. That tells me the lead capture side is likely still working, and the issue may be happening somewhere in the handoff between Further and the CRM.

I’m going to take a closer look at the integration path and start by checking whether recent leads are being sent to the CRM successfully, whether the CRM is accepting or rejecting them, and whether anything is failing silently in the sync or Zapier step.

To help narrow this down, could you please send over one or two example leads that are showing in Further but missing from the CRM? The most helpful details would be the lead name, email, and roughly when the lead came in.

Also, are all leads missing from the CRM this week, or only certain ones? For example, only leads from a specific community, source, form, or care type.

Once I have those examples, I can compare what Further captured against what was sent downstream and identify whether this is a delivery issue, a CRM rejection, or a mapping/filtering issue.

Thanks,  
Bini

---

## Clarifying questions and why I would ask them

1. Can you send one or two example leads that appear in Further but are missing from the CRM?

I would ask this because it gives me concrete records to trace instead of troubleshooting in the abstract. With a specific lead, I can check timestamps, payloads, CRM response behavior, and whether the lead was sent downstream.

2. Are all leads missing this week, or only some leads?

I would ask this because it helps separate a full integration outage from a partial issue. If every lead is missing, I would look first at authentication, endpoint, CRM availability, or a broken Zap. If only some are missing, I would look more closely at field mapping, validation, filters, duplicate rules, or specific lead sources.

3. Do you know when the first missing lead was reported?

I would ask this because it helps define the investigation window. Even if they did not change anything, something external may have changed, such as a token expiring, CRM-side validation changing, Zapier behavior changing, or a field value starting to come through differently.

---

## Most likely causes and what I would check first

1. The Further-to-CRM handoff is failing after lead capture

Since the leads are showing in Further, the initial lead ingestion is probably working. I would first check the outbound sync or Zapier step that sends leads from Further into the CRM, including recent run history, HTTP status codes, and error responses.

2. The CRM is rejecting the leads

The CRM may be receiving the request but rejecting it because of missing required fields, invalid field values, duplicate detection, or a changed validation rule. I would compare a successful older lead against a failed recent lead to see if the payload shape or field values changed.

3. A mapping, filter, or routing rule is preventing certain leads from syncing

If only some leads are missing, I would check whether a Zapier filter, CRM routing rule, community mapping, source mapping, or required field changed. Sometimes the integration itself is still “running,” but a rule prevents certain records from continuing downstream.

The first thing I would check is a specific missing lead end-to-end: confirm it exists in Further, find the outbound attempt to the CRM, inspect the response, and compare it to a known good lead from when the integration was working.