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
          content="Contact Gavin Purcell about AI strategy consulting, hands-on AI workshops, fractional creative technologist engagements, and keynote speaking for media and entertainment teams."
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
            : 'The form below goes straight to my inbox. Tell me a little about your project so I can give you a useful answer.'}
        </p>

        <div className="page-body">
          <div className="page-card">
            <h2>{speaking ? 'Check availability' : 'Start a project'}</h2>
            <p>
              {speaking
                ? 'What would you like the audience to leave knowing how to do? A rough idea is plenty.'
                : 'Tell me what you’re trying to do, who’s on the team and your rough budget. If you’re still figuring out the budget, choose “Not sure yet.”'}
            </p>
            <IntakeForm speaking={speaking} />
          </div>

          <h2>Email</h2>
          <p>
            For anything that does not fit a form, including press, podcast bookings, and
            questions about something I have written, email{' '}
            <a href="mailto:gavin@gavinpurcell.com">gavin@gavinpurcell.com</a>. I read
            everything, and I answer most things, though it can take a few days when a project
            is in production.
          </p>

          <h2>What I take on</h2>
          <ul>
            <li>
              <strong>AI strategy advisory.</strong> Three to six month fractional engagements
              with media, entertainment, and creative organizations.
            </li>
            <li>
              <strong>Hands-on workshops.</strong> A working session that gets a real team using
              real tools on their own real projects, not a lecture.
            </li>
            <li>
              <strong>Keynotes and panels.</strong> Talks on how AI is changing media and what
              creative teams can do with it. <Link to="/speaking">See my talks and speaker bio</Link>.
            </li>
            <li>
              <strong>Press and interviews.</strong> Commentary on AI, media, and the creative
              industries.
            </li>
          </ul>

          <h2>What I am not the right call for</h2>
          <p>
            I am not a fit for pure engineering staffing, for building a model from scratch, or
            for AI work with no creative or editorial component. If that is what you need, say
            so in the form and I will point you somewhere better rather than waste your time.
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
