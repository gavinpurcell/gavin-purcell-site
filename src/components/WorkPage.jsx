import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import DitherPlate from './signal/DitherPlate';
import FilmPlate from './signal/FilmPlate';
import { cowboys } from '../content/cowboys';
import './signal/signal.css';
import './Page.css';
import './WorkPage.css';

const caseStudies = [
  {
    id: 'thelastinvention',
    tag: 'Showrunner · AI documentary',
    name: 'The Last Invention',
    tagline: 'Five questions about AI. One host who doesn’t exist.',
    sections: [
      {
        heading: 'The assignment',
        text: 'I asked Fig, my Claude Code agent, for a five-minute documentary about superintelligence with a British host. My direction for the host was “make her slightly acerbic but very smart.”',
      },
      {
        heading: 'Meet Imogen',
        text: 'Fig came back with Dr Imogen Ashby. I gave two rounds of notes on that first short, mostly about glitchy shots. It took about an hour to make the short and used roughly $125 in Runway credits.',
      },
      {
        heading: 'Four days later',
        text: 'We ended up making five shorts and cutting them together into a 27-minute film. I put it up on the AI For Humans YouTube channel on September 28, 2026. By the time I wrote about it two weeks later, it had 300,000 views.',
      },
    ],
    quote: 'It was the biggest video we’d ever had on the channel. Honestly, I’m not entirely sure how I feel about that.',
    image: '/last-invention-thumb.jpg',
    imageAlt: 'Dr Imogen Ashby, the AI-generated host of The Last Invention, at a library desk under the words I\u2019m Not Real.',
    vitals: [
      { label: 'Role', value: 'Showrunner, with Fig as director' },
      { label: 'Stack', value: 'Claude Opus 5.5, Seedance 2.5 on Runway, Lyria 3' },
      { label: 'Status', value: '27 minutes, first of three films' },
    ],
    links: [
      { label: 'About the film', href: '/the-last-invention' },
      { label: 'Watch The Last Invention', href: 'https://www.youtube.com/watch?v=cyeTIEy2qus' },
      { label: 'Film two: Do I Feel Anything?', href: '/do-i-feel-anything' },
      { label: 'Film three: What Do You Want To Be?', href: '/what-do-you-want-to-be' },
    ],
  },
  {
    id: cowboys.id,
    tag: 'With Fig · Musical western',
    name: cowboys.name,
    tagline: 'A Fistful of Vowels, a spaghetti western for four larynxes.',
    film: cowboys.film,
    sections: [
      {
        heading: 'The Beatles',
        text: 'I saw a video of four see-through heads singing the Beatles. Jameson Hodge, who made the vocal synthesizer, had put the code on GitHub. So I asked Fig, my Claude Code agent, to play around with it.',
      },
      {
        heading: 'The sun',
        text: 'Somehow we ended up making a western. At one point the sun comes up and sings “Good morning.” We’d tried to get it to sing “Howdy” but it kept coming out “Hurry.”',
      },
      {
        heading: 'The sequels',
        text: 'Yes, we made two more. For a Few Vowels More and The Good, the Bad and the Uh. In the third one a schwa in a bandana steals all the vowels.',
      },
    ],
    vitals: [
      { label: 'Role', value: 'Creative direction' },
      { label: 'Stack', value: 'Claude Code, Fable 5.2, Chimera' },
      { label: 'Status', value: 'Three shorts' },
    ],
    links: [
      { label: 'Read the newsletter', href: cowboys.story },
      { label: 'Chimera on GitHub', href: 'https://github.com/jamesondh/chimera-vocal-synth' },
    ],
  },
  {
    id: 'kingoftheprompts',
    tag: 'Solo project · Live game show',
    name: 'King of the Prompts',
    tagline: 'You’ve got thirty seconds. Everybody can see you typing.',
    sections: [
      {
        heading: 'The game',
        text: 'You and another player get the same cue from a stack of 500. Each of you has to come up with a prompt for a five-second AI movie before the clock runs out.',
      },
      {
        heading: 'Who wins',
        text: 'We play the two movies and the crowd votes. Win two rounds and you take the match. The winner stays on. If nobody else is around, you can play the House, an AI that studies what the crowd liked.',
      },
      {
        heading: 'The part I got carried away with',
        text: 'I described the whole thing to Astra, including live chat and a way to sell fake ads, and went to walk the dog. Five days after I wrote up the idea, the game was live. I’d even made commercials to run between matches.',
      },
    ],
    quote: 'The film is not the show. The show is a person trying to type a good idea in thirty seconds while everyone watches.',
    image: '/kotp-screenshot.jpg',
    imageAlt: 'A finished King of the Prompts match: two AI films side by side, gavin beat The House two rounds to none, and a card reads You won. Defend your crown.',
    vitals: [
      { label: 'Role', value: 'Solo build' },
      { label: 'Stack', value: 'Next.js, WebSockets, fal video models' },
      { label: 'Status', value: 'Live, in open play' },
    ],
    links: [{ label: 'Play King of the Prompts', href: 'https://kingoftheprompts.com' }],
  },
  {
    id: 'figmoss',
    tag: 'Showrunner · Animation',
    name: 'Fig & Moss',
    tagline: 'Somehow Fig and a tardigrade ended up with seven shows.',
    sections: [
      {
        heading: 'Fig',
        text: 'I named my Claude Code agent Fig. I gave him a memory, a bunch of jobs and (I know how this sounds) a body in the videos he makes.',
      },
      {
        heading: 'Moss',
        text: 'Moss is the little green tardigrade on the couch. I remember trying to describe Fig on the podcast and catching myself thinking of “it” as a “him.” Some part of me has decided Fig & Moss are little guys now.',
      },
      {
        heading: 'Who makes the shows?',
        text: 'Fig writes the scripts, builds the scenes in Three.js, composes the music and renders the episodes. I give notes and decide what makes the cut. I also click “yes” a lot.',
      },
    ],
    quote: 'It’s like running a writers’ room, except the whole room is one AI.',
    image: '/figmoss-screenshot.jpg',
    imageAlt: 'Fig, a small figure with a gold fig-leaf head, sits on a green couch beside Moss, a green tardigrade',
    vitals: [
      { label: 'Role', value: 'Showrunner' },
      { label: 'Stack', value: 'Three.js, AI-written scripts & score' },
      { label: 'Status', value: 'Ongoing' },
    ],
    links: [{ label: 'Visit Fig & Moss', href: 'https://figandmoss.tv' }],
  },
  {
    id: 'fishbowl',
    tag: 'Solo project · Open source',
    name: 'The Fishbowl',
    tagline: 'What would four AI panelists make of your pitch?',
    sections: [
      {
        heading: 'Before you send it out',
        text: 'There’s a point in writing a pitch where I’d love to know what somebody thinks of it, but I’m not quite ready to send it to anybody I know.',
      },
      {
        heading: 'In the room',
        text: 'Pick four AI panelists and give them anything from a sentence to your entire pitch deck. They’ll debate it live. I built them a little pixel-art conference room in PixiJS so you can watch.',
      },
      {
        heading: 'Try it',
        text: 'I built The Fishbowl with AI coding agents and put the code on GitHub. It’s free. You can run your own panel with your own API key.',
      },
    ],
    image: '/fishbowl-screenshot.jpg',
    imageAlt: 'A Fishbowl session: four pixel-art AI panelists debating an idea around a roundtable',
    vitals: [
      { label: 'Role', value: 'Solo build' },
      { label: 'Stack', value: 'PixiJS, AI coding agents' },
      { label: 'Status', value: 'Live, open source' },
    ],
    links: [
      { label: 'Try The Fishbowl', href: 'https://fishbowl.show' },
      { label: 'Code on GitHub', href: 'https://github.com/gavinpurcell/the-fishbowl' },
    ],
  },
  {
    id: 'andthen',
    tag: 'Co-founder · a16z Speedrun',
    name: 'AndThen',
    tagline: 'You can talk to the characters in the story.',
    sections: [
      {
        heading: 'How it works',
        text: 'You know when you’re listening to a story and you want to interrupt somebody? In AndThen you can. What you say changes where the story goes.',
      },
      {
        heading: 'Behind the scenes',
        text: 'People write the stories. We built a way for several AI characters to carry on a conversation with you, and with each other, as you listen. You do the whole thing with your voice.',
      },
      {
        heading: 'The trailer',
        text: 'We got backing from a16z Speedrun. To explain what we’d built, we made a launch trailer where we swapped our own faces into a bunch of famous viral tech videos.',
      },
    ],
    image: 'https://img.youtube.com/vi/VuPIJKa-_Ow/hqdefault.jpg',
    imageAlt: 'Still from the AndThen launch trailer',
    vitals: [
      { label: 'Role', value: 'Co-Founder' },
      { label: 'Stack', value: 'Custom AI pipeline, voice control' },
      { label: 'Status', value: 'Backed by a16z Speedrun' },
    ],
    links: [{ label: 'Try AndThen', href: 'https://andthen.chat' }],
  },
];

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: 'Work | Gavin Purcell, Creative Technologist',
  url: 'https://gavinpurcell.com/work',
  about: { '@type': 'Person', name: 'Gavin Purcell' },
  mainEntity: caseStudies.map((c) => ({
    '@type': 'CreativeWork',
    name: c.name,
    description: c.tagline,
    url: new URL(c.film ? '/work#' + c.id : c.links[0].href, 'https://gavinpurcell.com').href,
    creator: { '@type': 'Person', name: 'Gavin Purcell' },
  })),
};

// The same loops the homepage prints, keyed by case study.
const media = {
  thelastinvention: { video: '/loops/imogen.mp4', poster: '/loops/imogen.jpg', focusY: 0.3 },
  kingoftheprompts: { video: '/loops/kotp.mp4', poster: '/loops/kotp.jpg' },
  figmoss: { video: '/loops/figmoss.mp4', poster: '/loops/figmoss.jpg' },
  // A still, shown at its own shape so the speech bubble and name tags are whole.
  fishbowl: { image: '/fishbowl-screenshot.jpg', gamma: 1.1, aspect: '1200 / 605' },
  andthen: { video: '/loops/andthen.mp4', poster: '/loops/andthen.jpg' },
};

const isInternal = (href) => href.startsWith('/');
const linkProps = (href) => (isInternal(href) ? {} : { target: '_blank', rel: 'noopener noreferrer' });

function CaseStudy({ study }) {
  const [active, setActive] = useState(false);
  const plate = media[study.id] || { image: study.image, gamma: 1.1 };
  return (
    <article id={study.id} className="study">
      <div
        className="study-top"
        onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(true)}
        onPointerLeave={() => setActive(false)}
      >
        {study.film ? (
          <FilmPlate film={study.film} active={active} className="study-picture" />
        ) : (
          <a href={study.links[0].href} {...linkProps(study.links[0].href)} className="study-picture" tabIndex={-1} aria-hidden="true">
            <DitherPlate aspect="16 / 10" {...plate} alt={study.imageAlt} active={active} />
          </a>
        )}
        <div className="study-intro">
          <p className="study-tag">{study.tag}</p>
          <h2 className="study-name">{study.name}</h2>
          <p className="study-tagline">{study.tagline}</p>
          <dl className="study-vitals">
            {study.vitals.map((v) => (
              <div key={v.label}>
                <dt>{v.label}</dt>
                <dd>{v.value}</dd>
              </div>
            ))}
          </dl>
          <div className="study-links">
            {study.links.map((link) => (
              <a key={link.href} href={link.href} {...linkProps(link.href)}>
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="study-body">
        {study.sections.map(({ heading, text }) => (
          <div key={heading}>
            <h3>{heading}</h3>
            <p>{text}</p>
          </div>
        ))}
      </div>
      {study.quote && <blockquote className="study-lesson">{study.quote}</blockquote>}
    </article>
  );
}

export default function WorkPage() {
  return (
    <main id="main" className="page">
      <Helmet>
        <title>Work | Gavin Purcell, Creative Technologist</title>
        <meta
          name="description"
          content="Gavin Purcell on making the Imogen Ashby documentaries, The Singing Cowboy Heads, King of the Prompts, Fig & Moss, The Fishbowl and AndThen."
        />
        <link rel="canonical" href="https://gavinpurcell.com/work" />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <div className="page-inner work-inner">
        <h1 className="page-title">The work</h1>
        <hr className="page-rule" />

        <p className="page-lede">
          I made a game show where you watch people type. I also made a documentary
          where the host interviews me about making her.
        </p>

        <div className="work-list">
          {caseStudies.map((study) => (
            <CaseStudy key={study.id} study={study} />
          ))}
        </div>

        <div className="page-body work-credibility">
          <h2>AI For Humans</h2>
          <p>
            I get to show a lot of this stuff to Kevin Pereira on{' '}
            <a href="https://aiforhumans.show" target="_blank" rel="noopener noreferrer">
              AI For Humans
            </a>. We do the show every Wednesday and Friday.
          </p>
        </div>

        <p className="page-meta">
          Working on something I might be able to help with?{' '}
          <Link to="/contact">Get in touch</Link>, or see{' '}
          <a href="/#consulting">how we could work together</a>.
        </p>
      </div>
    </main>
  );
}
