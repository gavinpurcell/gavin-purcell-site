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
        I’ve spent twenty years making things people watch. Lately that’s included
        three documentaries and, for reasons I can sort of explain,{' '}
        <Link className="intro-story" to="/#singing-cowboy-heads">
          four singing cowboy heads
        </Link>.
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
            Kevin Pereira and I try out new AI tools and get together twice a week
            to talk about what the hell just happened in AI.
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
        <p className="block-note">From my weekly AI For Humans newsletter. <Link to="/blog">All posts</Link></p>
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
      'Bring something you’re making. We’ll spend a half day or a full day trying AI on the part that’s giving you trouble.',
    includes: [
      'A chance to compare the results with how you do it now',
      'My take on which ones are worth paying for',
      'Written instructions so you can do it again without me',
    ],
  },
  {
    kind: 'Ongoing advisory',
    title: 'Fractional Creative Technologist',
    description:
      'I work with a few teams at a time, usually for three to six months. We pick one or two things that take forever to do and see where AI can help.',
    includes: [
      'Monthly working sessions',
      'Help choosing tools and training the people who’ll use them',
      'You can reach me directly between sessions',
    ],
  },
  {
    kind: 'On stage',
    title: 'Keynotes and speaking',
    href: '/speaking',
    description:
      'One of my talks is about the weekend I gave my AI agent nearly every job on a documentary and kept the showrunner job for myself.',
    includes: [
      'AI for Actual Humans: What’s Real, What’s Hype, and What to Do About It',
      'The AI-Native Studio: How Creative Teams Will Work in 2027',
    ],
  },
];

export function Consulting() {
  return (
    <section id="consulting" className="section-block consulting">
      <h2 className="consult-title">Your AI strategy needs a showrunner.</h2>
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
            A few sentences is plenty. Still figuring out the budget? Pick “Not sure yet.”
          </p>
          <a className="contact-email" href="mailto:gavin@gavinpurcell.com">gavin@gavinpurcell.com</a>
        </div>
        <IntakeForm />
      </div>
    </section>
  );
}
