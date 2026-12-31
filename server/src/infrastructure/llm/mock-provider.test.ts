import { checkKeyPoints } from '../../modules/brain-dumps/check-key-points';
import { generateLesson } from '../../modules/lessons/generate-lesson';
import { writeQuestions } from '../../modules/questions/write-questions';
import { matchAnswerPoints } from '../../modules/reviews/match-answer-points';
import { generateSubtopics } from '../../modules/topics/generate-subtopics';
import { MOCK_LESSON, MOCK_QUESTIONS, MOCK_SUBTOPICS } from './mock-answers';
import { MockProvider } from './mock-provider';

const TOPIC = 'Docker';
const llm = new MockProvider();

describe('MockProvider', () => {
  it('gives the fixed subtopics', async () => {
    await expect(generateSubtopics(llm, TOPIC, [])).resolves.toEqual(MOCK_SUBTOPICS.subtopics);
  });

  it('gives the fixed lesson', async () => {
    const content = {
      title: TOPIC,
      topic: TOPIC,
      subtopics: ['Images'],
      searchQuery: TOPIC,
      learnedKeyPoints: [],
      laterSubtopics: [],
    };

    await expect(generateLesson(llm, content, [])).resolves.toEqual(MOCK_LESSON);
  });

  it('gives one question for every key point of its lesson', async () => {
    const questions = await writeQuestions(llm, { title: TOPIC, keyPoints: MOCK_LESSON.keyPoints });

    expect(questions.map(({ text }) => text)).toEqual(
      MOCK_QUESTIONS.questions.map(({ text }) => text),
    );
  });

  it('finds the key points whose words are in the text', async () => {
    const text = 'most of what you read is forgotten in a few days';

    const result = await checkKeyPoints(llm, MOCK_LESSON.keyPoints, text);

    expect(result).toMatchObject({ isApproximate: false });
    expect(result.checklist.map(({ covered }) => covered)).toEqual([true, false, false]);
  });

  it('finds the points of every short answer', async () => {
    const answerPoints = ['Training builds the model', 'Inference uses the model'];
    const answers = [
      { questionId: 'q1', questionText: 'Differ?', answerPoints, answer: 'inference uses it' },
      { questionId: 'q2', questionText: 'Training?', answerPoints, answer: 'no idea' },
    ];

    const matches = await matchAnswerPoints(llm, answers);

    expect(matches.get('q1')).toEqual({ matchedPoints: [answerPoints[1]], isApproximate: false });
    expect(matches.get('q2')).toEqual({ matchedPoints: [], isApproximate: false });
  });
});
