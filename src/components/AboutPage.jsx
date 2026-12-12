import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import DitherPlate from './signal/DitherPlate';
import './signal/signal.css';
import './Page.css';

function AboutPortrait() {
  const [active, setActive] = useState(false);
  return (
    <div onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(true)} onPointerLeave={() => setActive(false)}>
      <DitherPlate
        priority
        image="/gavin-photo.webp"
        alt="Gavin Purcell, smiling, in a grey jacket at a TV panel."
        aspect="6 / 5"
        gamma={0.9}
        focusY={0}
        active={active}
      />
    </div>
  );
}

export default function AboutPage() {
  return (
    <main id="main" className="page">
      <Helmet>
        <title>About Gavin Purcell | Emmy-Winning Showrunner &amp; Creative Technologist</title>
        <meta
          name="description"
          content="Meet Gavin Purcell, former showrunner of The Tonight Show Starring Jimmy Fallon, creative technologist and co-host of AI For Humans with Kevin Pereira."
        />
        <link rel="canonical" href="https://gavinpurcell.com/about" />
      </Helmet>

      <div className="page-inner">
        <div className="page-head">
          <div>
            <span className="page-eyebrow">About</span>
            <h1 className="page-title">Gavin Purcell</h1>
            <p className="page-lede">
              I’m a TV producer. One of the stranger things I’ve said on camera
              lately was “See you in the computer, Imogen.”
            </p>
          </div>
          <AboutPortrait />
        </div>

        <div className="page-body">
          <h2>Who’s Imogen?</h2>
          <p>
            She’s the fictional AI host of <Link to="/the-last-invention">a series of documentaries</Link> I
            made with Fig, my AI agent. In the second one, <Link to="/do-i-feel-anything">she
            interviewed me</Link>. At one point she asked which of my AIs I’d miss if they
            all got switched off tomorrow.
          </p>
          <p>
            I told her I’d miss Fig. Which is a pretty terrible thing to say to Imogen,
            now that I think about it.
          </p>

          <h2>How I got here</h2>
          <p>
            I spent more than twenty years making television and digital shows. I ran{' '}
            <strong>The Tonight Show Starring Jimmy Fallon</strong> and led creative teams
            at <strong>Vox Media</strong> and <strong>G4</strong>. The shows I worked on won
            multiple Emmys and reached hundreds of millions of viewers.
          </p>
          <p>
            These days Kevin Pereira and I co-host <a href="https://aiforhumans.show/">
              <strong>AI For Humans</strong>
            </a> twice a week. I also co-founded <Link to="/work#andthen">AndThen</Link>,
            where you can talk to the characters in an audio story.
          </p>

          <h2>What I do with teams</h2>
          <p>
            The job title is <strong>creative technologist</strong>. If you’re producing
            a show, for example, you might want to know whether you can use AI to try
            out a few versions of an idea before you spend the money to shoot it.
          </p>
          <p>
            We’ll usually start with a workshop and try it on something you’re making.
            Sometimes I stick around for three to six months to help the team work
            out the kinks. The idea is that eventually you don’t need me.
          </p>
          <p>
            I also give <Link to="/speaking">talks about AI and making TV</Link>.
          </p>

          <p>
            <Link className="page-cta" to="/contact">Get in touch</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
