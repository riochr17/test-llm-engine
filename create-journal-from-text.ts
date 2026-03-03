import OpenAI from "openai"
import { z } from "zod";
import { zodResponseFormat } from "openai/helpers/zod";

export interface XJournalItem {
  id_account: number
  debit: number
  credit: number
  notes?: string | null
}

export interface XJournal {
  description?: string | null
  items: XJournalItem[]
}

export interface Account {
  id: number
  name: string
  number: string
}

const XJournalItemSchema = z.object({
  id_account: z.number(),
  debit: z.number(),
  credit: z.number(),
  notes: z.string().optional().nullable()
});

const XJournalSchema = z.object({
  description: z.string().optional().nullable(),
  items: z.array(XJournalItemSchema)
});

export async function createJournalFromText(model: OpenAI.ResponsesModel, prompt: string, apikey?: string): Promise<XJournal> {
    try {
    const client = new OpenAI({ apiKey: (apikey ?? process.env.OPENAI_API_KEY) || '' });
    const response = await client.chat.completions.parse({
      model,
      messages: [
        {
          role: "user",
          content: prompt,
        }
      ],
      response_format: zodResponseFormat(XJournalSchema, "user"),
    });

    const result: XJournal | undefined | null = response.choices[0]?.message.parsed;
    if (result) {
      return result;
    }
    
    throw new Error(`No output parsed`);
  } catch (err) {
    console.log(err);
    throw err;
  }
}
