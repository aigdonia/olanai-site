/**
 * The chat's opening: project type, then one follow-up question. Fixed content, so it
 * costs no model calls. The real chat takes over after the second answer, or from the
 * visitor's first typed message (see useGossChat).
 */
export type PlanKey = 'tool' | 'product' | 'ai' | 'team';

/** Matches the serviceCategory values of the capture_lead tool. */
type ServiceCategory = 'internal_tools' | 'full_product' | 'ai_integration' | 'team_augmentation';

interface ProjectType {
  label: string;
  serviceCategory: ServiceCategory;
  question: string;
  goals: readonly string[];
  /** What Goss is told once both questions are answered, completed with the chosen goal. */
  request: string;
}

export const PLANS: Record<PlanKey, ProjectType> = {
  tool: {
    label: 'Internal tool',
    serviceCategory: 'internal_tools',
    question: 'What should it fix first?',
    goals: ['Approvals', 'Stock and orders', 'Reporting'],
    request: 'I need an internal tool. The first thing to fix is ',
  },
  product: {
    label: 'New product',
    serviceCategory: 'full_product',
    question: 'Where are you now?',
    goals: ['Just an idea', 'A prototype', 'A live version'],
    request: 'I want to build a product. Right now I have ',
  },
  ai: {
    label: 'AI feature',
    serviceCategory: 'ai_integration',
    question: 'What should AI help with?',
    goals: ['Answering questions', 'Reading documents', 'Sorting requests'],
    request: 'I want to add AI to our work. It should help with ',
  },
  team: {
    label: 'Help for my team',
    serviceCategory: 'team_augmentation',
    question: 'What does your team need?',
    goals: ['Extra engineers', 'Training', 'Advice'],
    request: 'I want help for my team. We need ',
  },
};

export const PLAN_KEYS = Object.keys(PLANS) as PlanKey[];

export const talkRequest = (type: PlanKey, goal: number) =>
  `${PLANS[type].request}${PLANS[type].goals[goal].toLowerCase()}. I'd like to discuss it.`;
