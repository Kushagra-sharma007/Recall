import { hasKeywordsOf } from '../../core/grading/keyword-matching';
import type { ILLMProvider } from './llm-provider';
import { MOCK_LESSON, MOCK_QUESTIONS, MOCK_SECTIONS, MOCK_SUBTOPICS } from './mock-answers';

/** For development without an AI key or internet. It is never a backup for a real provider. */
export class MockProvider implements ILLMProvider {
  generateJson(prompt: string): Promise<unknown> {
    return Promise.resolve(getAnswer(prompt));
  }
}

/** The shape that a prompt asks for says what kind of answer it needs. */
function getAnswer(prompt: string): unknown {
  if (prompt.includes('{ "coveredNumbers":')) {
    return findCoveredKeyPoints(prompt);
  }
  if (prompt.includes('{ "results":')) {
    return findMatchedPoints(prompt);
  }
  if (prompt.includes('{ "questions":')) {
    return MOCK_QUESTIONS;
  }
  if (prompt.includes('{ "subtopics":')) {
    return MOCK_SUBTOPICS;
  }
  return prompt.includes('{ "sections":') ? MOCK_SECTIONS : MOCK_LESSON;
}

function findCoveredKeyPoints(prompt: string): unknown {
  const keyPoints = readData(prompt, 'key_points').split('\n');
  const text = readData(prompt, 'learner_text');
  return { coveredNumbers: findPointNumbers(keyPoints, text) };
}

function findMatchedPoints(prompt: string): unknown {
  const questions = readData(prompt, 'questions')
    .split(/^\d+\. /m)
    .slice(1);
  const answers = readData(prompt, 'learner_answers').split('\n');
  return {
    results: questions.map((question, index) => ({
      answerNumber: index + 1,
      matchedPoints: findPointNumbers(question.split('\n').slice(1), answers[index] ?? ''),
    })),
  };
}

function findPointNumbers(points: readonly string[], text: string): number[] {
  return points.flatMap((point, index) => (hasKeywordsOf(point, text) ? [index + 1] : []));
}

/** The instructions name the tags too, so the last pair is the one with the data. */
function readData(prompt: string, tag: string): string {
  const start = prompt.lastIndexOf(`<${tag}>`) + `<${tag}>`.length;
  return prompt.slice(start, prompt.lastIndexOf(`</${tag}>`)).trim();
}
