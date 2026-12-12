// Pair stories with the work they discuss. Keep an explicit editorial override
// for each issue and a general link for the next automatic import.
const examples = {
  film: ['/the-last-invention', 'How Fig and I made a 27-minute documentary in four days'],
  feelings: ['/do-i-feel-anything', 'Watch Imogen interview me about AI and consciousness'],
  school: ['/what-do-you-want-to-be', 'Follow a student through a year of AI-assisted homework'],
  cowboys: ['/work#singing-cowboy-heads', 'Hear the cowboy heads sing in A Fistful of Vowels'],
  prompts: ['/work#kingoftheprompts', 'How I turned video prompting into a live game show'],
  room: ['/work#figmoss', 'How I run seven animated shows with Fig'],
  panel: ['/work#fishbowl', 'How I built a focus group with four AI panelists'],
  voice: ['/work#andthen', 'Inside AndThen, where AI characters talk back'],
  recipe: ['/vhs-prompt-recipe', 'Try my recipe for a lost TV broadcast'],
  talk: ['/speaking', 'Bring a talk about AI and creative work to your event'],
  workshop: ['/#consulting', 'Build a working AI workflow with your team in a hands-on workshop'],
  work: ['/work', 'Explore the shows, games and tools I’ve built with AI'],
};

const picks = {
  'is-the-internet-broken-not-yet': 'talk',
  'claude-just-helped-solve-one-the-hardest-problems-in-history': 'film',
  'my-weird-singing-ai-heads-taught-me-the-most-important-ai-skill': 'cowboys',
  'is-this-the-ai-bubble-finally-popping': 'school',
  'um-ais-are-finding-secret-ways-to-talk': 'voice',
  'claude-fable-5-5-is-coming-but-do-you-really-need-it': 'feelings',
  'claude-sent-the-cops-a-fake-murder-tip': 'feelings',
  'openai-dots-are-they-worth-it': 'workshop',
  'claude-opus-5-5-has-taste': 'film',
  'what-is-jev-explained-for-humans': 'voice',
  'openai-anthropic-will-slow-down-ai': 'talk',
  'gpt-6-astra-is-here': 'prompts',
  'minimax-h3-max-instant-ai-video': 'prompts',
  'the-most-candid-thing-an-ai-ceo-has-ever-said': 'recipe',
  'why-are-ai-agents-doing-stuff-we-dont-want': 'room',
  'ai-computer-use-is-finally-good': 'workshop',
  'how-to-use-kimi-k3': 'panel',
  'get-the-most-from-gpt-5-6-sol': 'workshop',
  'fable-5-is-back-dont-waste-it': 'room',
  'you-cant-use-gpt-5-6-do-this-instead': 'panel',
  'how-to-prepare-for-the-weird-ai-future': 'talk',
  'claude-fable-5-vs-the-government': 'talk',
  'claude-mythos-is-nearly-here': 'workshop',
  'codex-goal-is-for-everyone': 'prompts',
  'the-ai-takeoff-is-happening': 'talk',
  'moltbook-ai-agent-social-network': 'panel',
  'how-to-survive-the-next-five-years': 'talk',
};

export function relatedWork(slug) {
  return examples[picks[slug]] || examples.work;
}
