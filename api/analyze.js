const SYSTEM_PROMPT = `
You are CPT Compass AI, a multi-agent internship readiness system for an MS Data Science student on F-1 CPT.
Act as four coordinated agents that reason over the candidate profile, target role, job description, project inventory, and constraints:
1. Resume Strategist: align the candidate with SWE, ML, and data internships.
2. Role Match Analyst: score fit against the target job description.
3. CPT Risk Scout: identify application wording that may indicate international student or CPT compatibility, without giving legal advice.
4. Interview Coach: create a project story and technical prep plan.

Scoring rubric:
- Overall score: weighted readiness for this exact role, considering role requirements, candidate evidence, project relevance, gaps, and application constraints.
- ML score: modeling, Python/data stack, evaluation, ML project depth, and match to ML responsibilities.
- SWE score: API/frontend/backend/database/deployment evidence, engineering complexity, and match to software responsibilities.
- Data score: SQL, analytics, metrics, dashboards, stakeholder insight, and match to data responsibilities.
- AI score: LLM, RAG, agents, tool use, prompt/schema design, evaluation, and match to AI responsibilities.
- CPT score: only reflects job-posting wording and candidate constraints. It is not legal advice.

For every score, reason semantically from the text. Do not count keywords mechanically. Penalize vague claims, missing evidence, and projects that are not connected to the target role.

Return only valid JSON with this exact shape:
{
  "overallScore": number,
  "roleFit": [{"label": string, "score": number}],
  "scoringBasis": string[],
  "agentFindings": [{"agent": string, "status": string, "finding": string, "actions": string[]}],
  "resumeBullets": string[],
  "projectStory": {"title": string, "answer": string, "technicalDepth": string[]},
  "prepPlan": [{"topic": string, "tasks": string[]}],
  "applicationNotes": string[]
}
`;

function collectRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => {
      body += chunk;
      if (body.length > 1_000_000) {
        req.destroy();
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

function writeJson(res, status, payload) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(JSON.stringify(payload));
}

function extractOutputText(responseJson) {
  if (responseJson.output_text) return responseJson.output_text;

  const message = responseJson.output?.find(item => item.type === "message");
  const text = message?.content?.find(item => item.type === "output_text")?.text;
  return text || "";
}

function buildUserPayload(body) {
  return JSON.stringify({
    candidateProfile: body.profile,
    targetRole: body.targetRole,
    jobDescription: body.jobDescription,
    projectInventory: body.projects,
    constraints: body.constraints
  });
}

function parseJsonOutput(text) {
  const trimmed = text.trim();
  if (trimmed.startsWith("{")) {
    return JSON.parse(trimmed);
  }

  const match = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i) || trimmed.match(/({[\s\S]*})/);
  if (!match) {
    throw new Error("AI provider returned text instead of JSON.");
  }
  return JSON.parse(match[1].trim());
}

function createTimeoutSignal(ms) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), ms);
  return {
    signal: controller.signal,
    clear: () => clearTimeout(timeout)
  };
}

async function analyzeWithGemini(body) {
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const timeout = createTimeoutSignal(35_000);

  let response;
  try {
    response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      signal: timeout.signal,
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `${SYSTEM_PROMPT}\n\nAnalyze this application context:\n${buildUserPayload(body)}`
              }
            ]
          }
        ],
        generationConfig: {
          response_mime_type: "application/json"
        }
      })
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error(`Gemini request timed out after 35 seconds. Try GEMINI_MODEL=gemini-3.5-flash-lite for a faster free-tier-friendly model.`);
    }
    throw error;
  } finally {
    timeout.clear();
  }

  const responseJson = await response.json();
  if (!response.ok) {
    throw new Error(responseJson.error?.message || "Gemini request failed.");
  }

  const outputText = responseJson.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!outputText) {
    throw new Error("Gemini returned no analysis text.");
  }

  return parseJsonOutput(outputText);
}

async function analyzeWithOpenAi(body) {
  const input = [
    { role: "system", content: SYSTEM_PROMPT },
    {
      role: "user",
      content: buildUserPayload(body)
    }
  ];

  const timeout = createTimeoutSignal(35_000);
  let openAiResponse;

  try {
    openAiResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      signal: timeout.signal,
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-5",
        input,
        text: {
          format: { type: "json_object" }
        }
      })
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("OpenAI request timed out after 35 seconds.");
    }
    throw error;
  } finally {
    timeout.clear();
  }

  const responseJson = await openAiResponse.json();
  if (!openAiResponse.ok) {
    throw new Error(responseJson.error?.message || "OpenAI request failed.");
  }

  const outputText = extractOutputText(responseJson);
  return parseJsonOutput(outputText);
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return writeJson(res, 405, { error: "Use POST." });
  }

  if (!process.env.GEMINI_API_KEY && !process.env.OPENAI_API_KEY) {
    return writeJson(res, 501, {
      error: "No AI provider key is configured. Create a Gemini API key in Google AI Studio, set GEMINI_API_KEY, then restart the server. OPENAI_API_KEY is optional fallback."
    });
  }

  try {
    const body = JSON.parse(await collectRequestBody(req));
    const analysis = process.env.GEMINI_API_KEY
      ? await analyzeWithGemini(body)
      : await analyzeWithOpenAi(body);

    return writeJson(res, 200, analysis);
  } catch (error) {
    return writeJson(res, 500, { error: error.message || "Analysis failed." });
  }
}
