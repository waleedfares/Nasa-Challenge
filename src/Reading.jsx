import React, { useRef, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, BookOpen, Check, CircleHelp, Download, FileText, RotateCcw } from 'lucide-react'
import { alphabet, QuestionChoices } from './QuestionChoices.jsx'
import readingSets from './reading.json'
import './reading.css'

export { readingSets }

const taskNames = ['Complete the Words', 'Read in Daily Life', 'Read an Academic Passage']
const colors = ['lilac', 'green', 'peach', 'blue', 'pink', 'lilac']
const totalQuestions = 18
const readingAsset = (name) => `${import.meta.env.BASE_URL}reading/${name}`
const filled = (answer) => Boolean(answer?.trim())
const correctWord = (part, answer) => answer?.trim().toLowerCase() === part.answer.toLowerCase()

function score(set, answers) {
  return set.cloze.parts.filter((part) => typeof part === 'object' && correctWord(part, answers[part.number])).length
    + set.questions.filter((question) => answers[question.number] === question.answer).length
}

function answerCount(answers, range = [1, totalQuestions]) {
  return Object.entries(answers).filter(([number, answer]) => number >= range[0] && number <= range[1] && filled(answer)).length
}

export function ReadingLibrary({ progress }) {
  const next = readingSets.find((set) => progress[set.id] && !progress[set.id].submitted)
    || readingSets.find((set) => !progress[set.id]?.submitted)

  return <>
    <section className="hero reading-hero">
      <div className="reading-hero-art" aria-hidden="true"><BookOpen strokeWidth={0.55} /></div>
      <div className="hero-content">
        <p className="eyebrow"><BookOpen size={16} /> TOEFL iBT READING</p>
        <h1>Reading practice</h1>
        <p>Complete words in context, read everyday documents,<br className="hero-break" /> and work through academic passages.</p>
        <div className="reading-hero-actions">
          <a className="button lime-button" href={next ? `#reading-set-${next.id}` : '#reading-practice-sets'}>
            {next ? (progress[next.id] ? 'Resume practice' : 'Start practicing') : 'Browse practice sets'}
            {next ? <ArrowRight size={17} /> : <ArrowDown size={17} />}
          </a>
          <a className="button pdf-button" href={readingAsset('Reading_Practice_Sets_1-6.pdf')} download><Download size={16} /> Download PDF</a>
        </div>
      </div>
    </section>
    <section id="reading-practice-sets" className="library-section">
      <div className="section-heading">
        <div><h2>Practice sets</h2><p>Choose a set with three reading tasks and 18 questions.</p></div>
        <span className="set-count">6 sets</span>
      </div>
      <div className="set-grid" aria-label="Reading practice sets">
        {readingSets.map((set) => {
          const attempt = progress[set.id]
          const status = attempt?.submitted ? `${score(set, attempt.answers)}/18 correct` : attempt && `${answerCount(attempt.answers)}/18 answered`
          return <a key={set.id} href={`#reading-set-${set.id}`} className="set-card reading-card">
            <div className="card-top"><span className={`card-icon ${colors[set.id - 1]}`}><FileText size={21} /></span>
              {status && <span className={`card-status${attempt.submitted ? ' finished' : ''}`}><i />{status}</span>}</div>
            <h3>Practice Set {set.id}</h3>
            <p>{set.academic.title}</p>
            <div className="card-bottom">
              <div className="card-meta"><span><CircleHelp size={15} />18 questions</span><span><BookOpen size={15} />3 reading tasks</span></div>
              <span className="card-arrow"><ArrowRight size={17} /></span>
            </div>
          </a>
        })}
      </div>
    </section>
  </>
}

function ReadingText({ text }) {
  return text.split(/\(begin highlight\)(.*?)\(end highlight\)/g).map((part, index) => {
    if (index % 2) return <mark key={index}>{part}</mark>
    return <React.Fragment key={index}>{part.split(/(\[[A-D]\])/g).map((chunk, marker) => marker % 2
      ? <strong className="passage-marker" key={marker}>{chunk}</strong> : chunk)}</React.Fragment>
  })
}

function EverydayPassage({ set }) {
  const { type, title, text, table, note } = set.daily
  return <>
    <p className="question-kicker">{type}</p>
    <h2>{title}</h2>
    <details className="reading-transcript">
      <summary>Read as text</summary>
      <div className="reading-text-version">
        <p>{text}</p>
        {table && <>
          <div className="reading-table"><table aria-label="Weekly schedule">
            <thead><tr>{table[0].map((heading) => <th key={heading} scope="col">{heading}</th>)}</tr></thead>
            <tbody>{table.slice(1).map(([week, topic, assignment]) => <tr key={week}><th scope="row">{week}</th><td>{topic}</td><td>{assignment}</td></tr>)}</tbody>
          </table></div>
          <p>{note}</p>
        </>}
      </div>
    </details>
    <a className="reading-crop" href={readingAsset(`everyday-${set.id}.png`)} target="_blank" rel="noreferrer" aria-label={`Open a larger view of ${title} in a new tab`}>
      <img src={readingAsset(`everyday-${set.id}.png`)} alt={`${title}, cropped from the practice PDF. A text version is available above.`} />
    </a>
  </>
}

function AcademicPassage({ set }) {
  return <>
    <p className="question-kicker">Academic passage</p>
    <h2>{set.academic.title}</h2>
    <div className="academic-copy">{set.academic.paragraphs.map((paragraph) => <p key={paragraph}><ReadingText text={paragraph} /></p>)}</div>
  </>
}

function CompleteWords({ set, answers, onAnswer }) {
  return <section className="reading-panel cloze-panel" aria-label="Complete the Words exercise">
    <h3>{set.cloze.topic}</h3>
    <p>Type the missing letters after each word beginning.</p>
    <div className="cloze-copy">{set.cloze.parts.map((part, index) => typeof part === 'string' ? part
      : <span className="cloze-word" key={part.number}>
        <span>{part.prefix}</span><input type="text" style={{ '--blank-width': `${Math.max(3, part.answer.length + 1.75)}ch` }}
          aria-label={`Question ${part.number}: Missing letters after ${part.prefix}`} value={answers[part.number] ?? ''}
          autoCapitalize="none" autoComplete="off" spellCheck={false} onChange={(event) => onAnswer(part.number, event.target.value)} />
      </span>)}</div>
  </section>
}

function ReadingQuestion({ question, answer, onAnswer }) {
  const labelId = `reading-question-${question.number}`
  return <section className="reading-panel reading-question" aria-labelledby={labelId}>
    <p className="question-kicker">Question {question.number} / {totalQuestions}</p>
    <h3 id={labelId}><ReadingText text={question.prompt} /></h3>
    {question.extra && <blockquote>{question.extra}</blockquote>}
    <QuestionChoices question={question} labelId={labelId} answer={answer} onAnswer={onAnswer} />
  </section>
}

function ReadingQuiz({ set, attempt, update }) {
  const task = attempt.index
  const questions = task === 1 ? set.questions.slice(0, 3) : set.questions.slice(3)
  const answered = answerCount(attempt.answers)
  const title = useRef(null)
  const [confirm, setConfirm] = useState(false)
  const ranges = [[1, 10], [11, 13], [14, 18]]

  function move(next) {
    setConfirm(false)
    update({ index: next })
    window.scrollTo(0, 0)
    requestAnimationFrame(() => title.current?.focus({ preventScroll: true }))
  }

  function answer(number, value) {
    setConfirm(false)
    update({ answers: { ...attempt.answers, [number]: value } })
  }

  function submit() {
    if (!confirm && answered < totalQuestions) {
      setConfirm(true)
      return
    }
    update({ submitted: true })
    window.scrollTo(0, 0)
  }

  return <>
    <nav className="reading-task-nav" aria-label="Reading tasks">
      {taskNames.map((name, index) => <button key={name} aria-current={task === index ? 'step' : undefined} onClick={() => move(index)}>
        <strong>{name}</strong><span>{answerCount(attempt.answers, ranges[index])}/{ranges[index][1] - ranges[index][0] + 1} answered</span>
      </button>)}
    </nav>
    <h2 className="reading-task-title" tabIndex={-1} ref={title}>{taskNames[task]}</h2>
    {task === 0 ? <CompleteWords set={set} answers={attempt.answers} onAnswer={answer} />
      : <div className="reading-workbench">
        <section className="reading-panel reading-passage" aria-label="Reading passage">
          {task === 1 ? <EverydayPassage set={set} /> : <AcademicPassage set={set} />}
        </section>
        <div className="reading-questions">{questions.map((question) => <ReadingQuestion key={question.number} question={question}
          answer={attempt.answers[question.number]} onAnswer={(letter) => answer(question.number, letter)} />)}</div>
      </div>}
    <div className="question-actions reading-actions">
      <button className="button outline-button" disabled={task === 0} onClick={() => move(task - 1)}><ArrowLeft size={16} /> Previous task</button>
      {task === 2 ? <button className="button primary-button" onClick={submit}>Submit set <Check size={17} /></button>
        : <button className="button primary-button" onClick={() => move(task + 1)}>Next task <ArrowRight size={17} /></button>}
    </div>
    {confirm && <div className="confirm-box" role="status"><span>{totalQuestions - answered} unanswered. Select Submit set again to view your results.</span><button onClick={() => setConfirm(false)}>Keep practicing</button></div>}
  </>
}

function ReadingResults({ set, attempt, restart }) {
  const correct = score(set, attempt.answers)
  return <>
    <section className="results-summary">
      <div className="score-badge"><strong>{correct}</strong><span>/{totalQuestions}</span></div>
      <div><h2>Set complete</h2><p>{correct} correct · {answerCount(attempt.answers)} answered</p></div>
      <div className="result-actions">
        <button className="button outline-button" onClick={restart}><RotateCcw size={16} /> Try again</button>
        <a className="button primary-button" href={set.id < readingSets.length ? `#reading-set-${set.id + 1}` : '#reading'}>{set.id < readingSets.length ? 'Next set' : 'Set library'} <ArrowRight size={17} /></a>
      </div>
    </section>
    <section className="review reading-review">
      <h2>Answer review</h2>
      <p>Review the completed words, passages, and answer explanations.</p>
      <details className="reading-panel">
        <summary>{taskNames[0]}</summary>
        <p className="completed-passage">{set.cloze.complete}</p>
        <ol className="word-review">{set.cloze.parts.filter((part) => typeof part === 'object').map((part) => <li key={part.number}>
          <strong>{part.prefix}<mark>{part.answer}</mark></strong>
          <span className={correctWord(part, attempt.answers[part.number]) ? 'correct-choice' : undefined}>
            Your letters: {filled(attempt.answers[part.number]) ? attempt.answers[part.number].trim() : 'Unanswered'}
          </span>
        </li>)}</ol>
        <p>{set.cloze.explanation}</p>
      </details>
      {[1, 2].map((task) => <details className="reading-panel" key={task}>
        <summary>{taskNames[task]}</summary>
        <details className="review-passage"><summary>Show passage</summary>{task === 1 ? <EverydayPassage set={set} /> : <AcademicPassage set={set} />}</details>
        <div className="review-content">{(task === 1 ? set.questions.slice(0, 3) : set.questions.slice(3)).map((q) => <article key={q.number}>
          <h3>{q.number}. <ReadingText text={q.prompt} /></h3>
          {q.extra && <blockquote>{q.extra}</blockquote>}
          <ol type="A">{q.choices.map((choice, index) => <li key={index} className={alphabet[index] === q.answer ? 'correct-choice' : undefined}>{choice}</li>)}</ol>
          <p className="answer-summary">Your answer: {attempt.answers[q.number] || 'Unanswered'} <span>Correct answer: {q.answer}</span></p>
          <p>{q.explanation[0]}</p>
          {q.explanation.length > 1 && <ul>{q.explanation.slice(1).map((item, index) => <li key={index}>{item}</li>)}</ul>}
        </article>)}</div>
      </details>)}
    </section>
  </>
}

export function ReadingPractice({ set, attempt, update, restart }) {
  return attempt.submitted ? <ReadingResults set={set} attempt={attempt} restart={restart} />
    : <ReadingQuiz set={set} attempt={attempt} update={update} />
}
