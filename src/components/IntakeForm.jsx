import { useEffect, useRef, useState } from 'react';
import { track } from '@vercel/analytics';
import './IntakeForm.css';

const FORM_ENDPOINT = 'https://formspree.io/p/3037991238692241264/f/intake';

const SPEAKING = 'Keynote or speaking';
const INTERESTS = [
  'AI Jumpstart workshop',
  'Fractional Creative Technologist (ongoing advisory)',
  SPEAKING,
  'Something else',
];

const BUDGETS = ['Under $10k', '$10k to $25k', '$25k to $50k', '$50k+', 'Not sure yet'];

export default function IntakeForm({ speaking = false }) {
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const confirmation = useRef(null);

  useEffect(() => {
    if (status === 'sent') confirmation.current?.focus();
  }, [status]);

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus('sending');
    try {
      const res = await fetch(e.currentTarget.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(e.currentTarget),
      });
      if (!res.ok) {
        setStatus('error');
        return;
      }
    } catch {
      setStatus('error');
      return;
    }
    // Only count confirmed deliveries. Form data goes exclusively to Formspree.
    setStatus('sent');
    track('Inquiry sent');
  }

  if (status === 'sent') {
    return (
      <div className="intake-sent" ref={confirmation} tabIndex={-1} role="status">
        <p><strong>Got it.</strong> I read every inquiry myself and reply within two business days.</p>
      </div>
    );
  }

  return (
    <form className="intake-form" action={FORM_ENDPOINT} method="post" onSubmit={handleSubmit} aria-busy={status === 'sending'}>
      <div className="intake-row">
        <label className="intake-field">
          <span>Name</span>
          <input name="name" type="text" required autoComplete="name" />
        </label>
        <label className="intake-field">
          <span>Email</span>
          <input name="email" type="email" required autoComplete="email" />
        </label>
      </div>
      <div className="intake-row">
        <label className="intake-field">
          <span>Company (optional)</span>
          <input name="company" type="text" autoComplete="organization" />
        </label>
        <label className="intake-field">
          <span>What do you need?</span>
          <select name="interest" required defaultValue={speaking ? SPEAKING : ''}>
            <option value="">Pick one</option>
            {INTERESTS.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="intake-field">
        <span>Budget range</span>
        <select name="budget" required defaultValue="">
          <option value="">Pick one</option>
          {BUDGETS.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      </label>
      <label className="intake-field">
        <span>What are you trying to do?</span>
        <textarea
          name="message"
          rows={4}
          required
          placeholder="A couple of sentences is plenty."
        />
      </label>
      {status === 'error' && (
        <p className="intake-error" role="alert">
          That didn't send. Try again, or email{' '}
          <a href="mailto:gavin@gavinpurcell.com">gavin@gavinpurcell.com</a> directly.
        </p>
      )}
      <button type="submit" className="btn btn-large intake-submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : 'Send it'}
      </button>
      <p className="intake-alt">
        I read every inquiry myself and reply within two business days. Prefer email?{' '}
        <a href="mailto:gavin@gavinpurcell.com">gavin@gavinpurcell.com</a>
      </p>
    </form>
  );
}
