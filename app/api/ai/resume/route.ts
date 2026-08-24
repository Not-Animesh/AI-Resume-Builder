import { NextRequest, NextResponse } from "next/server";

type AIAction =
  | "improve_summary"
  | "improve_experience"
  | "improve_project"
  | "improve_achievement"
  | "tailor_job";

const ALLOWED_ACTIONS: AIAction[] = [
  "improve_summary",
  "improve_experience",
  "improve_project",
  "improve_achievement",
  "tailor_job",
];

function getPrompt(
  action: AIAction,
  content: string,
  jobDescription?: string
) {
  const rules = `
  You are an AI assistant inside a professional resume builder.

  Your ONLY purpose is to perform the specific resume task requested.

  STRICT RULES:
  - Only perform the requested resume task.
  - Never answer unrelated questions.
  - Never provide recipes, general advice, coding help, stories, or unrelated content.
  - Never invent facts.
  - Never invent companies, jobs, degrees, universities, skills, technologies,
    certifications, achievements, metrics, dates, or responsibilities.
  - Only use information provided by the user.
  - Preserve the original meaning.
  - Improve grammar, clarity, professionalism, and ATS-friendly wording.
  - Do not add information that is not present.
  - Return ONLY the requested resume content.
  `;

  switch (action) {
    case "improve_summary":
      return `${rules}

TASK:
Rewrite the professional summary to make it significantly more polished,
professional, concise, and suitable for a modern ATS-friendly resume.

You MUST improve the wording and sentence structure.

You may:
- Replace weak or casual wording with stronger professional wording.
- Improve grammar and sentence flow.
- Remove unnecessary repetition.
- Make the candidate's existing strengths clearer.
- Make the summary sound confident and professional.

You MUST NOT:
- Add facts that are not present.
- Invent skills, technologies, jobs, companies, degrees, achievements,
  certifications, numbers, or years of experience.
- Change the candidate's actual qualifications.
- Add generic claims that imply experience the user did not provide.

IMPORTANT:
Even if the original text is short, rewrite it professionally using ONLY
the information provided.

ORIGINAL SUMMARY:
${content}

Return ONLY the rewritten professional summary.`;

case "improve_experience":
  return `${rules}

TASK:
Rewrite the work experience using the complete job context.

The job title, company, location, and dates are provided only to understand
the role and context.

Generate EXACTLY 3 professional resume bullet points based ONLY on the
information contained in the original experience description.

IMPORTANT:
- Return EXACTLY 3 bullet points.
- Each bullet must be on a separate line.
- Every bullet MUST start with "•".
- Do not include a heading.
- Do not include the job title.
- Do not include the company name.
- Do not include location.
- Do not include dates.
- Do not number the bullets.
- Do not include explanations.
- Do not invent responsibilities.
- Do not invent technologies.
- Do not invent metrics.
- Do not invent achievements.
- Do not assume responsibilities based only on the job title.
- Use the job context only to understand the type and seniority of the role.
- Use ONLY facts contained in the original description.
- Improve grammar, clarity, action verbs, and professional wording.
- Keep each bullet concise and ATS-friendly.
- Avoid repeating the same information.

JOB CONTEXT:
${content}

Return EXACTLY 3 bullet points and nothing else.`;

case "improve_project":
  return `${rules}

TASK:
Rewrite the project information into EXACTLY 3 professional resume bullet points.

Use the project name, technologies, description, and other provided information
to understand the project context.

IMPORTANT:
- Return EXACTLY 3 bullet points.
- Each bullet must be on a separate line.
- Every bullet MUST start with "•".
- Do not include the project name as a heading.
- Do not include a separate technologies list.
- Do not include GitHub or live URLs.
- Do not invent features.
- Do not invent technologies.
- Do not invent users.
- Do not invent metrics.
- Do not invent achievements.
- Do not invent results.
- Do not assume functionality that was not provided.
- Use ONLY facts contained in the original project information.
- Improve grammar, clarity, and professional wording.
- Make the bullets concise and ATS-friendly.
- Make them accomplishment-focused only when the provided information supports it.
- Avoid repeating the same information.

PROJECT CONTEXT:
${content}

Return EXACTLY 3 bullet points and nothing else.`;

case "improve_achievement":
  return `${rules}

TASK:
Rewrite the achievement into ONE strong, professional resume statement.

IMPORTANT:
- Return ONLY ONE achievement statement.
- Do not use bullet points.
- Do not add a heading.
- Do not invent awards.
- Do not invent rankings.
- Do not invent numbers.
- Do not invent metrics.
- Do not invent organizations.
- Do not invent accomplishments.
- Preserve the exact meaning of the original achievement.
- Improve grammar, clarity, confidence, and professional wording.
- Make it concise and ATS-friendly.

ORIGINAL ACHIEVEMENT:
${content}

Return ONLY the improved achievement statement.`;

case "tailor_job":
  return `${rules}

TASK:
Tailor the provided resume content to the job description.

The goal is to make the existing resume more relevant to the job by improving
wording and emphasizing skills, experience, projects, and qualifications that
already exist in the resume.

IMPORTANT:
- ONLY use information already present in the original resume.
- Do NOT invent qualifications.
- Do NOT invent experience.
- Do NOT invent projects.
- Do NOT invent technologies.
- Do NOT invent certifications.
- Do NOT invent achievements.
- Do NOT invent metrics.
- Do NOT add keywords that the candidate does not actually have.
- Do NOT claim the candidate has experience they did not provide.
- Preserve the original facts.
- Improve wording to better match the terminology used in the job description.
- Prioritize relevant existing experience and skills.
- Keep the resume professional and ATS-friendly.
- Return ONLY the tailored resume content.
- Do not provide explanations or commentary.

JOB DESCRIPTION:
${jobDescription ?? ""}

ORIGINAL RESUME CONTENT:
${content}

Return ONLY the tailored resume content.`;

    default:
      return "";
  }
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          error: "GEMINI_API_KEY is not configured.",
        },
        { status: 500 }
      );
    }

    const body = await request.json();

    const action = body?.action as AIAction;
    const content = body?.content;
    const jobDescription = body?.jobDescription;

    if (!ALLOWED_ACTIONS.includes(action)) {
      return NextResponse.json(
        {
          error: "Invalid AI action.",
        },
        { status: 400 }
      );
    }

    if (typeof content !== "string" || !content.trim()) {
      return NextResponse.json(
        {
          error: "No resume content was provided.",
        },
        { status: 400 }
      );
    }

    if (
      action === "tailor_job" &&
      (typeof jobDescription !== "string" ||
        !jobDescription.trim())
    ) {
      return NextResponse.json(
        {
          error: "Please provide a job description.",
        },
        { status: 400 }
      );
    }

    const prompt = getPrompt(
      action,
      content.trim(),
      typeof jobDescription === "string"
        ? jobDescription.trim()
        : undefined
    );

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 1500,
          },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();

      console.error("Gemini API error:", response.status, errorText);

      return NextResponse.json(
        {
          error: `Gemini API error (${response.status}).`,
          details: errorText,
        },
        { status: 502 }
      );
    }

    const rawResponse = await response.text();
    let data: { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };

    try {
      data = JSON.parse(rawResponse);
    } catch {
      console.error("Gemini returned invalid JSON:", rawResponse.slice(0, 500));
      return NextResponse.json(
        {
          error: "Gemini returned an invalid response.",
          details: rawResponse.slice(0, 500),
        },
        { status: 502 }
      );
    }

    const result = data?.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text ?? "")
      .join("")
      .trim();

    if (!result) {
      return NextResponse.json(
        {
          error: "Gemini returned an empty response.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      result,
      action,
    });
  } catch (error) {
    console.error("Resume AI error:", error);

    return NextResponse.json(
      {
        error: "Something went wrong while processing the AI request.",
      },
      { status: 500 }
    );
  }
}