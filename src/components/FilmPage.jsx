import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { films } from '../content/films';
import './Page.css';
import './FilmPage.css';

const transcripts = import.meta.glob('../content/transcripts/*.txt', { eager: true, query: '?raw', import: 'default' });

function BehindTheScenes({ slug }) {
  if (slug === 'do-i-feel-anything') return (
    <>
      <h2>How it got made</h2>
      <p>
        In the first film I could give Imogen notes without having to appear on camera.
        For the second one, we turned the interview around. Fig came up with the questions
        and I answered them. The interview was assembled in the edit, so the timing of
        each pause became part of the conversation.
      </p>
      <p>
        The film also shows some of the Imogens we didn’t use. Pick a different take
        and you get a slightly different person. That’s an odd thing to have to think
        about when the film is asking whether she feels anything.
      </p>
      <p><Link to="/blog/claude-sent-the-cops-a-fake-murder-tip">Read the production notes from the week we released it</Link>.</p>
    </>
  );
  if (slug === 'what-do-you-want-to-be') return (
    <>
      <h2>One school year</h2>
      <p>
        We gave Imogen one student to follow. Jamie and her family are fictional.
        The research Imogen looks at along the way includes a high school math study
        in Turkey and a tutoring program in Nigeria. Watch what happens when the
        student has to do the next problem alone.
      </p>
      <h2>How it got made</h2>
      <p>
        Fig wrote the script, planned each shot and cut the film in code. We used
        Seedance on Runway to create Jamie, her family and Imogen one shot at a time.
        The school calendar gave us a way to return to the same kid as the question
        grew from who wrote her essay to what kind of work she might do in 2040.
      </p>
      <p><Link to="/blog/is-this-the-ai-bubble-finally-popping">Read the newsletter that introduced the film</Link>.</p>
    </>
  );
  return (
    <>
      <h2>What it is</h2>
      <p>
        Five questions everyone is asking about AI, answered by someone who would know. What
        actually is it, and what do people mean by superintelligence? Is it coming for your
        job? What happens inside the data center when you ask it something? What if it all
        goes right? And in a world of AI actors and deepfakes, can you trust anything it tells
        you? It started as five short films and became one long cut with a cold open, a host,
        and a point of view.
      </p>

      <h2>How it got made</h2>
      <p>
        <strong>Fig</strong> is the AI agent I work with every day (it runs on Claude Opus
        5.5). Fig wrote the scripts, designed the host, directed every shot by prompt, checked
        every line by ear with two speech-recognition passes, cut the film in code, and built
        the graphics and the credits. Every shot, every performance, and every word of
        Imogen&rsquo;s voice was generated with <strong>Seedance 2.5 on Runway</strong>. The
        score is Lyria 3, the stills and set references are Nano Banana Pro, and the graphics
        are HyperFrames. It took four days, Thursday evening to Sunday night.
      </p>

      <h2>What &ldquo;mostly autonomous&rdquo; means</h2>
      <p>
        My job was the one I did for twenty years: showrunner. I wrote the brief, watched every
        cut, and gave notes. Imogen needed a lot more personality. Two close-ups were
        ping-ponging. A word was mispronounced. Fig did the making, I did the deciding, and
        the gap between those two jobs is the most interesting thing I learned. The tools can
        make almost anything now. Knowing what&rsquo;s good is still the work.
      </p>

      <h2>The lesson</h2>
      <p>
        Consistency is the whole game. One believable host across 137 lines and four days of
        generation is what makes it read as television instead of a demo.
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
            ask about <Link to="/speaking">a talk on making this series</Link>.
          </p>
        </div>
      </div>
    </main>
  );
}
