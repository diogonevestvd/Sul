export type SessionUser = {
  id: string;
  name: string;
  email: string;
  locale: 'pt' | 'en';
};

export type EntryRecord = {
  id: string;
  kind: 'ideas' | 'blockers' | 'resources';
  content: string;
};

export type QuestionRecord = {
  id: string;
  text: string;
  hint: string;
  stage: number;
  answer: string | null;
};

export type PlanPhase = {
  title: string;
  body: string;
};

export type PlanRecord = {
  id: string;
  title: string;
  summary: string;
  phases: PlanPhase[];
  source: string;
};

export type PreferenceNoteRecord = {
  id: string;
  content: string;
};

export type WorkspaceRecord = {
  id: string;
  title: string;
  objective: string | null;
  summary: string | null;
  locale: 'pt' | 'en';
  entries: EntryRecord[];
  questions: QuestionRecord[];
  planVersions: PlanRecord[];
  notes: PreferenceNoteRecord[];
  updatedAt: string;
};
