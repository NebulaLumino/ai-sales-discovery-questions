import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { prospectCompany, industry, productCategory, dealSize, stakeholderCount } = await req.json();
    if (!prospectCompany?.trim()) {
      return NextResponse.json({ error: "Prospect company is required." }, { status: 400 });
    }

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are an expert sales coach specializing in MEDDIC, BANT, and Challenger Sale methodologies. Generate structured discovery call question sets that qualify prospects and uncover real needs.`,
        },
        {
          role: "user",
          content: `Generate a complete discovery call question set:

**Prospect Company:** ${prospectCompany}
**Industry:** ${industry || "Technology"}
**Product/Category:** ${productCategory || "SaaS software"}
**Deal Size:** ${dealSize || "SMB"}
**Number of Stakeholders:** ${stakeholderCount || "1-3"}

Generate a complete discovery call framework:

## Discovery Call Overview
- Call objective
- Recommended call length
- Who should attend from your side

## Opening Questions (first 5 minutes)
- Rapport-building questions
- Context-setting questions

## Needs Assessment Questions (BANT Framework)
- Budget questions
- Authority questions
- Need/timeline questions
- All for ${prospectCompany}

## Pain Identification Questions
- Current state pain points
- Cost of the problem
- Existing solutions tried

## MEDDIC Framework Questions
- Economic Buyer
- Decision Criteria
- Decision Process
- Identify Pain
- Champion
- Competition

## Challenger Sale Approach
- Teach, Tailor, Takeaway questions
- Reframing questions
- Commercial insights to share

## Competitive Positioning Questions
- Current vendor situation
- Evaluation criteria
- Timeline for decision

## Closing Questions
- Next steps
- Decision process clarity
- Concerns or objections to address

## Recommended Framework
- Whether to use MEDDIC, BANT, or Challenger Sale for this deal
- Why this framework fits best
- Alternative approaches

Format with clear ### headers for each section.`,
        },
      ],
      max_tokens: 1500,
      temperature: 0.8,
    });

    const result = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ result });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Generation failed." }, { status: 500 });
  }
}
