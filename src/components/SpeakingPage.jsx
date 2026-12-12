import { useState } from 'react';
import { track } from '@vercel/analytics';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import bio from '/speaking/gavin-purcell-bio.txt?raw';
import DitherPlate from './signal/DitherPlate';
import './signal/signal.css';
import './Page.css';
import './SpeakingPage.css';

function BookingLink() {
  return (
    <p>
      <Link to="/contact?interest=speaking" className="page-cta" onClick={() => track('Check availability')}>
        Check availability
      </Link>
    </p>
  );
}

function Interview() {
  const [active, setActive] = useState(false);
  return (
    <figure
      className="speaking-sample"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(true)}
      onPointerLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
    >
      <DitherPlate priority image="/gavin-photo.webp" alt="Gavin Purcell" aspect="910 / 762" gamma={0.9} active={active} />
      <figcaption>
        <p className="speaking-caption">
          <a href="https://www.youtube.com/watch?v=MTfgiRaPX0s&t=1828s" target="_blank" rel="noopener noreferrer">
            Watch the aiEDU interview
          </a>{' '}
          <span>AI in entertainment · Starts at 30:28</span>
        </p>
      </figcaption>
    </figure>
  );
}

export default function SpeakingPage() {
  return (
    <main id="main" className="page speaking">
      <Helmet>
        <title>Gavin Purcell | AI Keynote Speaker for Media &amp; Entertainment</title>
        <meta
          name="description"
          content="Book Gavin Purcell, former Tonight Show showrunner and AI For Humans co-host, for an AI keynote or panel. See his talks, watch an interview and check availability."
        />
        <link rel="canonical" href="https://gavinpurcell.com/speaking" />
      </Helmet>

      <div className="page-head">
        <div>
          <span className="page-eyebrow">Gavin Purcell · Speaking</span>
          <h1 className="page-title">AI keynotes</h1>
          <p className="page-lede">
            I used to run <em>The Tonight Show Starring Jimmy Fallon</em>. Now I make
            documentaries with a host who doesn’t exist. I show creative teams what
            worked, what went sideways and what I’d try next.
          </p>
          <BookingLink />
        </div>
        <Interview />
      </div>

      <div className="page-body">
        <h2>AI for Actual Humans</h2>
        <div>
          <h3>What’s Real, What’s Hype, and What to Do About It</h3>
          <p>
            For a conference audience with everyone from daily AI users to people who
            would very much like to change the subject. I take an impressive demo and
            ask what happens the second time you try it, on a deadline, with your own material.
          </p>
          <p>
            You’ll leave with a way to test one task from your own job, compare the
            result with how you do it today and count the time you spend fixing mistakes.
          </p>
        </div>

        <h2>The AI-Native Studio</h2>
        <div>
          <h3>How Creative Teams Will Work in 2027</h3>
          <p>
            For producers, studio leaders and creative teams. I walk through the four
            days it took to make <Link to="/the-last-invention">The Last Invention</Link>,
            a 27-minute documentary with an AI host. At one point she needed a little
            more personality. What kind of note do you give a person who doesn’t exist?
          </p>
          <p>
            You’ll learn how to break a production into jobs an AI can do, decide
            where a human should review the work and write notes that make the next cut better.
          </p>
        </div>

        <h2>Past talks</h2>
        <div>
          <p>
            <a href="https://banffmediafestival.playbackonline.ca/2025/sessions/73403/gettothegood/">
              Banff World Media Festival, 2025
            </a>
            <br />
            Kevin Pereira and I showed how to use AI to test a creative idea before
            committing to a full production.
          </p>
          <p>
            <a href="https://global.natpe.com/2025/sessions/73340/whileyouwerewatching/">
              NATPE Global, 2025
            </a>
            <br />
            I had 20 slides and 20 seconds per slide to explain how a tiny studio could
            use AI to develop and test new shows.
          </p>
        </div>

        <h2>For event organizers</h2>
        <div>
          <p>{bio.trim()}</p>
          <p className="speaking-downloads">
            <a href="/speaking/gavin-purcell-bio.txt" download>Download bio (TXT)</a>
            <a href="/gavinpurcellheadshot.jpeg" download="Gavin-Purcell.jpg">Download headshot (JPG)</a>
          </p>
        </div>

        <h2>Book a talk</h2>
        <div>
          <p>
            I tailor keynotes and panels to your audience. Send me the date, location and
            who’s coming. I’ll reply within two business days.
          </p>
          <BookingLink />
        </div>
      </div>
    </main>
  );
}
