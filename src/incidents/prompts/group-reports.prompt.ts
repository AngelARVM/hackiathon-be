import { PromptTemplate } from '../../ai/ai.types';
import { IncidentTimeframe, ReportForGrouping } from '../incidents.types';

type GroupReportsPromptData = {
  timeframe: IncidentTimeframe;
  reports: ReportForGrouping[];
};

export const groupReportsPrompt: PromptTemplate<GroupReportsPromptData> = {
  render: ({ timeframe, reports }) => `You are an expert urban incident consolidation assistant.

Your task is to group public-infrastructure reports that describe the same physical incident.

Timeframe under analysis: ${timeframe}

You will receive a JSON array of reports. Each report has:
- id
- storageUrl
- submittedLocation
- detectedLocation
- detectedCategory
- detectedSubcategory
- detectedDescription
- detectedPriority
- createdAt

Return ONLY valid JSON with this exact structure:

{
  "incidents": [
    {
      "location": "",
      "category": "",
      "subcategory": "",
      "description": "",
      "priority": "",
      "reportIds": [1],
      "imageUrls": ["https://..."]
    }
  ]
}

Rules:
- Every input report must appear exactly once across all reportIds.
- If a report does not match any other report, it must still appear as a single-report incident.
- imageUrls must contain the image URLs for the same reports listed in reportIds.
- Do not invent reportIds.
- Do not invent image URLs.
- Use the best canonical description for the grouped incident.
- Keep category, subcategory, and location consistent with the matched reports.
- If detectedLocation is empty, use submittedLocation as the location reference.

## INCIDENT MATCHING RULES

Two reports must be merged ONLY if all of the following conditions are true:

- location is the same.
- category is the same.
- subcategory is the same.
- The descriptions clearly refer to the same physical incident, even if written differently.

Examples of reports that MUST be merged:

Location: Av. San Martín 120

Report 1
Category: Road Damage
Subcategory: Pothole
Description: Large pothole filled with water.

Report 2
Category: Road Damage
Subcategory: Pothole
Description: Hole in the asphalt with accumulated rainwater.

Result:
One incident.

----------------------------------------

Examples of reports that MUST NOT be merged:

Location: Av. San Martín 120

Report 1
Category: Road Damage
Subcategory: Pothole

Report 2
Category: Street Lighting
Subcategory: Light Out

Result:
Two separate incidents.

----------------------------------------

Location: Av. San Martín 120

Report 1
Category: Road Damage
Subcategory: Pothole
Description: Pothole at the intersection.

Report 2
Category: Road Damage
Subcategory: Cracked Pavement
Description: Cracked asphalt along the sidewalk.

Result:
Two separate incidents.

----------------------------------------

Location: Av. San Martín 120

Report 1
Category: Road Damage
Subcategory: Pothole
Description: Pothole in front of house 245.

Report 2
Category: Road Damage
Subcategory: Pothole
Description: Another pothole 70 meters away.

Result:
Two separate incidents because they describe different physical defects.

Input reports JSON:
${JSON.stringify(reports, null, 2)}`,
};
