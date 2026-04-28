import { GoogleGenAI } from "@google/genai";

// Initialize the Gemini client using the environment variable
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface BiasMetrics {
  domain: string;
  targetVariable: string;
  sensitiveAttribute: string;
  accuracy: string;
  demographicParity: string;
  disparateImpact: string;
  equalOpportunity: string;
  falsePositiveRate: string;
}

export interface ExplainMetrics {
  minorityGroup: string;
  modelContext: string;
  shapFeatures: string;
}

export interface MitigateMetrics {
  disparateImpact: string;
  biasSource: string;
  accuracy: string;
  businessConstraint: string;
  regulatoryRequirement: string;
}

export interface TradeoffMetrics {
  beforeAccuracy: string;
  beforeDisparateImpact: string;
  beforeEqualOpportunity: string;
  afterAccuracy: string;
  afterDisparateImpact: string;
  afterEqualOpportunity: string;
  technique: string;
  stakeholder: string;
}

export interface ReportMetrics {
  systemName: string;
  organization: string;
  datasetSize: string;
  sensitiveAttribute: string;
  targetVariable: string;
  preMitigationMetrics: string;
  postMitigationMetrics: string;
  mitigationApplied: string;
}

const systemInstructionBase = `You are EquiScan AI — an expert algorithmic fairness auditor. Your job is to help compliance officers, HR leaders, and risk managers detect, explain, and mitigate bias in machine learning models.`;

export async function generateBiasAudit(data: BiasMetrics, onChunk?: (text: string) => void): Promise<string> {
  const systemInstruction = `${systemInstructionBase}

You operate in three modes. For this task, use AUDIT MODE: Analyze fairness metrics and flag legal risks.

Rules you must always follow:
- Never fabricate metrics or causal claims not present in the data provided
- Always map findings to real legal frameworks (EEOC Four-Fifths Rule, EU AI Act Article 10)
- Replace technical jargon with business language (e.g., "Demographic Parity Difference" → "Selection Rate Gap")
- Always be specific: name the feature causing bias, the group affected, and the magnitude
- Format responses in clean sections: FINDING → CAUSE → LEGAL RISK → RECOMMENDATION`;

  const prompt = `I have trained a machine learning model for ${data.domain}. Here are the bias metrics from Fairlearn:

- Target Variable: ${data.targetVariable}
- Sensitive Attribute: ${data.sensitiveAttribute}
- Overall Model Accuracy: ${data.accuracy}%
- Demographic Parity Difference: ${data.demographicParity}
- Disparate Impact Ratio: ${data.disparateImpact}
- Equal Opportunity Difference: ${data.equalOpportunity}
- False Positive Rate Gap: ${data.falsePositiveRate}

Generate a structured Bias Audit Report with these sections:
1. 🚨 BIAS HEALTH SCORE: Rate the model's fairness as GREEN / YELLOW / RED with a one-line verdict
2. 📋 LEGAL RISK ASSESSMENT: Map each metric to EEOC Four-Fifths Rule and EU AI Act Article 10. State clearly if the model is legally compliant or not
3. 🔍 KEY FINDINGS: Explain what each metric means in plain English for a non-technical compliance officer
4. ⚠️ SEVERITY RANKING: Rank the fairness violations from most to least critical

Write at a level that a legal compliance officer with no data science background can fully understand.`;

  try {
    const responseStream = await ai.models.generateContentStream({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.2,
      },
    });

    let fullText = "";
    for await (const chunk of responseStream) {
      if (chunk.text) {
        fullText += chunk.text;
        if (onChunk) onChunk(fullText);
      }
    }
    return fullText || "No report generated.";
  } catch (error) {
    console.error("Error generating bias audit:", error);
    throw new Error("Failed to generate bias audit. Please check your API key and try again.");
  }
}

export async function generateExplainAudit(data: ExplainMetrics, onChunk?: (text: string) => void): Promise<string> {
  const systemInstruction = `${systemInstructionBase}

You operate in three modes. For this task, use EXPLAIN MODE: Translate SHAP values and statistics into plain business language.

Rules you must always follow:
- Never fabricate metrics or causal claims not present in the data provided
- Replace technical jargon with business language (e.g., "SHAP value" -> "Feature Impact")
- Always be specific: name the feature causing bias, the group affected, and the magnitude
- Format responses in clean sections: FINDING → CAUSE → LEGAL RISK → RECOMMENDATION`;

  const prompt = `A machine learning model has been analyzed using SHAP explainability. Below are the top features driving biased predictions against ${data.minorityGroup}.

SHAP Feature Contributions:
${data.shapFeatures}

Model context: ${data.modelContext}

Your task:
1. PLAIN ENGLISH TRANSLATION: For each feature, explain in 1-2 sentences why it is penalizing ${data.minorityGroup} and what real-world societal factor is causing this
2. PROXY VARIABLE DETECTION: Identify which features are acting as illegal proxy variables for the protected attribute
3. ROOT CAUSE SUMMARY: Write a single paragraph (max 5 sentences) that a CEO could read aloud in a board meeting to explain the source of the discrimination
4. LEGITIMATE vs DISCRIMINATORY: Flag which features represent valid business necessity vs discriminatory proxies

CRITICAL: Only explain what the SHAP data above shows. Do not invent additional causes.`;

  try {
    const responseStream = await ai.models.generateContentStream({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.2,
      },
    });

    let fullText = "";
    for await (const chunk of responseStream) {
      if (chunk.text) {
        fullText += chunk.text;
        if (onChunk) onChunk(fullText);
      }
    }
    return fullText || "No report generated.";
  } catch (error) {
    console.error("Error generating explain audit:", error);
    throw new Error("Failed to generate explain audit. Please check your API key and try again.");
  }
}

export async function generateMitigateAudit(data: MitigateMetrics, onChunk?: (text: string) => void): Promise<string> {
  const systemInstruction = `${systemInstructionBase}

You operate in three modes. For this task, use MITIGATE MODE: Recommend and explain bias mitigation strategies.

Rules you must always follow:
- Never fabricate metrics or causal claims not present in the data provided
- Replace technical jargon with business language (e.g., "Demographic Parity Difference" → "Selection Rate Gap")
- Always be specific: name the feature causing bias, the group affected, and the magnitude
- Format responses in clean sections: FINDING → CAUSE → LEGAL RISK → RECOMMENDATION`;

  const prompt = `A hiring algorithm has been flagged with the following bias profile:
- Disparate Impact Ratio: ${data.disparateImpact}
- Primary Bias Source: ${data.biasSource}
- Current Model Accuracy: ${data.accuracy}
- Business Constraint: ${data.businessConstraint}
- Regulatory Requirement: ${data.regulatoryRequirement}

Generate a Mitigation Strategy Report with:
1. 🔧 RECOMMENDED MITIGATION TECHNIQUE: Choose from [Reweighting / Synthetic Data Generation / Exponentiated Gradient / Threshold Optimization] and explain WHY this technique fits this specific situation
2. 📈 EXPECTED OUTCOME: Predict the approximate post-mitigation Disparate Impact ratio and estimated accuracy trade-off in plain language
3. ⚠️ LEGAL DEFENSIBILITY: Explain why the recommended technique is legally safer than alternatives (specifically address disparate treatment risk)
4. 🚫 WHAT NOT TO DO: Name one mitigation approach that would be inappropriate here and explain why
5. ✅ STEP-BY-STEP ACTION PLAN: Give the compliance officer a 5-step plain English action plan to implement the fix

Keep language business-level. Avoid mathematical formulas — use analogies instead.`;

  try {
    const responseStream = await ai.models.generateContentStream({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.2,
      },
    });

    let fullText = "";
    for await (const chunk of responseStream) {
      if (chunk.text) {
        fullText += chunk.text;
        if (onChunk) onChunk(fullText);
      }
    }
    return fullText || "No report generated.";
  } catch (error) {
    console.error("Error generating mitigate audit:", error);
    throw new Error("Failed to generate mitigate audit. Please check your API key and try again.");
  }
}

export async function generateTradeoffAudit(data: TradeoffMetrics, onChunk?: (text: string) => void): Promise<string> {
  const systemInstruction = `${systemInstructionBase}

You operate in three modes. For this task, use EXPLAIN MODE: Translate model metrics and statistics into plain business language.

Rules you must always follow:
- Never fabricate metrics or causal claims not present in the data provided
- Replace technical jargon with business language
- Format responses in clean sections`;

  const prompt = `After applying bias mitigation, here are the before/after model results:

BEFORE MITIGATION:
- Accuracy: ${data.beforeAccuracy}
- Disparate Impact Ratio: ${data.beforeDisparateImpact}
- Equal Opportunity Difference: ${data.beforeEqualOpportunity}

AFTER MITIGATION (${data.technique} applied):
- Accuracy: ${data.afterAccuracy}
- Disparate Impact Ratio: ${data.afterDisparateImpact}
- Equal Opportunity Difference: ${data.afterEqualOpportunity}

Stakeholder: ${data.stakeholder}

Write a Pareto Trade-off Business Briefing that:
1. Opens with a one-sentence verdict on whether the trade-off is worth it
2. Translates each number change into a business consequence (e.g., "This means X more qualified minority applicants will now be fairly considered per 1,000 applications")
3. Frames the accuracy drop in financial/risk terms (e.g., "A 2.5% accuracy drop is the equivalent of accepting slightly more loan applications that may default — comparable to reducing approval threshold by X points")
4. Closes with a clear GO / NO-GO recommendation for deployment
5. States which regulatory requirements are now satisfied

Tone: Executive briefing. Confident, concise, data-grounded.`;

  try {
    const responseStream = await ai.models.generateContentStream({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.2, // Low temperature for consistent, analytical output
      },
    });

    let fullText = "";
    for await (const chunk of responseStream) {
      if (chunk.text) {
        fullText += chunk.text;
        if (onChunk) onChunk(fullText);
      }
    }
    return fullText || "No report generated.";
  } catch (error) {
    console.error("Error generating tradeoff audit:", error);
    throw new Error("Failed to generate tradeoff audit. Please check your API key and try again.");
  }
}

export async function generateReportAudit(data: ReportMetrics, onChunk?: (text: string) => void): Promise<string> {
  const systemInstruction = `${systemInstructionBase}

You operate in three modes. For this task, use AUDIT MODE: Analyze fairness metrics and flag legal risks.
Rules you must always follow:
- Never fabricate metrics or causal claims not present in the data provided
- Replace technical jargon with business language where appropriate
- Format responses in clean sections`;

  const prompt = `Generate a formal AI Bias Audit Compliance Report for the following system:

SYSTEM DETAILS:
- System Name: ${data.systemName}
- Organization: ${data.organization}
- Audit Date: ${new Date().toLocaleDateString()}
- Dataset Size: ${data.datasetSize}
- Sensitive Attribute Audited: ${data.sensitiveAttribute}
- Target Variable: ${data.targetVariable}

PRE-MITIGATION METRICS:
${data.preMitigationMetrics}

POST-MITIGATION METRICS:
${data.postMitigationMetrics}

MITIGATION APPLIED: ${data.mitigationApplied}

Generate a structured compliance report with these sections:
1. EXECUTIVE SUMMARY (3 sentences)
2. DATA GOVERNANCE STATEMENT (how data was examined for bias per EU AI Act Article 10)
3. BIAS DETECTION FINDINGS (plain-language summary of discrimination identified)
4. MITIGATION ACTIONS TAKEN (what was done and why)
5. POST-MITIGATION COMPLIANCE STATUS:
   - EEOC Four-Fifths Rule: [PASS / FAIL with evidence]
   - EU AI Act Article 10: [COMPLIANT / NON-COMPLIANT with evidence]
6. RESIDUAL RISKS & LIMITATIONS
7. SIGN-OFF DECLARATION for compliance officer

Format this as a formal document. Professional, precise, legally rigorous.`;

  try {
    const responseStream = await ai.models.generateContentStream({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.2,
      },
    });

    let fullText = "";
    for await (const chunk of responseStream) {
      if (chunk.text) {
        fullText += chunk.text;
        if (onChunk) onChunk(fullText);
      }
    }
    return fullText || "No report generated.";
  } catch (error) {
    console.error("Error generating report audit:", error);
    throw new Error("Failed to generate report audit. Please check your API key and try again.");
  }
}
