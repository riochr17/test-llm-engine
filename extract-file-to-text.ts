import OpenAI from "openai";

export async function extractFileToText(model: OpenAI.ResponsesModel, file: File, filename: string, mime: string, apikey?: string): Promise<string> {
  try {
    const client = new OpenAI({ apiKey: (apikey ?? process.env.OPENAI_API_KEY) || '' });
    const buffer = Buffer.from(await file.arrayBuffer());
    const uploaded_file = await client.files.create({
      file: await OpenAI.toFile(buffer, filename, { type: mime }),
      purpose: "user_data"
    });
    const response = await client.responses.create({
      model,
      input: [{
        role: "user",
        content: [
          { type: "input_file", file_id: uploaded_file.id },
          { type: "input_text", text: "Extract all text from this document." },
        ],
      }],
    });
    return response.output_text;
  } catch (err) {
    console.log(err);
    throw err;
  }
}
