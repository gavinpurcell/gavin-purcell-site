import { useState } from 'react';
import './FAQ.css';

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      question: 'What can I hire you for?',
      answer: 'I teach AI workshops, advise media teams and give talks. If you’ve got something weirder in mind, I’d love to hear about it.',
    },
    {
      question: 'How much does it cost to work with you?',
      answer: 'I price workshops, talks and longer projects separately. Pick a rough budget on the form and I’ll tell you what I can do for it. You’re not committing to anything.',
    },
    {
      question: 'What does running a TV show have to do with AI consulting?',
      answer: 'When I see an amazing AI video, I want to know how many tries it took. And if I give you a note, can you change just that one thing without screwing up the part I liked? That second question comes up a LOT in production.',
    },
    {
      question: 'Where do we start?',
      answer: 'Tell me what you’re making and show me the part that’s driving you nuts. That usually tells us pretty quickly whether a workshop will do it or you need me around a little longer.',
    },
    {
      question: 'Do you speak at company offsites?',
      answer: 'Yes. I do team offsites and company events as well as conference keynotes and panels. Send me the date, where it’s happening and who’ll be there.',
    },
    {
      question: 'What kinds of teams have you worked with?',
      answer: 'I’ve worked in network television, streaming, digital media, gaming and podcasting. I ran The Tonight Show Starring Jimmy Fallon and led creative teams at Vox Media and G4. My clients have ranged from early-stage startups to Fortune 500 companies.',
    },
  ];

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="faq-section">
      <h3 className="faq-title">The practical questions</h3>

      <div className="faq-list">
        {faqs.map((faq, index) => (
          <div key={index} className="faq-item">
            <h4 className="faq-heading">
              <button
                className={`faq-question ${openIndex === index ? 'active' : ''}`}
                onClick={() => toggleFAQ(index)}
                aria-expanded={openIndex === index}
                aria-controls={`faq-answer-${index}`}
              >
                <span className="faq-question-text">{faq.question}</span>
                <span className="faq-icon" aria-hidden="true">{openIndex === index ? '−' : '+'}</span>
              </button>
            </h4>

            {/* The answer stays mounted whether or not the item is open. It used
                to be conditionally rendered, which meant the text did not exist in
                the DOM until someone clicked, so it never reached the prerendered
                HTML and no crawler or AI search system could read it. These
                answers are the most citation-worthy copy on the site. Collapsing
                is now purely visual: a CSS grid row that goes from 0fr to 1fr. */}
            <div
              className={`faq-answer ${openIndex === index ? 'is-open' : ''}`}
              id={`faq-answer-${index}`}
              inert={openIndex !== index}
            >
              <div className="faq-answer-content">
                <p>{faq.answer}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
