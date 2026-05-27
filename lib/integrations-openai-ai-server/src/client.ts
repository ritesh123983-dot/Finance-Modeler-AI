import OpenAI from "openai";

let _client: OpenAI | null = null;

export function getOpenAIClient(): OpenAI {
  if (!_client) {
    const apiKey = process.env["AI_INTEGRATIONS_OPENAI_API_KEY"];
    const baseURL = process.env["AI_INTEGRATIONS_OPENAI_BASE_URL"];
    if (!apiKey || !baseURL) {
      throw new Error(
        "AI_INTEGRATIONS_OPENAI_BASE_URL and AI_INTEGRATIONS_OPENAI_API_KEY must be set. Did you forget to provision the OpenAI AI integration?"
      );
    }
    _client = new OpenAI({ apiKey, baseURL });
  }
  return _client;
}
