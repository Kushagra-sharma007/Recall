export interface ILLMProvider {
  /** Sends the prompt and returns the model's answer parsed as JSON, not yet validated. */
  generateJson(prompt: string): Promise<unknown>;
}
