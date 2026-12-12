import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import IntakeForm from './IntakeForm';
import './Page.css';

export default function ContactPage() {
  const [params] = useSearchParams();
  const speaking = params.get('interest') === 'speaking';

  return (
    <main id="main" className="page">
      <Helmet>
        <title>Contact Gavin Purcell | AI Consulting, Workshops &amp; Keynotes</title>
        <meta
          name="description"
          content="Contact Gavin Purcell about an AI workshop for your team, a consulting project, a keynote or an interview."
        />
        <link rel="canonical" href="https://gavinpurcell.com/contact" />
      </Helmet>

      <div className="page-inner">
        <span className="page-eyebrow">Contact</span>
        <h1 className="page-title">Get in touch</h1>
        <hr className="page-rule" />

        <p className="page-lede">
          {speaking
            ? 'Tell me your event date, location and who’s in the room. I’ll get back to you about availability and fees.'
            : 'This goes straight to my inbox. A couple of sentences is plenty.'}
        </p>

        <div className="page-body">
          <div className="page-card">
            <h2>{speaking ? 'Check availability' : 'Start a project'}</h2>
            <p>
              {speaking
                ? 'Is there a question about AI you keep hearing from people who’ll be there?'
                : 'What are you making and who’s working on it? If you don’t know the budget yet, pick “Not sure yet.”'}
            </p>
            <IntakeForm speaking={speaking} />
          </div>

          <h2>Email</h2>
          <p>
            For press, podcast bookings or a question about something I wrote, email{' '}
            <a href="mailto:gavin@gavinpurcell.com">gavin@gavinpurcell.com</a>.
            I read everything and answer most things, though it can take a few days
            when I’m in production.
          </p>

          <h2>What I take on</h2>
          <ul>
            <li>
              <strong>AI consulting.</strong> I work with media and entertainment teams,
              usually for three to six months at a time.
            </li>
            <li>
              <strong>Workshops.</strong> Bring something your team’s stuck on.
              We’ll spend a half day or a full day working on it together.
            </li>
            <li>
              <strong>Keynotes and panels.</strong> <Link to="/speaking">See my talks
              and grab my bio and headshot</Link>.
            </li>
            <li>
              <strong>Interviews.</strong> I’m happy to talk about what AI is doing to TV,
              film and the people who make both.
            </li>
          </ul>

          <h2>When to call someone else</h2>
          <p>
            If you need to train a model from scratch or hire a team of engineers,
            I’m the wrong guy. My part of this is the creative and editorial work.
            If you’re unsure, drop me a line and I’ll try to point you in the right direction.
          </p>

          <h2>Elsewhere</h2>
          <ul>
            <li>
              <strong>AI For Humans:</strong>{' '}
              <a href="https://www.youtube.com/@AIForHumansShow" target="_blank" rel="noopener noreferrer">
                youtube.com/@AIForHumansShow
              </a>
            </li>
            <li>
              <strong>Newsletter:</strong>{' '}
              <a href="https://aiforhumans.beehiiv.com/" target="_blank" rel="noopener noreferrer">
                aiforhumans.beehiiv.com
              </a>
            </li>
            <li>
              <strong>Writing:</strong> <a href="/blog">gavinpurcell.com/blog</a>
            </li>
          </ul>
        </div>
      </div>
    </main>
  );
}
