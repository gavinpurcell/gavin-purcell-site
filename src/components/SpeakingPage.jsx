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
            documentaries with a host who doesn’t exist.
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
            This one’s for the person in your office who tries every new AI tool
            and the person sitting next to them who would very much like to
            change the subject.
          </p>
          <p>
            We take a demo that looks amazing and try it a second time with
            different material. How much time did it save? OK, now count the time
            you spent fixing what it got wrong.
          </p>
        </div>

        <h2>The AI-Native Studio</h2>
        <div>
          <h3>How Creative Teams Will Work in 2027</h3>
          <p>
            What kind of note do you give a person who doesn’t exist?
          </p>
          <p>
            In Imogen’s case, she needed a lot more personality. She’s the host of{' '}
            <Link to="/the-last-invention">The Last Invention</Link>, a 27-minute
            documentary I made with my AI agent, Fig. I walk producers through those
            four days, from the prompt I gave Fig on Thursday evening to the cut
            we had on Sunday night.
          </p>
        </div>

        <h2>Past talks</h2>
        <div>
          <p>
            <a href="https://banffmediafestival.playbackonline.ca/2025/sessions/73403/gettothegood/">
              Banff World Media Festival, 2025
            </a>
            <br />
            Kevin Pereira and I showed how to try out a show idea with AI before
            spending the money to produce it.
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
            Send me the date, location and who’s coming. I’ll reply within two business days.
          </p>
          <BookingLink />
        </div>
      </div>
    </main>
  );
}
