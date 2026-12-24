/**
 * Goss's opening: project type, one follow-up question, then an outline of how
 * we usually work on that kind of project. It is not a plan for the visitor, and nothing
 * on the page may promise one.
 * All fixed content, so it costs no model calls. The real chat takes over from
 * "Let's discuss my project" or the visitor's first typed message (see useGossChat).
 */
export type PlanKey = 'tool' | 'product' | 'ai' | 'team';

/** Matches the serviceCategory values of the capture_lead tool. */
type ServiceCategory = 'internal_tools' | 'full_product' | 'ai_integration' | 'team_augmentation';

interface PlanType {
  label: string;
  serviceCategory: ServiceCategory;
  question: string;
  goals: readonly string[];
  /** Outline heading, completed with the chosen goal. */
  title: string;
  /** What the visitor tells Goss on "Let's discuss my project", completed with the chosen goal. */
  request: string;
  steps: ReadonlyArray<{ name: string; get: string }>;
}

export const PLANS: Record<PlanKey, PlanType> = {
  tool: {
    label: 'Internal tool',
    serviceCategory: 'internal_tools',
    question: 'What should it fix first?',
    goals: ['Approvals', 'Stock and orders', 'Reporting'],
    title: 'How we usually build internal tools for ',
    request: 'I need an internal tool. The first thing to fix is ',
    steps: [
      { name: 'Map how it works today', get: 'a process map and scope document' },
      { name: 'Working first version', get: 'a tool your team can click through' },
      { name: 'Connect your data', get: 'your current sheets and apps linked' },
      { name: 'Test, train and launch', get: 'a live tool, training and support' },
    ],
  },
  product: {
    label: 'New product',
    serviceCategory: 'full_product',
    question: 'Where are you now?',
    goals: ['Just an idea', 'A prototype', 'A live version'],
    title: 'How we usually build, starting from ',
    request: 'I want to build a product. Right now I have ',
    steps: [
      { name: 'Decide what ships first', get: 'a scope document and milestone prices' },
      { name: 'Design the core flow', get: 'screens you can click through' },
      { name: 'Build in iterations', get: 'a working preview after each one' },
      { name: 'Launch to real users', get: 'a live product and support' },
    ],
  },
  ai: {
    label: 'AI feature',
    serviceCategory: 'ai_integration',
    question: 'What should AI help with?',
    goals: ['Answering questions', 'Reading documents', 'Sorting requests'],
    title: 'How we usually add AI for ',
    request: 'I want to add AI to our work. It should help with ',
    steps: [
      { name: 'Pick one real task', get: 'test cases from your own work' },
      { name: 'Prove it on your data', get: 'a results report you can check' },
      { name: 'Build it into your workflow', get: 'the feature inside the tools you use' },
      { name: 'Add checks and launch', get: 'human review points and monitoring' },
    ],
  },
  team: {
    label: 'Help for my team',
    serviceCategory: 'team_augmentation',
    question: 'What does your team need?',
    goals: ['Extra engineers', 'Training', 'Advice'],
    title: 'How we usually help teams with ',
    request: 'I want help for my team. We need ',
    steps: [
      { name: 'Meet your team', get: 'a shared list of goals' },
      { name: 'Agree how we work', get: 'roles, hours and tools in writing' },
      { name: 'Start in your repo', get: 'our people inside your process' },
      { name: 'Review together', get: 'a regular check on what to change' },
    ],
  },
};

export const PLAN_KEYS = Object.keys(PLANS) as PlanKey[];

export const outlineTitle = (type: PlanKey, goal: number) =>
  PLANS[type].title + PLANS[type].goals[goal].toLowerCase();

export const talkRequest = (type: PlanKey, goal: number) =>
  `${PLANS[type].request}${PLANS[type].goals[goal].toLowerCase()}. I'd like to discuss it.`;
