import { GRADE } from '../../common/constants/grading';
import { QUESTION_TYPE } from '../../common/constants/questions';
import {
  SessionPlanner,
  type PlannedSession,
  type SessionQuestion,
  type SessionRequest,
} from './session-planner';

const sessionPlanner = new SessionPlanner();
const today = '2026-12-24';
const yesterday = '2026-12-23';

function createQuestion(id: string, overrides: Partial<SessionQuestion> = {}): SessionQuestion {
  return {
    id,
    type: QUESTION_TYPE.SHORT_ANSWER,
    nextReviewDate: today,
    topicMemoryPercent: 50,
    isStarred: false,
    ...overrides,
  };
}

function createQuestions(
  count: number,
  overrides: Partial<SessionQuestion> = {},
): SessionQuestion[] {
  return Array.from({ length: count }, (_, index) =>
    createQuestion(`question-${index + 1}`, overrides),
  );
}

function planSession(overrides: Partial<SessionRequest>): PlannedSession {
  return sessionPlanner.plan({
    questions: [],
    hasNewLesson: false,
    dailyMinutes: 20,
    today,
    ...overrides,
  });
}

function getReviewIds(questions: readonly SessionQuestion[]): string[] {
  return planSession({ questions }).reviews.map((question) => question.id);
}

describe('SessionPlanner due questions', () => {
  it('takes questions that are due today or earlier', () => {
    const questions = [
      createQuestion('due today'),
      createQuestion('due tomorrow', { nextReviewDate: '2026-12-25' }),
      createQuestion('overdue', { nextReviewDate: '2026-12-20' }),
    ];

    expect(getReviewIds(questions)).toEqual(['overdue', 'due today']);
  });

  it('plans an empty session when nothing is due', () => {
    const session = planSession({});

    expect(session).toEqual({
      reviews: [],
      includesNewLesson: false,
      estimatedMinutes: 0,
      remainingDue: 0,
    });
  });
});

describe('SessionPlanner priority', () => {
  const wrongYesterday = { lastGrade: GRADE.WRONG, lastReviewDate: yesterday };

  it('puts the oldest overdue question first, before one that was wrong yesterday', () => {
    const questions = [
      createQuestion('wrong yesterday', wrongYesterday),
      createQuestion('3 days late', { nextReviewDate: '2026-12-21' }),
      createQuestion('1 day late', { nextReviewDate: yesterday }),
    ];

    expect(getReviewIds(questions)).toEqual(['3 days late', '1 day late', 'wrong yesterday']);
  });

  it('puts a question that was wrong yesterday before a weaker topic', () => {
    const questions = [
      createQuestion('weak topic', { topicMemoryPercent: 10 }),
      createQuestion('wrong yesterday', { ...wrongYesterday, topicMemoryPercent: 90 }),
    ];

    expect(getReviewIds(questions)).toEqual(['wrong yesterday', 'weak topic']);
  });

  it('does not count a wrong answer from an earlier day as wrong yesterday', () => {
    const questions = [
      createQuestion('wrong last week', { lastGrade: GRADE.WRONG, lastReviewDate: '2026-12-17' }),
      createQuestion('weak topic', { topicMemoryPercent: 10 }),
    ];

    expect(getReviewIds(questions)).toEqual(['weak topic', 'wrong last week']);
  });

  it('puts the weakest topic before a starred question', () => {
    const questions = [
      createQuestion('starred', { isStarred: true }),
      createQuestion('weak topic', { topicMemoryPercent: 10 }),
    ];

    expect(getReviewIds(questions)).toEqual(['weak topic', 'starred']);
  });

  it('puts a starred question first when everything else is the same', () => {
    const questions = [createQuestion('normal'), createQuestion('starred', { isStarred: true })];

    expect(getReviewIds(questions)).toEqual(['starred', 'normal']);
  });
});

describe('SessionPlanner daily time', () => {
  it('adds up 0.5 minutes for an MCQ and 1.5 minutes for a short answer', () => {
    const questions = [
      createQuestion('mcq', { type: QUESTION_TYPE.MCQ }),
      createQuestion('short answer'),
    ];
    const session = planSession({
      questions,
    });

    expect(session.estimatedMinutes).toBe(2);
  });

  it('stops when the daily time is used and counts the questions that are left', () => {
    const session = planSession({
      questions: createQuestions(10),
      dailyMinutes: 10,
    });

    expect(session.reviews).toHaveLength(6);
    expect(session.estimatedMinutes).toBe(9);
    expect(session.remainingDue).toBe(4);
  });

  it('does not let a shorter question jump ahead of one that does not fit', () => {
    const questions = [
      ...createQuestions(7, { nextReviewDate: yesterday }),
      createQuestion('mcq', { type: QUESTION_TYPE.MCQ }),
    ];
    const session = planSession({
      questions,
      dailyMinutes: 10,
    });

    expect(session.reviews.map((question) => question.id)).not.toContain('mcq');
    expect(session.remainingDue).toBe(2);
  });
});

describe('SessionPlanner new lesson', () => {
  it('includes the lesson when the reviews leave exactly 8 minutes', () => {
    const session = planSession({
      questions: createQuestions(8),
      hasNewLesson: true,
    });

    expect(session.includesNewLesson).toBe(true);
    expect(session.estimatedMinutes).toBe(20);
  });

  it('makes the lesson wait when the reviews leave less than 8 minutes', () => {
    const session = planSession({
      questions: createQuestions(9),
      hasNewLesson: true,
    });

    expect(session.includesNewLesson).toBe(false);
    expect(session.estimatedMinutes).toBe(13.5);
    expect(session.remainingDue).toBe(0);
  });

  it('does not include a lesson when there is none today', () => {
    const session = planSession({
      questions: createQuestions(2),
    });

    expect(session.includesNewLesson).toBe(false);
    expect(session.estimatedMinutes).toBe(3);
  });
});
