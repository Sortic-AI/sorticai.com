import agents from './agents.json' with { type: 'json' };
import seoFile from './seo.json' with { type: 'json' };
import site from './site.json' with { type: 'json' };

export { agents, site };

export const contactEmail = 'mail@lorenc-ip.cz';
export const investorEmail = 'business@vmcorp.cz';

const pages = seoFile.pages;

export function allPages() {
  return pages;
}

export function byId(id) {
  const page = pages.find((entry) => entry.id === id);
  if (!page) throw new Error(`Unknown page ${id}`);
  return page;
}

export function indexablePages() {
  return pages.filter((page) => !page.noindex);
}

export function routeFor(id) {
  return id === 'investors' ? 'a' : 'b';
}

export function crumbsFor(id) {
  const page = byId(id);
  if (id === 'home' || id === 'not-found') return [];
  const home = { name: 'Home', path: '/' };
  const current = { name: page.crumb, path: page.path };
  if (id === 'agents') return [home, current];
  if (page.path.startsWith('/agents/') || id === 'reg-radar-legacy') {
    return [home, { name: 'Agents', path: '/agents/' }, current];
  }
  return [home, current];
}

const sharedFaqs = [
  {
    q: 'What is SorticAI?',
    a: 'SorticAI builds AI agents for expert work. AI agents prepare expert work. The expert decides and signs. The Platform is built to record every step. The product is for firms and teams whose documents are full of rules and whose output is signed by a named professional. Live today in intellectual property, with one design-partner firm. Builders can start with the free Skill. Expert firms apply for a Platform pilot.',
  },
  {
    q: 'What does it cost?',
    a: 'The Skill is free. Platform is by pilot application. SorticAI does not publish prices or plan targets on this page. A firm that wants Platform asks for a pilot by email, using the address on the contact page. There is no public fee for the free Skill. Nothing on this site is an offer or a quote. Ask through the contact page if you want a conversation about a pilot.',
  },
  {
    q: 'How does it work?',
    a: 'You start a matter, the agent prepares findings with citations, and the accountable expert decides. The Platform is in development. Your team uploads documents or answers an intake in the Platform. A field agent drafts findings and points each one to an official source the expert can open. The expert reviews, edits and approves. The Platform is built to record who approved what, and when. The agent proposes. The accountable expert decides and signs. The Platform records.',
  },
  {
    q: 'Who decides?',
    a: 'The accountable expert in the field decides and signs. In intellectual property that expert is a licensed attorney. The agent prepares the package and stops. It does not file, sign or send the work out. The named professional reviews, edits and approves before anything leaves the review. The Platform is built to record who approved what, and when. Your own experts remain responsible for the decision they sign.',
  },
  {
    q: 'Which fields are live?',
    a: 'Live today in intellectual property, with one design-partner firm. Brokerage and financial markets, cyber risk and dispute resolution are in development. Each field keeps the same pattern: the agent prepares an expert-ready package, and a named expert decides. No other field is marked live. Open the fields page to see the status of each one and the expert role that signs the work.',
  },
  {
    q: 'What does SorticAI not do?',
    a: 'SorticAI does not file, sign or give legal, investment or other professional advice. Experts do. An agent does not file with any office, send work to a client, route an order or submit anything to a court or tribunal. It does not tell you that a mark is clear. The named expert stays responsible. The Platform is built to record the review. The decision stays with the accountable expert.',
  },
];

const skillFaqs = [
  {
    q: 'Is it really free?',
    a: 'Yes, the Skill is free and open source. You can use Free IP Sentinel without buying the Platform. It is the free entry for individual professionals and builders. SorticAI does not put a price on this Skill on the public site. If you later need an expert firm to prepare and sign work, that path is the Platform, and it starts with a pilot application rather than a public price.',
  },
  {
    q: 'Does it give legal advice?',
    a: 'No, it prepares your thinking and then stops. A qualified IP attorney decides if the work goes further. The Skill is not legal advice and it does not stand in for an attorney. It does not file, sign or send anything. Use it to notice what to show and what to hold, then ask a qualified IP attorney before you treat the result as a decision.',
  },
  {
    q: 'Do I have to use the Platform?',
    a: 'No, the Platform is for expert firms. The Skill stands on its own. You can keep using the free Skill and never open a matter. When a moment needs an expert, such as a filing, a disclosure or a contract, you can move that case to the Platform. That step is a choice, not a requirement of the free Skill.',
  },
];

const expertProof = {
  kind: 'ledger',
  kicker: 'What you get',
  h2: 'What the expert receives',
  paragraphs: [
    'The agent does the preparation. The expert keeps the decision. Here is what lands in front of the expert in an IP matter, the field that is live today.',
  ],
  steps: [
    {
      h: 'An expert-ready package',
      p: 'Findings drafted against official sources, in the order the expert works the matter.',
    },
    {
      h: 'A citation on every finding',
      p: 'Each finding points to the official source it rests on, so the expert can open it and check.',
    },
    {
      h: 'Flags, not decisions',
      p: 'Where judgment is needed, the agent stops and flags the point. For a US trademark filing, that includes TMEP (Trademark Manual of Examining Procedure) refusal flags for the attorney.',
    },
    {
      h: 'The expert edits and signs',
      p: 'Nothing leaves review until the named expert has reviewed, edited and approved it. In intellectual property, that is a licensed attorney.',
    },
    {
      h: 'A record of the decision',
      p: 'The Platform is built to record who approved what, and when.',
    },
  ],
  links: [{ t: 'See how the US trademark filing agent prepares a matter', href: '/agents/us-trademark-filing/' }],
  disclaimer: true,
};

export const fields = [
  {
    id: 'intellectual-property',
    name: 'Intellectual property',
    status: 'Live',
    expert: 'Licensed attorney',
    text: 'Agents for trademark intake, filing preparation and review. A licensed attorney decides, signs and files.',
  },
  {
    id: 'brokerage',
    name: 'Brokerage and financial markets',
    status: 'In development',
    expert: 'Licensed advisor or responsible officer',
    text: 'Decision support for staff of licensed investment firms and brokers. The licensed advisor or responsible officer at the firm decides. No investment advice, no order handling, and no output to end investors.',
  },
  {
    id: 'cyber-risk',
    name: 'Cyber risk and EU regulatory evidence',
    status: 'In development',
    expert: 'Cyber risk lead or responsible officer',
    text: 'Evidence work for EU cyber rules, including incident report drafts, vulnerability triage and supplier reviews. The cyber risk lead or responsible officer approves.',
  },
  {
    id: 'dispute-resolution',
    name: 'Dispute Resolution',
    status: 'In development',
    expert: 'Dispute counsel',
    text: 'Upstream contract review before a dispute escalates: clause maps and early warning triage. Dispute counsel decides. Nothing goes to a court or tribunal from SorticAI.',
  },
];

export const formCopy = {
  labels: ['Name', 'Work email', 'Company', 'Role', 'Field', 'What would you like to see?'],
  submit: 'Open my email program',
  success: `Your email program should open with your note. Nothing is sent until you send it yourself. If nothing opens, write to ${contactEmail}.`,
  held: `Fill in the fields below to pre-fill a message in your email program. Nothing is submitted to or stored on our servers until you send the email yourself.`,
  privacy: 'Privacy notice',
  investor: `Investors: contact us for materials. Write to ${contactEmail}.`,
  investorLink: 'Investor contact',
  options: ['Intellectual property', 'Financial markets', 'Cyber risk', 'Disputes', 'Other'],
  error: 'Enter the missing fields.',
};

export const investorFormCopy = {
  heading: 'Register investor interest',
  lead: `Request private materials. The investor data room is available on request. Submitting opens your own email program addressed to ${investorEmail} with your registration details filled in; nothing is sent or stored by this site.`,
  options: [
    'Angel / individual investor',
    'Pre-seed / seed fund',
    'Family office',
    'Strategic / corporate investor',
    'Other',
  ],
  submit: 'Open investor registration email',
  error: 'Enter the missing fields.',
  success: `Your email program should open with your registration details. Nothing is sent until you send it yourself. If nothing opens, write to ${investorEmail}.`,
  routing: `Nothing is sent or stored until you send the email yourself. Send investor inquiries to ${investorEmail}.`,
  legal: 'This page is not an offer to invest and not investment advice. Materials are shared privately on request.',
  privacy: 'Privacy notice',
};

const leads = {
  'us-trademark-filing': [
    'It prepares a US filing for a licensed attorney and does not file the application.',
  ],
  'trademark-intake': [
    'It proposes trademark classes and lines up the goods and services for an attorney.',
  ],
  'reg-radar': [
    'Reg-Radar gathers EU AI regulation updates from official texts, and every edition is reviewed by a lawyer before it is sent.',
  ],
  'ai-use-case-health-check': [
    'This page is an AI use case review that returns a lawyer-approved report.',
  ],
};

function hero(id, paragraphs, ctas, note, extra = {}) {
  return { kind: 'hero', h1: byId(id).h1, paragraphs, ctas, note, ...extra };
}

function agentBlocks(agent) {
  const links = [
    { t: 'All agents', href: '/agents/' },
    { t: 'Intellectual property field', href: '/fields/#intellectual-property' },
    { t: 'Contact', href: '/contact/' },
  ];
  if (agent.slug === 'reg-radar') {
    links.push({ t: 'Earlier Reg-Radar address', href: '/reg-radar/' });
  }
  return [
    hero(
      agent.slug,
      leads[agent.slug] || [agent.oneLine],
      [
        agent.cta,
        { href: '/contact/#walkthrough', label: 'Request a walkthrough' },
      ],
    ),
    {
      kind: 'dossier',
      slug: agent.slug,
      cta: { href: '/contact/#walkthrough', label: 'Request a walkthrough' },
      links,
    },
  ];
}

const builders = {
  home() {
    return [
      hero(
        'home',
        [
          site.lockedLine,
          'This is expert-reviewed AI, with agent-prepared work ready for the person who signs. The Platform is built to record every step. Live today in intellectual property, with one design-partner firm. Platform in development, pilot by application.',
        ],
        [
          { href: '/contact/#walkthrough', label: 'Request a walkthrough' },
          { href: '/contact/#design-partner', label: 'Apply as a design partner' },
        ],
        undefined,
        {
          kicker: 'AI agents for expert work',
          editorialLedger: true,
        },
      ),
      expertProof,
      {
        kind: 'steps',
        theme: 'navy',
        kicker: 'How it works',
        h2: 'Structured preparation up to the expert checkpoint',
        paragraphs: [
          'The agent proposes. The accountable expert decides and signs. The Platform records.',
          'The Platform is in development, with pilots by application. These steps show how it is built to work.',
        ],
        steps: [
          { tag: 'Intake', h: 'Start a matter', p: 'Your team uploads documents or answers an intake in the SorticAI Platform.' },
          { tag: 'Field agent', h: 'Agent prepares', p: 'A field agent analyzes the material against official sources and drafts findings, each with its citation.' },
          { tag: 'Checkpoint', h: 'Expert decides', p: 'The accountable expert in that field reviews, edits and approves each finding. In intellectual property, that is a licensed attorney.', highlight: true },
          { tag: 'Audit trail', h: 'Platform records', p: 'The approved output is delivered with a record of who approved what, and when.' },
        ],
        cta: { href: '/contact/#walkthrough', label: 'Request a walkthrough', note: 'Walkthroughs are shown privately on a matter type you choose.' },
      },
      {
        kind: 'spotlight',
        kicker: 'Live agent',
        h2: 'Agents',
        slug: 'us-trademark-filing',
        paragraphs: [
          'Each SorticAI agent handles one repeatable professional workflow. It prepares the drafted work and checks the rules, then hands the work to a named expert to review and sign.',
        ],
        prepares: 'Drafts the US trademark filing work, including goods and services descriptions and rule checks, with every point linked to its source.',
        decides: 'A licensed US attorney.',
        never: 'Files with the USPTO or gives legal advice.',
        ctaLabel: 'Open agent page',
        links: [{ t: 'See all agents', href: '/agents/' }],
      },
      {
        kind: 'section',
        kicker: 'Why SorticAI',
        h2: 'Problem',
        paragraphs: [
          'Expert firms sell judgment and method. General chat tools are not built around either.',
          'Trademark attorneys, regulatory officers, cyber risk leads and dispute counsel do work full of rules and documents, and a named professional signs it. AI can save the most time here. A wrong answer, or a client file in the wrong place, also costs the most here.',
        ],
        points: [
          'No control over where files go. In a general chat tool from one of the frontier AI labs, the firm does not set the rules for client files and firm method. SorticAI is built so the firm chooses which documents an agent works on.',
          'No record, no named decision. Generic chat does not record which source supported which answer, and it does not stop for the professional who carries the liability.',
          'No checked field knowledge. Answers come from memory, not from an official source the expert can open and check.',
        ],
      },
      {
        kind: 'diagram',
        kicker: 'Two ways in',
        h2: 'Skill and Platform',
        paragraphs: ['Two ways in. The free Skill helps one professional notice an expert-worthy moment. The Platform, in development, is built for expert firms to work the matter with agents and sign the result.'],
        diagrams: [
          { variant: 'skill', title: 'Skill: free and open source', caption: 'Live. A portable skill for AI coding assistants that stops at the expert.', href: '/skill/', link: 'Get the free Skill' },
          { variant: 'platform', title: 'Platform: for expert firms', caption: 'In development. Pilot by application. Built around the named expert who signs.', href: '/platform/', link: 'See the Platform' },
        ],
      },
      {
        kind: 'fields',
        kicker: 'Fields and Platform status',
        h2: 'Fields',
        paragraphs: ['One platform. Expert fields, one at a time. Live today in intellectual property, with one design-partner firm. Brokerage and financial markets, cyber risk and dispute resolution are in development.'],
        links: [{ t: 'See the fields', href: '/fields/' }],
      },
      {
        kind: 'cards',
        kicker: 'Accountability',
        h2: 'Who does what',
        alignHeads: true,
        paragraphs: ['A product team, a design-partner IP firm and the named experts who sign. Each has a clear part in the work.'],
        cards: [
          { h: 'Product team', p: 'Builds the agents, the Platform and the review trail.', href: '/about/', link: 'About SorticAI' },
          { h: 'Design-partner IP firm', p: 'An IP law firm brings practice know-how to the first IP workflows.', href: '/about/', link: 'About SorticAI' },
          { h: 'Named experts', p: 'In every field, the accountable professional reviews, edits and signs. SorticAI prepares and stops.', href: '/fields/', link: 'See the fields' },
        ],
      },
      { kind: 'faq', kicker: 'FAQ', h2: 'Questions', faqs: sharedFaqs },
      {
        kind: 'cta',
        kicker: 'Get started',
        h2: 'See it on your own expert work',
        paragraphs: [
          'Two ways to start. A walkthrough shows how an agent prepares a matter and where the expert decides. A design partnership is for an expert firm that wants to shape a field workflow with us before wider release.',
        ],
        ctas: [
          { href: '/contact/#walkthrough', label: 'Request a walkthrough' },
          { href: '/contact/#design-partner', label: 'Apply as a design partner' },
        ],
      },
    ];
  },
  platform() {
    return [
      hero(
        'platform',
        [
          'Expert-reviewed AI workflows give a firm a matter record, with citations to official sources and a clear log of expert approval. Built as an AI platform for IP firms.',
          'In development, with pilot access by application. Live today in intellectual property with a design-partner IP firm (a pilot firm shaping the workflow with us).',
        ],
        [
          { href: '/contact/#walkthrough', label: 'Request a walkthrough' },
          { href: '/contact/#design-partner', label: 'Apply as a design partner' },
        ],
      ),
      {
        kind: 'diagram',
        h2: 'How the platform is built to work',
        paragraphs: ['Each firm works in its own workspace, with one matter per piece of work. Agents prepare findings against official rules, and the named expert decides and signs.'],
        diagrams: [{ variant: 'platform', title: 'From matter to signed output', caption: 'Every step is structured around the accountable expert checkpoint.' }],
        aspects: [
          { h: 'Why it matters', p: 'Expert firms sell judgment and method. The platform keeps documents, citations and firm rules together so every finding can be opened and verified.' },
          { h: 'Key aspects', p: 'Grounded field knowledge from official sources, specialist IP agents, Reg-Radar (our weekly AI regulation monitor), clear stop points and sign-off by the named expert.' },
          { h: 'For IP firms', p: 'Trademark intake, filing preparation and regulatory briefs arrive as expert-ready packages with citations, so attorneys spend their time on the decision.' },
        ],
      },
      expertProof,
      {
        kind: 'cards',
        h2: 'At a glance',
        cards: [
          { h: 'Who it is for', p: 'Built for practicing IP firms, shaped alongside our first design-partner IP firm. Individual professionals and builders can start with the free Skill (our open-source IP check for AI coding assistants).', href: '/skill/', link: 'See the free Skill' },
          { h: 'What it never does', p: 'It does not file with any office. It does not sign. It does not send output to clients or end investors. It does not give professional advice.' },
          { h: 'Where it is going', p: 'Client-owned AI is on the roadmap: models that a firm owns and trains on its own work. It is not a live feature today.' },
          { h: 'Data and hosting', p: 'Platform hosting and data handling details are available on request. Ask us about hosting region, storage and database location.', href: '/privacy/', link: 'Privacy notice' },
        ],
      },
      { kind: 'faq', h2: 'Questions', faqs: sharedFaqs },
      {
        kind: 'cta',
        kicker: 'Get started',
        h2: 'See the platform on your own matters',
        paragraphs: [
          'Request a private walkthrough on an IP matter type you choose, or apply as a design partner to shape the workflow with our team.',
        ],
        ctas: [
          { href: '/contact/#walkthrough', label: 'Request a walkthrough' },
          { href: '/contact/#design-partner', label: 'Apply as a design partner' },
        ],
      },
    ];
  },
  agents() {
    return [
      hero(
        'agents',
        [
          'This AI agent catalog lists every expert-ready AI agent on the site, including the US trademark filing agent.',
          'Open any entry to see what it prepares, who signs, what it never does and its status. Status is never shown as further along than the work really is.',
        ],
        [
          { href: '/contact/#design-partner', label: 'Apply as a design partner' },
        ],
      ),
      { kind: 'catalogue' },
    ];
  },
  fields() {
    return [
      hero(
        'fields',
        [
          'Expert fields for AI agents share one platform. Live today in intellectual property AI, with one design-partner firm. Other fields are in development.',
          'The pattern is the same in every field. The agent prepares an expert-ready package, and a named expert decides.',
        ],
        [
          { href: '/contact/#walkthrough', label: 'Request a walkthrough' },
          { href: '/contact/#design-partner', label: 'Apply as a design partner' },
        ],
      ),
      {
        kind: 'fields',
        h2: 'Fields in detail',
        links: [{ t: 'See IP agents', href: '/agents/' }],
      },
      {
        kind: 'section',
        h2: 'Why intellectual property is first',
        paragraphs: ['Trademark work is full of rules and documents, and a named professional signs it. That is the pattern every later field copies.'],
        points: [
          'A clear accountable expert. A licensed attorney decides, signs and files.',
          'Official sources to cite. Office rules, class lists and register data the expert can open and check.',
          'Firms that already work this way. IP firms run matters, reviews and sign-off as daily practice.',
        ],
      },
      {
        kind: 'cta',
        h2: 'Join a field',
        paragraphs: ['If you lead expert work in one of these fields and want to shape the first agents, tell us.'],
        ctas: [{ href: '/contact/#design-partner', label: 'Apply as a design partner' }],
      },
    ];
  },
  skill() {
    const skill = agents.find((agent) => agent.slug === 'free-ip-sentinel');
    return [
      hero(
        'skill',
        [
          'The free IP Sentinel skill is an open source AI coding assistant skill that runs IP checks before you publish.',
          'Install it in your coding assistant while you build. It flags moments that need an IP attorney before anything goes into a public repo, demo or pitch deck.',
        ],
        [skill.cta, skill.secondCta],
        undefined,
        {
          heroMeta: {
            slug: 'free-ip-sentinel',
            field: skill.field,
            status: skill.status,
          },
        },
      ),
      {
        kind: 'diagram',
        h2: 'How the skill works',
        paragraphs: ['An open-source skill (a portable instruction pack) that runs inside your AI coding assistant. It reads what you are about to share, checks it against IP practice rules and stops at the expert.'],
        diagrams: [{ variant: 'skill', title: 'From build moment to expert review', caption: 'The skill prepares your thinking. A qualified IP attorney decides.' }],
        aspects: [
          { h: 'Why it matters', p: 'IP can be put at risk in ordinary moments: a demo, a public repo or a pitch deck. The skill flags those moments while you build, before anything goes public.' },
          { h: 'Show and hold maps', p: 'A plain-English split of what you can openly show in a demo or pitch deck versus what to hold back until an attorney reviews a filing, alongside demo hygiene checks, AI contribution logs and staged disclosure steps.' },
          { h: 'For IP teams and firms', p: 'Clients can arrive with a structured record of what was shown, what was held and why, so the attorney can start from facts instead of memory.' },
        ],
      },
      {
        kind: 'cards',
        h2: 'At a glance',
        cards: [
          { h: 'What it does', p: 'Flags moments where sharing, demoing or publishing may put your IP at risk, producing a show and hold map (what to present now versus hold until filed), demo hygiene checks and AI contribution logs.' },
          { h: 'Who it is for', p: 'Individual professionals and builders who work with AI coding assistants and want to know what to show and what to hold before they go public.' },
          { h: 'Why a free skill', p: 'A skill is an expert workflow with rules, official sources and stop points. A free one shows how expert-first AI behaves: it prepares your thinking and then stops.' },
          { h: 'What it is not', p: `${skill.never} ${skill.decidingExpert}` },
        ],
      },
      {
        kind: 'section',
        h2: 'Source and installation',
        paragraphs: [skill.demo],
        ctas: [skill.cta],
        disclaimer: true,
      },
      {
        kind: 'steps',
        h2: 'From skill to platform',
        steps: [
          { h: 'Start free', p: 'Install the skill from GitHub and run it while you build.' },
          { h: 'Spot the moment', p: 'The skill tells you when a case needs an expert, such as a filing, a disclosure or a contract.' },
          { h: 'Route to an expert', p: 'For expert-ready preparation, the case can move to the Platform, built for an expert firm to work the matter with agents and sign the result.' },
          { h: 'Keep the record', p: 'The Platform is built to record who approved what, and when.' },
        ],
      },
      { kind: 'faq', h2: 'Questions', faqs: skillFaqs },
      {
        kind: 'section',
        h2: 'Related pages',
        links: [
          { t: 'Agents', href: '/agents/' },
          { t: 'Fields', href: '/fields/#intellectual-property' },
          { t: 'Contact', href: '/contact/' },
          { t: 'See the Platform', href: '/platform/' },
        ],
      },
    ];
  },
  about() {
    return [
      hero(
        'about',
        [
          site.lockedLine,
          'About SorticAI: we build specialist AI workflows around the expert checkpoint, so firms keep control of their method, sources and final sign-off.',
        ],
        [{ href: '/contact/#walkthrough', label: 'Request a walkthrough' }],
      ),
      {
        kind: 'cards',
        h2: 'What we build',
        alignHeads: true,
        paragraphs: ['Four parts of one system, each labeled with its true status today.'],
        cards: [
          { h: 'Free skill', p: 'Helps individual professionals notice an expert-worthy moment in ordinary work.', href: '/skill/', link: 'See the skill' },
          { h: 'Platform', p: 'In development. Built for expert firms to work the matter with agents and sign the result.', href: '/platform/', link: 'See the Platform' },
          { h: 'Specialist agents', p: 'Agents for defined pieces of expert work, each with a plain status and a named expert at the end.', href: '/agents/', link: 'See the agents' },
          { h: 'Expert fields', p: 'Live today in intellectual property. More expert fields are in development, one at a time.', href: '/fields/', link: 'See the fields' },
        ],
      },
      {
        kind: 'leadership',
        h2: 'Leadership',
        leader: {
          name: 'David Velvéthy',
          role: 'CEO & Co-Founder of SorticAI.',
          paragraphs: [
            'SorticAI focuses on regulated professional work where a named expert carries accountability for every filing and opinion.',
            'Each workflow is designed alongside practicing expert firms so preparation matches real matter standards before wider release.',
          ],
        },
      },
      {
        kind: 'section',
        h2: 'Why specialist IP workflows matter',
        paragraphs: [
          'IP work is full of rules, deadlines and documents, and a named professional signs it. General tools do not know where the attorney has to stop and decide.',
          'Specialist workflows prepare the matter the way the firm works, cite official sources the expert can open, and stop at the points where an attorney decides.',
        ],
      },
      {
        kind: 'cards',
        h2: 'How a partnership is structured',
        alignHeads: true,
        cards: [
          { h: 'Product team', p: 'Builds the agents, the Platform and the review trail, led by the CEO and Co-Founder. Keeps every status honest.', href: '/platform/', link: 'See the Platform' },
          { h: 'Design-partner IP firm', p: 'Brings practicing IP know-how to shape and validate the first IP workflows.', href: '/fields/#intellectual-property', link: 'See the IP field' },
          { h: 'Named experts', p: 'Review, edit and sign. Nothing leaves the review without the accountable professional.', href: '/agents/', link: 'See the agents' },
        ],
      },
      {
        kind: 'section',
        h2: 'Operating principles',
        points: [
          'Experts first. Every agent starts from the work of a named expert and ends with that expert decision.',
          'Sources over memory. Findings cite official sources the expert can open and check.',
          'Plain status. We label every product with the status that is true, and we do not round up.',
          'Nothing filed, nothing signed by us. We prepare. Experts file and sign.',
          'Everything recorded. Every approval and status change is logged with who decided and when.',
        ],
      },
    ];
  },
  contact() {
    return [
      hero(
        'contact',
        [
          'Tell us your field and the matter type you want to see, whether you want to request a walkthrough or apply as a design partner. A member of the product team responds by email.',
        ],
        [
          { href: '#walkthrough', label: 'Request a walkthrough' },
          { href: '#design-partner', label: 'Apply as a design partner' },
        ],
      ),
      {
        kind: 'cards',
        h2: 'Write to us',
        paragraphs: [
          `Email ${contactEmail} directly, or use the form below to pre-fill a message in your email app.`,
          'Until our sorticai.com mailbox is live, inquiries route via our design-partner IP firm, Lorenc IP.',
        ],
        cards: [
          {
            id: 'walkthrough',
            h: 'Walkthrough',
            p: 'What you get: a guided look at how an agent prepares a matter in your field, with citations, and where the expert reviews and signs. Useful to include: your field, your role and the kind of matter you want to see.',
            href: `mailto:${contactEmail}`,
            link: 'Email us',
          },
          {
            id: 'design-partner',
            h: 'Design partner',
            p: 'For an expert firm that wants to shape a field workflow with us. What you get: early access to the Platform in development, and a direct line to the product team. Useful to include: your firm, your field, the team that would use the Platform and the matters you would start with.',
            href: '/platform/',
            link: 'See the Platform',
          },
          {
            id: 'investor',
            h: 'Investors',
            p: 'Who you are and which materials you would like. This site makes no offer to invest.',
            href: '/investors/',
            link: 'Investor page',
          },
        ],
      },
      {
        kind: 'steps',
        h2: 'What happens next',
        steps: [
          { h: 'You write to us', p: 'By email or with the form below, which opens your email program.' },
          { h: 'We respond by email', p: 'A member of the product team answers and suggests a time if a call makes sense.' },
          { h: 'Walkthrough or scoping', p: 'We show the agent on a matter type you choose, or scope a design partnership for your field.' },
          { h: 'The expert decides', p: 'In every field, the accountable expert reviews and signs. SorticAI prepares and stops.' },
        ],
      },
      { kind: 'form' },
    ];
  },
  privacy() {
    return [
      hero(
        'privacy',
        [
          'Privacy notice for sorticai.com, version 1.0 (subject to final Czech advokát review). The contact form on this site collects no personal data.',
          'An AI-assisted internal legal review read this text on 10 December 2026. A Czech advokát review of this notice is pending.',
        ],
        [{ href: '/contact/', label: 'Contact' }],
        'Status: not final. This notice is pending review by a Czech advokát and may change before it is published as final.',
      ),
      {
        kind: 'section',
        h2: 'Who is responsible',
        paragraphs: [
          `Controller: LORENC IP advokátní a patentová kancelář s.r.o., IČO 07726945, registered seat Štefánikova 256/34, 150 00 Praha 5, entered in the commercial register kept by the Municipal Court in Prague, section C, file 306430. Privacy contact: ${contactEmail}.`,
          'LORENC IP advokátní a patentová kancelář s.r.o. temporarily acts as the website controller on behalf of SorticAI during the transition of the website to SorticAI\'s own legal entity. This text will be updated when that transition is complete.',
        ],
      },
      {
        kind: 'section',
        h2: 'Contact form',
        paragraphs: [
          'The contact form sends nothing and stores nothing. It opens your own email program with a message filled in, and nothing is sent until you send it yourself. What you type stays on your screen until you reload or leave the page.',
          'Before the form sends anything itself, this notice will first state the controller, purposes, legal basis, retention period, recipients and your rights for that form.',
        ],
      },
      {
        kind: 'section',
        h2: 'Email inquiries',
        paragraphs: [
          `If you write to ${contactEmail}, we process your email address, your message and any details you add, in order to answer you. The legal basis is Article 6(1)(b) GDPR, steps taken at your request before a contract, and Article 6(1)(f) GDPR, our legitimate interest in answering inquiries. Providing these details is voluntary, but we cannot answer without them. We keep the exchange for up to 24 months after the last message, unless a contract or a legal duty requires a longer period. Recipients are the controller and its mail provider. We take no decision about you by automated means.`,
          'Investor and design-partner inquiries sent to business@vmcorp.cz are handled by Velvethy & Mikes Corporation s.r.o. (Francouzská 299/98, 101 00 Praha 10, IČO 28994124) on behalf of SorticAI.',
        ],
      },
      {
        kind: 'section',
        h2: 'Your rights',
        paragraphs: [`Under Articles 15 to 22 GDPR you can ask for access, rectification, erasure, restriction or portability, and you can object. You can complain to the Úřad pro ochranu osobních údajů (uoou.gov.cz). To use these rights, write to ${contactEmail}. The contact form holds no data about you.`],
      },
      {
        kind: 'section',
        h2: 'Hosting, fonts and cookies',
        paragraphs: [
          'This site is hosted on GitHub Pages (GitHub, Inc., United States). The host processes technical logs, such as your IP address, to deliver the site. The legal basis is Article 6(1)(f) GDPR, our legitimate interest in operating and delivering the website reliably. The host keeps these logs for the period it applies to its standard operational logs for GitHub Pages, described in the GitHub privacy statement.',
          'This involves a transfer of personal data to the United States. It rests on the EU-US Data Privacy Framework participation of GitHub, Inc., and on Standard Contractual Clauses where they apply.',
          'Fonts are files on this site, and no third-party font host is called. The site runs no analytics, sets no cookies and uses no local storage.',
        ],
      },
      {
        kind: 'section',
        h2: 'Platform',
        paragraphs: ['Platform hosting and data handling: available on request.'],
        links: [{ t: 'Platform', href: '/platform/' }],
      },
    ];
  },
  investors() {
    return [
      hero(
        'investors',
        [
          site.lockedLine,
          'The platform records the decision. We start with intellectual property.',
        ],
        [
          { href: '#investor-register', label: 'Register investor interest' },
          { href: '#investor-overview', label: 'Watch 65-second overview' },
        ],
        'This page is not an offer to invest and not investment advice.',
      ),
      {
        kind: 'investorVideo',
      },
      {
        kind: 'section',
        h2: 'Thesis',
        paragraphs: [
          'In our view, AI can produce valuable content faster than experts can review it, and that content still needs expert judgment. In regulated work, a named professional carries the liability, so the expert is the bottleneck. SorticAI sits at that checkpoint. Agents prepare an expert-ready package with citations. The accountable expert decides and signs. The platform records the decision. We do not take the place of the expert. We aim to help expert review keep pace with AI-prepared work.',
        ],
      },
      {
        kind: 'cards',
        h2: 'Product path',
        cards: [
          { h: 'Skill', p: 'Live. A free entry for individual professionals and builders. It spots expert-worthy moments and routes them onward.', href: '/skill/', link: 'See the Skill' },
          { h: 'Platform', p: 'Business to business product for expert firms. In development. Pilot by application. Matters, agent findings with citations, expert approval and a full record.', href: '/platform/', link: 'See the Platform' },
          { h: 'Client-owned AI', p: 'Roadmap step: models that a firm owns and trains on its own work. Not live today. It depends on legal review of model ownership and on a cost model that has been checked.' },
        ],
      },
      {
        kind: 'section',
        h2: 'Why intellectual property is first',
        paragraphs: ['Trademark and IP work is full of rules and documents, and a named professional signs it. That is the pattern every later field copies. IP gives a clear accountable expert, official sources to cite, and firms that already work this way.'],
      },
      {
        kind: 'cards',
        h2: 'Design partner and go to market',
        cards: [
          { h: 'Design partner', p: 'Lorenc IP is our first design-partner IP firm.', href: '/about/', link: 'About' },
          { h: 'Go to market', p: 'Expert firms apply for a Platform pilot. The free Skill feeds it with people who already felt an expert-worthy moment. Other fields are in development. Figures in the overview video above are SorticAI estimates and targets; detailed financial models and terms are shared privately after registration.' },
        ],
      },
      {
        kind: 'section',
        h2: 'What must be true',
        points: [
          'Data isolation between firms. A failure here would be critical. Isolation tests must pass before the first external client. This gate cannot be compressed.',
          'Client-owned AI ownership and liability. Legal review and a signed model-ownership agreement come before scaling.',
          'Training cost. The cost model must hold on real firm datasets before continuous training starts.',
          'Skill conversion. Free users may not move to paid reviews at the rate a plan assumes. We measure it early.',
          'Sales cycles. IP firms adopt at their own pace. Adoption in the US may be slower than a plan assumes.',
          'Build leverage. If measured leverage from AI-assisted building falls short, timelines extend.',
          'Timing of revenue. If revenue arrives later than a plan assumes, the plan is re-opened rather than stretched in silence.',
        ],
      },
      {
        kind: 'section',
        h2: 'What this page does not claim',
        paragraphs: [
          "The annual client hours and value figures shown in the overview video are SorticAI estimates based on our internal client value model, and the two-week deployment window is our target, not a commitment. The US trademark filing agent page states that agent's current status. Read it there.",
        ],
        links: [{ t: 'US trademark filing agent', href: '/agents/us-trademark-filing/' }],
      },
      {
        kind: 'investorForm',
      },
    ];
  },
  'not-found'() {
    return [
      hero(
        'not-found',
        ['There is no page at this address. It may have moved.'],
        [
          { href: '/', label: 'Home' },
          { href: '/agents/', label: 'See the agents' },
          { href: '/contact/', label: 'Contact' },
        ],
      ),
    ];
  },
  'reg-radar-legacy'() {
    return [
      hero(
        'reg-radar-legacy',
        [
          'This earlier address now points to the Reg-Radar agent page. The weekly brief is reviewed by a lawyer before any edition is sent.',
        ],
        [{ href: '/agents/reg-radar/', label: 'Open the Reg-Radar agent' }],
      ),
    ];
  },
};

export function blocksFor(id) {
  const agent = agents.find((entry) => entry.slug === id);
  if (agent && agent.slug !== 'free-ip-sentinel') return agentBlocks(agent);
  const build = builders[id];
  if (!build) throw new Error(`No blocks for ${id}`);
  return build();
}

export function hreflangLinks(current, catalog) {
  const same = catalog.filter((page) => page.id === current.id);
  const cs = same.find((page) => page.locale === 'cs');
  const en = same.find((page) => page.locale === 'en') || current;
  if (!cs) return [];
  return [
    { hreflang: 'en', href: new URL(en.path, site.origin).href },
    { hreflang: 'cs', href: new URL(cs.path, site.origin).href },
    { hreflang: 'x-default', href: new URL(en.path, site.origin).href },
  ];
}
