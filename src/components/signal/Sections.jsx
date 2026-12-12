import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import FAQ from '../FAQ';
import IntakeForm from '../IntakeForm';
import { formatDate, plainExcerpt, posts as allPosts } from '../../content/posts';
import latestEpisode from '../../data/latest-episode.json';
import DitherPlate from './DitherPlate';
import VideoFacade from './VideoFacade';

/* ------------------------------------------------------------------ */

const facts = [
  { what: 'The Tonight Show Starring Jimmy Fallon', role: 'Showrunner. Emmy winner.' },
  { what: 'AI For Humans', role: 'Co-host with Kevin Pereira, twice a week.' },
  { what: 'AndThen', role: 'Co-founder. Interactive audio, backed by a16z Speedrun.' },
  { what: 'Vox Media and G4', role: 'Led creative teams across TV and digital.' },
  { what: '100M+ viewers', role: 'Reached across platforms over twenty years.' },
];

export function Intro() {
  return (
    <section id="about" className="section-block intro">
      <p className="intro-lede">
        I've spent twenty years making things people watch, from network television to
        digital media to podcasting. These days I build with AI every day, and help
        creative teams do the same without the hype.
        <Link to="/about" className="intro-more">The longer version</Link>
      </p>
      <dl className="facts">
        {facts.map((f) => (
          <div key={f.what} className="fact">
            <dt>{f.what}</dt>
            <dd>{f.role}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* ------------------------------------------------------------------ */

// Baked in at build time by scripts/fetch-latest-episode.mjs; the live
// /api/latest-episode check below only upgrades it if something newer is out.
const FALLBACK_EPISODE_ID = latestEpisode.videoId;

export function AIForHumansBlock() {
  const [email, setEmail] = useState('');
  const [videoId, setVideoId] = useState(FALLBACK_EPISODE_ID);
  const [episodeTitle, setEpisodeTitle] = useState(latestEpisode.title);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/latest-episode')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.videoId) {
          setVideoId(data.videoId);
          setEpisodeTitle(data.title || (data.videoId === latestEpisode.videoId ? latestEpisode.title : ''));
        }
      })
      .catch(() => {}); // keep fallback
    return () => {
      cancelled = true;
    };
  }, []);

  const subscribe = (e) => {
    e.preventDefault();
    if (!email) return;
    window.open(
      `https://magic.beehiiv.com/v1/49f89fc8-db2d-413c-9350-0f92f8b7db32?email=${encodeURIComponent(email)}`,
      '_blank'
    );
    setEmail('');
  };

  return (
    <section id="aifh" className="section-block aifh">
      <div className="block-head">
        <h2 className="block-title">AI For Humans</h2>
        <p className="block-note">New episodes every Wednesday and Friday.</p>
      </div>
      <div className="aifh-grid">
        <div>
          <VideoFacade key={videoId} videoId={videoId} title={episodeTitle} />
          {episodeTitle && (
            <p className="episode-title">Latest: {episodeTitle}</p>
          )}
        </div>
        <div className="aifh-side">
          <p className="aifh-copy">
            Co-hosted with Kevin Pereira, AI For Humans is a twice-weekly guide to understanding
            artificial intelligence. We cut through the hype, explain the tech, and focus on what
            actually matters: making AI accessible, entertaining, and useful for everyone.
          </p>
          <blockquote className="aifh-quote">
            <p>“Hands-down the best pure AI podcast for everyday users.”</p>
            <cite>W. Nutt, Apple Podcasts review</cite>
          </blockquote>
          <ul className="listen">
            <li><a href="https://www.youtube.com/@AIForHumansShow" target="_blank" rel="noopener noreferrer">YouTube</a></li>
            <li><a href="https://podcasts.apple.com/us/podcast/ai-for-humans-making-artificial-intelligence-fun-practical/id1682409647" target="_blank" rel="noopener noreferrer">Apple Podcasts</a></li>
            <li><a href="https://open.spotify.com/show/5FId0qPP5SldltQTgVFTxq?si=15bcf12a853f48f7" target="_blank" rel="noopener noreferrer">Spotify</a></li>
            <li><a href="https://aiforhumans.show" target="_blank" rel="noopener noreferrer">aiforhumans.show</a></li>
          </ul>
          <form className="newsletter" onSubmit={subscribe}>
            <label htmlFor="aifh-email">The weekly newsletter</label>
            <div className="newsletter-row">
              <input
                id="aifh-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <button type="submit" className="btn">Subscribe</button>
            </div>
            <a href="https://aiforhumans.beehiiv.com/" target="_blank" rel="noopener noreferrer" className="newsletter-archive">
              Read past issues
            </a>
          </form>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

const shortDate = (iso) => formatDate(iso, 'short');

export function Writing() {
  const [latest, ...rest] = allPosts.slice(0, 5);
  const [active, setActive] = useState(false);

  return (
    <section id="latest-post" className="section-block writing">
      <div className="block-head">
        <h2 className="block-title">Writing</h2>
        <p className="block-note">Field notes on new models and tools. <Link to="/blog">All posts</Link></p>
      </div>
      <div className="writing-grid">
        <article
          className="post-lead"
          onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(true)}
          onPointerLeave={() => setActive(false)}
          onFocus={() => setActive(true)}
          onBlur={() => setActive(false)}
        >
          {latest.featuredImage && (
            <Link to={`/blog/${latest.slug}`} tabIndex={-1} aria-hidden="true">
              <DitherPlate image={latest.featuredImage} aspect="3 / 2" gamma={1} active={active} />
            </Link>
          )}
          <time dateTime={latest.date}>{shortDate(latest.date)}</time>
          <h3 className="post-lead-title">
            <Link to={`/blog/${latest.slug}`}>{latest.title}</Link>
          </h3>
          <p className="post-lead-excerpt">{plainExcerpt(latest)}</p>
        </article>
        <ul className="post-list">
          {rest.map((p) => (
            <li key={p.slug}>
              <Link to={`/blog/${p.slug}`}>
                <time dateTime={p.date}>{shortDate(p.date)}</time>
                <span className="post-title">{p.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

const offers = [
  {
    kind: 'Workshop',
    title: 'The AI Jumpstart',
    description:
      'A half-day or full-day working session for creative and media teams. Not a lecture: your team leaves with working AI workflows built on your actual projects.',
    includes: [
      "Hands-on with your team's real work",
      'Tool stack recommendations you can defend',
      'Workflows your team keeps using Monday',
      'Follow-up playbook',
    ],
  },
  {
    kind: 'Ongoing advisory',
    title: 'Fractional Creative Technologist',
    description:
      'Senior AI leadership for your creative org without the full-time hire. Usually three to six months of recurring working sessions where we ship real workflows, not decks. A few teams at a time.',
    includes: [
      'Monthly strategy and roadmap sessions',
      'Tool and vendor evaluation',
      'Team upskilling plan',
      'Direct line to me between sessions',
    ],
  },
  {
    kind: 'On stage',
    title: 'Keynotes and speaking',
    href: '/speaking',
    description: 'Two decades of TV plus daily hands-on AI, on your stage. Funny, practical, zero hype.',
    includes: [
      'AI for Actual Humans: What’s Real, What’s Hype, and What to Do About It',
      'The AI-Native Studio: How Creative Teams Will Work in 2027',
      'Custom talks built for your audience',
    ],
  },
];

export function Consulting() {
  return (
    <section id="consulting" className="section-block consulting">
      <h2 className="consult-title">Your AI strategy needs a showrunner.</h2>
      <p className="consult-sub">
        I work with media companies, entertainment brands, and creative teams that know AI
        matters and want someone who has actually shipped with it. Three ways in.
      </p>
      <div className="offers">
        {offers.map((o) => (
          <article key={o.title} className="offer">
            <p className="offer-kind">{o.kind}</p>
            <h3 className="offer-title">{o.title}</h3>
            <div className="offer-body">
              <p className="offer-desc">
                {o.description}
                {o.href && <> <Link className="intro-more" to={o.href}>See talks and check availability</Link></>}
              </p>
              <ul className="offer-list">
                {o.includes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
      <a href="#contact" className="btn btn-large offers-cta">Tell me what you're working on</a>
      <div className="faq-wrap">
        <FAQ />
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section id="contact" className="contact">
      <div className="contact-inner">
        <div className="contact-intro">
          <h2 className="contact-title">Tell me what you're working on.</h2>
          <p>
            A few sentences is plenty. The budget question just helps me point you at the
            right offer.
          </p>
          <a className="contact-email" href="mailto:gavin@gavinpurcell.com">gavin@gavinpurcell.com</a>
        </div>
        <IntakeForm />
      </div>
    </section>
  );
}
