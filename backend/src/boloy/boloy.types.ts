export type BoloyLanguage = 'auto' | 'en' | 'bn';

export type BoloyHistoryMessage = {
  role: 'user' | 'assistant';
  content: string;
};

export type BoloyChatRequest = {
  message: string;
  language: BoloyLanguage;
  conversation_id: string;
  history: BoloyHistoryMessage[];
};

export type BoloyCitation = {
  source: string;
  page?: number;
};

export type BoloyChatResponse = {
  answer: string;
  citations: BoloyCitation[];
  conversation_id: string;
};
