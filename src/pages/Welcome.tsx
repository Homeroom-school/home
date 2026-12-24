import { useEffect, useRef, useState } from 'react'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/fraunces/full.css'
import '@fontsource/dancing-script/latin-600.css'
import './Welcome.css'

type View = 'about' | 'faq'

const STEPS = [
  {
    title: 'What are we learning?',
    text: 'Write a lesson for each child, or ask the planning assistant for ideas. You choose what goes on each child’s list.',
  },
  {
    title: 'What do I do next?',
    text: 'Each child opens their list, follows your instructions, and marks the work finished, with a note for you if they like.',
  },
  {
    title: 'How did it go?',
    text: 'Review what they sent. You can mark it complete or send it back with a suggestion.',
  },
]

const QUESTIONS = [
  {
    question: 'Can we use our own curriculum?',
    answer: 'Yes. Add the page numbers of a book, instructions for a project, or a link to a lesson your family already uses.',
  },
  {
    question: 'What if I teach more than one child?',
    answer: 'Give each child their own assignments. You can review everyone’s work from the parent view.',
  },
  {
    question: 'Does my child need an account?',
    answer: 'No. You sign in once for the family. Each child selects their name to see their work.',
  },
  {
    question: 'Who picks the lessons?',
    answer: 'You do. The optional AI assistant can suggest activities and show its sources. You decide which ideas to use.',
  },
  {
    question: 'What does the assistant see?',
    answer: 'What you type in the chat, today’s date, and the grade level you pick. Home doesn’t send it your children’s names or their notes.',
  },
]

/** The public front page. Every claim here must stay true of the app, so check the wording when a feature changes. */
export default function Welcome() {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const [view, setView] = useState<View | null>(null)

  useEffect(() => {
    if (!view) return
    dialog.current?.showModal()
    // Start at the heading, so a screen reader reads the content before the close button.
    title.current?.focus({ preventScroll: true })
  }, [view])

  return (
    <div className="welcome">
      <div className="spread">
        <div
          className="garden"
          role="img"
          aria-label="On their flower-lined front porch, a mother points to her daughter’s notebook as they work together."
        />
        <header>
          <div className="wordmark">
            <Logo />
            Home
          </div>
          <nav aria-label="Learn about Home">
            <button type="button" onClick={() => setView('about')}>How it works</button>
            <button type="button" onClick={() => setView('faq')}>FAQ</button>
          </nav>
        </header>
        <main className="intro">
          <h1>
            Learning <em>starts</em> <span>at home.</span>
          </h1>
          <p>Plan your homeschool week, set lessons for each child, and review their work in one place.</p>
          {/* Off until we decide where it leads. See .kiro/specs/garden-redesign. */}
          <button type="button" className="action" disabled>
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round">
              <path d="M2 5q6-2 10 1.5Q16 3 22 5v14q-6-2-10 1-4-3-10-1Z M12 6.5V20" />
            </svg>
            Welcome Home
          </button>
        </main>
      </div>

      <dialog
        ref={dialog}
        aria-labelledby="welcome-dialog-title"
        onClose={() => setView(null)}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close() // click on the backdrop
        }}
      >
        {view && (
          <>
            <section className="sheet">
              <h2 id="welcome-dialog-title" ref={title} tabIndex={-1}>
                {view === 'about' ? 'How Home works' : 'Family questions'}
              </h2>
              {view === 'about'
                ? STEPS.map((step) => (
                    <div key={step.title}>
                      <h3>{step.title}</h3>
                      <p>{step.text}</p>
                    </div>
                  ))
                : QUESTIONS.map(({ question, answer }) => (
                    <details key={question}>
                      <summary>{question}</summary>
                      <p>{answer}</p>
                    </details>
                  ))}
            </section>
            <button type="button" className="close" aria-label="Close" onClick={() => dialog.current?.close()}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          </>
        )}
      </dialog>
    </div>
  )
}

function Logo() {
  return (
    <svg viewBox="0 0 52 45" aria-hidden="true" fill="currentColor">
      <path d="M14 24a12 12 0 1 1 24 0Z" fill="#ffb429" />
      <path d="M26 3v4M15 6l2 3M7 14l4 2M37 6l-2 3M45 14l-4 2" fill="none" stroke="currentColor" strokeWidth="3.1" strokeLinecap="round" />
      <path d="M3 21Q16 20 24.7 27V43Q16 36 3 37Z M49 21Q36 20 27.3 27V43Q36 36 49 37Z" />
      <path d="M8 26Q16 26 21 30M44 26Q36 26 31 30" stroke="#d6eff6" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </svg>
  )
}
