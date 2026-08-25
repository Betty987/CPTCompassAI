const profileInput = document.querySelector("#profile");
const targetRoleInput = document.querySelector("#targetRole");
const jobDescriptionInput = document.querySelector("#jobDescription");
const projectsInput = document.querySelector("#projects");
const constraintsInput = document.querySelector("#constraints");
const runDemoButton = document.querySelector("#runDemo");
const runAiButton = document.querySelector("#runAi");

const sampleData = {
  profile: `MS Data Science student at Fordham University targeting summer internships in software engineering, machine learning, and data analytics.
Experience includes Python, SQL, JavaScript, React, FastAPI, pandas, scikit-learn, PyTorch fundamentals, LLM APIs, RAG, and agentic AI workflows.
Interested in building production-quality data products that turn messy information into useful decisions.`,
  jobDescription: `Summer internship for a data-driven engineering team. Responsibilities include building APIs and dashboards, analyzing product data, prototyping ML models, communicating insights to stakeholders, and collaborating with engineers. Python, SQL, cloud deployment, machine learning, and strong problem solving preferred. Open to students authorized for CPT or OPT.`,
  projects: `Agentic AI job search assistant, machine learning churn prediction model, full-stack analytics dashboard, RAG chatbot for document Q&A`,
  constraints: `F-1 student using CPT for summer internship; wants roles open to SWE, ML, data science, and analytics.`
};

profileInput.value = sampleData.profile;
jobDescriptionInput.value = sampleData.jobDescription;
projectsInput.value = sampleData.projects;
constraintsInput.value = sampleData.constraints;

function getInputs() {
  return {
    profile: profileInput.value.trim(),
    targetRole: targetRoleInput.value,
    jobDescription: jobDescriptionInput.value.trim(),
    projects: projectsInput.value.trim(),
    constraints: constraintsInput.value.trim()
  };
}

function buildSampleAnalysis() {
  return {
    overallScore: 82,
    roleFit: [
      { label: "ML", score: 84 },
      { label: "SWE", score: 78 },
      { label: "Data", score: 88 },
      { label: "AI", score: 80 },
      { label: "CPT", score: 82 }
    ],
    scoringBasis: [
      "This sample output shows what the live AI scoring returns after reading the profile, target role, job description, projects, and constraints.",
      "The live score is based on semantic fit: required responsibilities, evidence in the candidate profile, project relevance, missing gaps, and CPT/work-authorization wording.",
      "Use Run Gemini Scoring for the real analysis; the sample exists only so the interface can be previewed without an API key."
    ],
    agentFindings: [
      {
        agent: "Resume Strategist",
        status: "Strong positioning",
        finding: "Your best story is a data product that combines agentic AI with internship search decisions.",
        actions: [
          "Lead with MS Data Science, Python, SQL, LLM agents, and production app experience.",
          "Use one resume version for ML/Data roles and one for SWE/Data application roles.",
          "Make the agentic project the first project on the resume."
        ]
      },
      {
        agent: "Role Match Analyst",
        status: "Hybrid fit",
        finding: "This profile can credibly target SWE, ML, and analytics internships if the bullets emphasize shipped systems and measurable outputs.",
        actions: [
          "Mention APIs, dashboards, model evaluation, and deployment in the same project.",
          "Add metrics such as latency, accuracy, number of analyzed postings, or time saved.",
          "Mirror the strongest responsibilities and evidence requested by each job description before applying."
        ]
      },
      {
        agent: "CPT Risk Scout",
        status: "CPT signal found",
        finding: "The job text should be reviewed for phrases like CPT, OPT, international students, work authorization, and sponsorship limitations.",
        actions: [
          "Track whether each posting says CPT/OPT accepted or internship work authorization accepted.",
          "Avoid roles that explicitly require permanent unrestricted authorization.",
          "Confirm CPT eligibility with the university office before starting any internship."
        ]
      },
      {
        agent: "Interview Coach",
        status: "Story-ready",
        finding: "Your interview story should focus on designing agents, managing uncertain text inputs, and turning outputs into job-search actions.",
        actions: [
          "Prepare a 3-minute architecture walkthrough.",
          "Explain the difference between deterministic fallback logic and LLM-based reasoning.",
          "Be ready to discuss evaluation: output usefulness, JSON validity, and user action completion."
        ]
      }
    ],
    resumeBullets: [
      "Built CPT Compass AI, an agentic internship copilot that coordinates resume, role-match, CPT-screening, and interview-prep agents to convert job descriptions into application strategy.",
      "Implemented a deployable JavaScript application with a Vercel-compatible serverless API, secure environment-based Gemini integration, and optional OpenAI fallback.",
      "Designed structured JSON outputs for role-fit scoring, tailored resume bullets, project storytelling, technical prep, and application notes across SWE, ML, and data internship targets.",
      "Engineered an AI-scoring rubric that evaluates semantic role fit, project evidence, missing skill gaps, and CPT/work-authorization signals from internship postings."
    ],
    projectStory: {
      title: "CPT Compass AI",
      answer: "I built an agentic AI system to solve my own internship search problem: turning a job description and my background into a focused resume strategy, CPT screening notes, and interview prep. The app uses specialized agents instead of one generic prompt, so each part of the output has a clear responsibility.",
      technicalDepth: [
        "Frontend captures candidate profile, target role, job description, projects, and constraints.",
        "Serverless API keeps provider keys off the client and requests structured JSON from Gemini or the optional OpenAI fallback.",
        "Fallback agents provide deterministic scoring and demo-ready output when the API key is missing.",
        "The output schema makes the app testable because role-fit scores, bullet suggestions, and prep tasks are predictable fields."
      ]
    },
    prepPlan: [
      {
        topic: "SWE",
        tasks: ["Review REST API design and HTTP status codes.", "Solve two array/hash map problems.", "Explain how the serverless API protects the model key."]
      },
      {
        topic: "ML/Data",
        tasks: ["Review train/test split, precision, recall, F1, and overfitting.", "Prepare one SQL joins and aggregation example.", "Explain how scoring could be evaluated with labeled job-fit examples."]
      },
      {
        topic: "Agentic AI",
        tasks: ["Explain agent responsibilities and why decomposition improves output quality.", "Discuss fallback logic versus LLM reasoning.", "Describe how JSON schema validation could be added next."]
      }
    ],
    applicationNotes: [
      "Use this project as the top resume project for AI, ML, and data-product roles.",
      "For SWE roles, emphasize API design, frontend state management, deployment, and data modeling.",
      "For analytics roles, emphasize decision support, evidence extraction, scoring, and workflow automation.",
      "This tool provides screening support only; CPT eligibility should be confirmed with Fordham's international student office."
    ]
  };
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function normalizeScore(value) {
  const score = Number(value);
  if (!Number.isFinite(score)) return 0;
  return Math.max(0, Math.min(100, Math.round(score)));
}

function renderList(selector, items) {
  document.querySelector(selector).innerHTML = items.map(item => `<li>${escapeHtml(item)}</li>`).join("");
}

function renderAnalysis(data) {
  document.querySelector("#overallScore").textContent = normalizeScore(data.overallScore);

  document.querySelector("#roleFit").innerHTML = data.roleFit
    .map(item => {
      const score = normalizeScore(item.score);
      return `
      <article class="role-card">
        <strong>${escapeHtml(item.label)}: ${score}%</strong>
        <div class="bar"><span style="width:${score}%"></span></div>
      </article>
    `;
    })
    .join("");

  document.querySelector("#agentFindings").innerHTML = data.agentFindings
    .map(item => `
      <article class="agent-card">
        <h3>${escapeHtml(item.agent)}</h3>
        <span class="status">${escapeHtml(item.status)}</span>
        <p>${escapeHtml(item.finding)}</p>
        <ul>${item.actions.map(action => `<li>${escapeHtml(action)}</li>`).join("")}</ul>
      </article>
    `)
    .join("");

  renderList("#resumeBullets", data.resumeBullets);
  renderList("#scoringBasis", data.scoringBasis || ["Run Gemini Scoring to generate evidence-based scoring criteria for this role."]);

  document.querySelector("#projectStory").innerHTML = `
    <h3>${escapeHtml(data.projectStory.title)}</h3>
    <p>${escapeHtml(data.projectStory.answer)}</p>
    <ul>${data.projectStory.technicalDepth.map(item => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
  `;

  document.querySelector("#prepPlan").innerHTML = data.prepPlan
    .map(item => `
      <div class="prep-topic">
        <strong>${escapeHtml(item.topic)}</strong>
        <ul>${item.tasks.map(task => `<li>${escapeHtml(task)}</li>`).join("")}</ul>
      </div>
    `)
    .join("");

  renderList("#applicationNotes", data.applicationNotes);
}

async function runLiveAi() {
  const originalText = runAiButton.textContent;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45_000);
  runAiButton.disabled = true;
  runAiButton.textContent = "Running...";

  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(getInputs())
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || "AI scoring request failed.");
    renderAnalysis(payload);
  } catch (error) {
    const message = error.name === "AbortError"
      ? "AI scoring timed out after 45 seconds. Try GEMINI_MODEL=gemini-3.5-flash-lite in .env, restart the server, and run scoring again."
      : error.message === "Failed to fetch"
        ? "The browser could not reach the local API. Make sure the dev server is still running, refresh the page, and try again."
        : error.message;
    alert(message);
  } finally {
    clearTimeout(timeout);
    runAiButton.disabled = false;
    runAiButton.textContent = originalText;
  }
}

runDemoButton.addEventListener("click", () => renderAnalysis(buildSampleAnalysis()));
runAiButton.addEventListener("click", runLiveAi);

renderAnalysis(buildSampleAnalysis());
