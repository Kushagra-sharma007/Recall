/** Fixed answers of the MockProvider. Every text fits any topic, because the topic is not read. */
export const MOCK_SUBTOPICS = {
  subtopics: [
    { title: 'What it is and why it matters', minutes: 10 },
    { title: 'The most important words', minutes: 10 },
    { title: 'How it works, step by step', minutes: 20 },
    { title: 'A small example', minutes: 15 },
    { title: 'Common mistakes', minutes: 10 },
  ],
};

/** The sections it does not name keep their own headings. */
export const MOCK_SECTIONS = {
  sections: [{ number: 1, title: 'Introduction', minutes: 10 }],
};

export const MOCK_LESSON = {
  overview:
    'This is a sample lesson, because mock providers are on. It is about remembering what you learn, whatever topic you typed.',
  keyPoints: [
    'Most of what you read is forgotten within a few days without revision.',
    'Recalling from memory teaches more than reading the same page again.',
    'Short reviews with growing gaps keep knowledge for a long time.',
  ],
  example:
    'You learn ten words in a new language. With a short test after 1, 3 and 7 days you still know most of them a month later.',
  commonMistakes: [
    'Reading a page twice and thinking that it is learned',
    'Studying everything on the evening before the exam',
  ],
};

/** One question for every key point of the sample lesson. */
export const MOCK_QUESTIONS = {
  questions: [
    {
      type: 'MCQ',
      text: 'What happens to most of what you read when you never revise it?',
      correctOption: 'It is forgotten within a few days',
      wrongOptions: [
        'It is remembered for about a year',
        'It becomes clearer with every week',
        'It is forgotten after one hour',
      ],
      explanation: 'Without revision, memory fades quickly in the first days.',
    },
    {
      type: 'SHORT_ANSWER',
      text: 'Why is recalling from memory better than reading again?',
      modelAnswer: 'Recalling teaches more, because it shows what is missing from your memory.',
      answerPoints: ['Recalling teaches more than reading', 'It shows what is missing'],
      explanation: 'Reading again feels easy, but it does not test your memory.',
    },
    {
      type: 'MCQ',
      text: 'Which review plan keeps knowledge the longest?',
      correctOption: 'Short reviews with growing gaps',
      wrongOptions: [
        'One long review on the last day',
        'Reading the page every hour',
        'No reviews, only new topics',
      ],
      explanation: 'Growing gaps bring a fact back just before it is forgotten.',
    },
  ],
};
