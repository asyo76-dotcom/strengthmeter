import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const ANALYSIS_PROMPT = `אתה מומחה לניתוח תוצאות CliftonStrengths (StrengthsFinder) של Gallup.
נתח את מסמך ה-PDF הזה וחלץ את 5 החוזקות המובילות של המשתמש.

עבור כל חוזקה, ספק:
1. דירוג (1-5, כאשר 1 הוא החזק ביותר)
2. שם החוזקה באנגלית (nameEn)
3. שם החוזקה בעברית (nameHe)
4. התחום באנגלית (domain): Executing, Influencing, Relationship Building, או Strategic Thinking
5. התחום בעברית (domainHe): ביצוע, השפעה, בניית קשרים, או חשיבה אסטרטגית
6. הסבר מפורט על החוזקה בעברית (description) - 2-3 משפטים
7. 3 רעיונות מעשיים לפיתוח החוזקה בהקשר של הוראה ביתית (developmentIdeas)

החזר את התשובה בפורמט JSON הבא בלבד, ללא טקסט נוסף:
{
  "strengths": [
    {
      "rank": 1,
      "nameEn": "Achiever",
      "nameHe": "משיג",
      "domain": "Executing",
      "domainHe": "ביצוע",
      "description": "הסבר על החוזקה בעברית...",
      "developmentIdeas": ["רעיון 1", "רעיון 2", "רעיון 3"]
    }
  ]
}

חשוב מאוד:
- החזר רק JSON תקין, ללא סימני markdown כמו \`\`\`json
- וודא שכל השדות מלאים בעברית איכותית
- הרעיונות לפיתוח צריכים להיות רלוונטיים להוראה ביתית`;

export async function POST(request: NextRequest) {
  try {
    const { pdf } = await request.json();

    if (!pdf) {
      return NextResponse.json(
        { error: "חסר קובץ PDF" },
        { status: 400 }
      );
    }

    const response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "document",
              source: {
                type: "base64",
                media_type: "application/pdf",
                data: pdf,
              },
            },
            {
              type: "text",
              text: ANALYSIS_PROMPT,
            },
          ],
        },
      ],
    });

    const content = response.content[0];
    if (content.type !== "text") {
      return NextResponse.json(
        { error: "תגובה לא צפויה מהמודל" },
        { status: 500 }
      );
    }

    let jsonText = content.text.trim();

    // Remove markdown code blocks if present
    if (jsonText.startsWith("```json")) {
      jsonText = jsonText.slice(7);
    } else if (jsonText.startsWith("```")) {
      jsonText = jsonText.slice(3);
    }
    if (jsonText.endsWith("```")) {
      jsonText = jsonText.slice(0, -3);
    }
    jsonText = jsonText.trim();

    const result = JSON.parse(jsonText);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Error analyzing PDF:", error);

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "שגיאה בפענוח תגובת המודל" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: "שגיאה בניתוח הקובץ. אנא נסה שוב." },
      { status: 500 }
    );
  }
}
