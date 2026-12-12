import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { films } from '../content/films';
import './Page.css';
import './FilmPage.css';

const transcripts = import.meta.glob('../content/transcripts/*.txt', { eager: true, query: '?raw', import: 'default' });

function BehindTheScenes({ slug }) {
  if (slug === 'do-i-feel-anything') return (
    <>
      <h2>Imogen interviews me</h2>
      <p>
        Fig came up with the questions. I recorded my answers and then got
        follow-up questions based on what I’d said. We cut it all together
        afterward. As Imogen puts it, “The slight delay was 87 minutes.”
      </p>
      <p>
        One of the things she (it?) wanted to know was why I say please to an AI.
        Part of my answer was “I want to be the guy who says please in the AI
        training data.”
      </p>
      <h2>The other Imogens</h2>
      <p>
        You also get to see some of the Imogens we didn’t use. Pick a different take
        and you get a slightly different person.
      </p>
      <p><Link to="/blog/claude-sent-the-cops-a-fake-murder-tip">More on making the second film</Link></p>
    </>
  );
  if (slug === 'what-do-you-want-to-be') return (
    <>
      <h2>One school year</h2>
      <p>
        In September, Jamie’s teacher asks her what she wants to be when she
        grows up. She has until June to write the essay. The AI helping her
        cheat on her homework is also narrating the film.
      </p>
      <p>
        We made up Jamie and her family. The math study in Turkey and the
        after-school tutoring program in Nigeria both happened. If you’ve got
        a kid in school, I’d love to know how the dinner table test near the
        end of the film goes at your house.
      </p>
      <h2>How we got to cut six</h2>
      <p>
        Fig wrote the script and edited the film. We used Seedance on Runway and
        Nano Banana for the visuals. Two AI critics reviewed each cut before
        I got to it. I sent about five rounds of notes on this one and Fig
        went through the fixes one by one.
      </p>
      <p><Link to="/blog/is-this-the-ai-bubble-finally-popping">What I wrote the week we released it</Link></p>
    </>
  );
  return (
    <>
      <h2>The original assignment</h2>
      <p>
        I asked <strong>Fig</strong>, my Claude Code agent, for a five-minute
        explainer on superintelligence. I ended <Link to="/blog/claude-opus-5-5-has-taste">
          the prompt
        </Link> with “ask me any questions you have but good googly moogly impress me sir.”
      </p>
      <p>
        That was Thursday evening. By Sunday night we had five short films and
        a 27-minute cut with a cold open and a host named Dr Imogen Ashby.
      </p>

      <h2>What Fig did</h2>
      <p>
        Fig was running on Claude Opus 5.5. I connected it to Runway so it could
        generate the shots on its own. Fig wrote the scripts, designed Imogen,
        directed the shots and edited the whole thing in code. It even ran
        speech recognition twice on each line to check what came out of her mouth.
      </p>
      <p>
        We used <strong>Seedance 2.5 on Runway</strong> for the video and Imogen’s
        voice, Nano Banana Pro for stills and set references, Lyria 3 for the score
        and HyperFrames for the graphics and credits.
      </p>

      <h2>What I did</h2>
      <p>
        Pretty much my old job. I watched every cut and gave notes. Imogen needed
        a lot more personality. We were ping-ponging between two close-ups.
        She’d mispronounced a word.
      </p>
      <p>
        If you go back to fix that one word, you still
        need the woman saying it to look and sound like the woman you’ve been
        watching for the last ten minutes. Imogen had 137 lines.
      </p>
    </>
  );
}

function seconds(stamp) {
  const [m, s] = stamp.split(':').map(Number);
  return m * 60 + s;
}

export default function FilmPage({ film }) {
  const origin = 'https://gavinpurcell.com';
  const canonical = origin + '/' + film.slug;
  const watch = 'https://www.youtube.com/watch?v=' + film.id;
  const player = 'https://www.youtube-nocookie.com/embed/' + film.id;
  const transcript = transcripts['../content/transcripts/' + film.slug + '.txt'];
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'VideoObject',
    name: film.title, description: film.description,
    thumbnailUrl: [origin + film.image], uploadDate: film.uploadDate, duration: film.duration,
    embedUrl: player, url: canonical,
    creator: { '@id': origin + '/#person' },
  };
  return (
    <main id="main" className="page film">
      <Helmet>
        <title>{film.title} | {film.subtitle} | Gavin Purcell</title>
        <meta name="description" content={film.description} />
        <link rel="canonical" href={canonical} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>
      <div className="page-inner">
        <span className="page-eyebrow">Imogen Ashby · AI documentary · {film.minutes} minutes</span>
        <h1 className="page-title">{film.title}</h1>
        <hr className="page-rule" />
        <p className="page-lede">{film.intro}</p>
        <div className="page-film">
          <iframe title={'Watch ' + film.title} src={player} width="1280" height="720"
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
          <p><a href={watch}>Watch on YouTube</a> · <a href="#chapters">Chapters</a>
            {transcript && <> · <a href="#transcript">Transcript</a></>}
          </p>
        </div>
        <div className="page-body">
          <h2 id="chapters">Chapters</h2>
          <ul className="chapter-list">
            {film.chapters.map(([stamp, name]) => (
              <li key={stamp}>
                <a href={watch + '&t=' + seconds(stamp) + 's'}><span>{stamp}</span> {name}</a>
              </li>
            ))}
          </ul>
          <BehindTheScenes slug={film.slug} />
          {transcript && <>
            <h2 id="transcript">Transcript</h2>
            <details className="film-transcript">
              <summary>Read the transcript</summary>
              <p className="transcript-note">Transcribed from the film. Automated captions may contain errors.</p>
              {transcript.trim().split(/\n\n+/).map((section, i) => <p key={i}>{section}</p>)}
            </details>
          </>}
          <h2>More with Imogen</h2>
          <div className="film-row">
            {films.filter((other) => other.slug !== film.slug).map((other) => (
              <div key={other.slug}>
                <Link to={'/' + other.slug}>
                  <img src={other.image} loading="lazy" width="1280" height="720" alt="" />
                  <h3>{other.title}</h3>
                </Link>
                <p>{other.minutes} minutes</p>
              </div>
            ))}
          </div>
          <p className="page-meta">
            Dr Imogen Ashby is a fictional AI presenter. See <Link to="/work">more of my work</Link> or
            <Link to="/speaking">my talk about making this series</Link>.
          </p>
        </div>
      </div>
    </main>
  );
}
