import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  AudioLines, ArrowDown, ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight,
  CircleHelp, ClipboardList, Clock3, GraduationCap, Headphones,
  Megaphone, MessagesSquare, Pause, Play, RotateCcw, Volume2, VolumeX,
} from 'lucide-react'
import './style.css'
import sets from './sets.json'
import { alphabet, QuestionChoices } from './QuestionChoices.jsx'
import { readingSets, ReadingLibrary, ReadingPractice } from './Reading.jsx'

const storageKey = 'listening-studio.progress.v1'
const setStyles = ['lilac', 'green', 'peach', 'blue', 'pink']
const setIcons = [MessagesSquare, Megaphone, AudioLines, BookOpen, GraduationCap]
const emptyAttempt = { answers: {}, index: 0, submitted: false }
const twoDigits = (n) => String(n).padStart(2, '0')
const questionsOf = (set) => set.tracks.flatMap((track) => track.questions)
const audioUrl = (number) => `${import.meta.env.BASE_URL}audio/track-${twoDigits(number)}.mp3`
const timeLabel = (seconds) => `${Math.floor(seconds / 60)}:${twoDigits(Math.floor(seconds % 60))}`
const totalAudio = (set) => set.tracks.reduce((sum, track) => sum + track.seconds, 0)
const scoreOf = (set, attempt) => questionsOf(set).filter((q) => attempt.answers[q.number] === q.answer).length
const route = () => window.location.hash

function loadProgress() {
  try {
    return JSON.parse(window.localStorage.getItem(storageKey)) || {}
  } catch {
    return {}
  }
}

function Wave({ hero = false, fill = 0 }) {
  const count = hero ? 73 : 64
  return <div aria-hidden="true" className={hero ? 'wave hero-wave' : 'wave player-wave'}>
    {Array.from({ length: count }, (_, index) => {
      const x = index / (count - 1)
      const peaks = Math.sin(x * Math.PI) ** 0.55
      const rhythm = Math.abs(Math.sin(index * 0.57) * 0.67 + Math.sin(index * 1.68) * 0.33)
      const height = 8 + peaks * (12 + 78 * rhythm)
      return <span key={index} className={x <= fill && fill > 0 ? 'heard' : undefined} style={{ height: `${height}%` }} />
    })}
  </div>
}

function Sidebar({ selected, progress, completed, reading }) {
  const activeSets = reading ? readingSets : sets
  const setPath = reading ? '#reading-set-' : '#set-'
  return <aside className="sidebar">
    <a className="brand" href="#library">
      <span className="brand-icon"><AudioLines size={22} /></span>
      <span>Listening<span className="brand-second">Studio</span><small>TOEFL PRACTICE</small></span>
    </a>
    <nav className="mobile-sections" aria-label="Practice sections">
      <a href="#library" className={!reading ? 'active' : undefined}><Headphones size={15} /> Listening</a>
      <a href="#reading" className={reading ? 'active' : undefined}><BookOpen size={15} /> Reading</a>
    </nav>
    <nav aria-label="Practice navigation">
      <a href="#library" className={`nav-link library-link ${!reading ? 'active' : ''}`} aria-current={!reading && !selected ? 'page' : undefined}>
        <Headphones size={17} /> Listening
      </a>
      <a href="#reading" className={`nav-link library-link ${reading ? 'active' : ''}`} aria-current={reading && !selected ? 'page' : undefined}>
        <BookOpen size={17} /> Reading
      </a>
      <p className="nav-label">PRACTICE SETS</p>
      {activeSets.map((set) => <a className={`nav-link ${selected === set.id ? 'active' : ''}`} aria-current={selected === set.id ? 'page' : undefined} key={set.id} href={`${setPath}${set.id}`}>
        <span className={`nav-number ${setStyles[(set.id - 1) % setStyles.length]}`}>{twoDigits(set.id)}</span>
        <span>Practice Set {set.id}</span>
        {progress[set.id]?.submitted && <Check aria-label="Completed" className="nav-check" size={15} />}
      </a>)}
    </nav>
    <div className="sidebar-progress">
      <div className="progress-heading"><span>Your progress</span><strong>{completed}/{activeSets.length}</strong></div>
      <progress aria-label="Completed practice sets" value={completed} max={activeSets.length} />
      <small>{completed === activeSets.length ? 'All sets complete!' : 'Practice sets completed'}</small>
    </div>
  </aside>
}

function Library({ progress }) {
  const next = sets.find((set) => progress[set.id] && !progress[set.id].submitted)
    || sets.find((set) => !progress[set.id]?.submitted)
  return <>
    <section className="hero">
      <div className="hero-art" aria-hidden="true"><Wave hero /></div>
      <div className="hero-content">
        <p className="eyebrow"><Headphones size={16} /> TOEFL iBT LISTENING</p>
        <h1>Listening practice</h1>
        <p>Sharpen your listening skills with short responses,<br className="hero-break" /> campus conversations, and academic talks.</p>
        <a className="button lime-button" href={next ? `#set-${next.id}` : '#practice-sets'}>
          {next ? (progress[next.id] ? 'Resume practice' : 'Start practicing') : 'Browse practice sets'}
          {next ? <ArrowRight size={17} /> : <ArrowDown size={17} />}
        </a>
      </div>
    </section>
    <section id="practice-sets" className="library-section">
      <div className="section-heading">
        <div><h2>Practice sets</h2><p>Choose a set to listen and answer 12 questions.</p></div>
        <span className="set-count">5 sets</span>
      </div>
      <div className="set-grid">
        {sets.map((set) => {
          const Icon = setIcons[set.id - 1]
          const attempt = progress[set.id]
          const answered = Object.keys(attempt?.answers ?? {}).length
          const status = attempt?.submitted ? `${scoreOf(set, attempt)}/12 correct` : attempt && `${answered}/12 answered`
          const first = set.tracks[0].number
          const last = set.tracks.at(-1).number
          return <a key={set.id} href={`#set-${set.id}`} className="set-card">
            <div className="card-top"><span className={`card-icon ${setStyles[set.id - 1]}`}><Icon size={21} /></span>
              {status && <span className={`card-status${attempt.submitted ? ' finished' : ''}`}><i />{status}</span>}</div>
            <h3>Practice Set {set.id}</h3>
            <p>Tracks {twoDigits(first)}–{twoDigits(last)}</p>
            <div className="card-bottom">
              <div className="card-meta"><span><CircleHelp size={15} />12 questions</span><span><Clock3 size={15} />{timeLabel(totalAudio(set))} audio</span></div>
              <span className="card-arrow"><ArrowRight size={17} /></span>
            </div>
          </a>
        })}
      </div>
    </section>
  </>
}

function Player({ track }) {
  const audio = useRef(null)
  const [position, setPosition] = useState(0)
  const [duration, setDuration] = useState(track.seconds)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [error, setError] = useState('')

  async function togglePlaying() {
    if (!audio.current.paused) {
      audio.current.pause()
      return
    }
    try {
      await audio.current.play()
      setError('')
    } catch (failure) {
      if (failure.name !== 'AbortError') setError('Audio could not play. Try pressing play again.')
    }
  }

  return <section className="player" aria-label={`Audio for track ${track.number}`}>
    <audio ref={audio} src={audioUrl(track.number)} preload="metadata"
      onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
      onTimeUpdate={(event) => setPosition(event.currentTarget.currentTime)}
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
      onError={() => setError('This audio file could not be loaded.')} />
    <div className="player-heading"><span><Headphones size={17} /> Track {twoDigits(track.number)}</span><span>{track.type}</span></div>
    <div className="player-controls">
      <button className="play-button" onClick={togglePlaying} aria-label={playing ? 'Pause audio' : 'Play audio'}>{playing ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}</button>
      <div className="seek">
        <Wave fill={position / duration} />
        <input type="range" min="0" max={duration} step="0.1" value={position} aria-label="Audio position" aria-valuetext={`${timeLabel(position)} of ${timeLabel(duration)}`} onChange={(event) => {
          if (!Number.isFinite(audio.current.duration)) return
          const next = Number(event.target.value)
          audio.current.currentTime = next
          setPosition(next)
        }} />
      </div>
      <span className="player-time">{timeLabel(position)} / {timeLabel(duration)}</span>
      <button className="sound-button" aria-label={muted ? 'Unmute audio' : 'Mute audio'} onClick={() => {
        audio.current.muted = !muted
        setMuted(!muted)
      }}>{muted ? <VolumeX size={19} /> : <Volume2 size={19} />}</button>
    </div>
    {error && <p className="player-error" role="alert">{error}</p>}
  </section>
}

function Quiz({ set, attempt, update }) {
  const questions = questionsOf(set)
  const index = Math.min(attempt.index, questions.length - 1)
  const question = questions[index]
  const track = set.tracks.find((item) => item.questions.includes(question))
  const count = Object.keys(attempt.answers).length
  const isLast = index === questions.length - 1
  const questionTitle = useRef(null)
  const [confirm, setConfirm] = useState(false)

  function move(next) {
    update({ index: next })
    setConfirm(false)
    requestAnimationFrame(() => questionTitle.current?.focus({ preventScroll: true }))
  }

  function finish() {
    if (!confirm && count !== questions.length) {
      setConfirm(true)
      return
    }
    window.scrollTo(0, 0)
    update({ submitted: true })
  }

  return <>
    <div className="question-layout">
      <div className="quiz-content">
        <Player key={track.number} track={track} />
        <section className="question-panel" aria-labelledby="question-heading">
          <p className="question-kicker">QUESTION {twoDigits(question.number)} <span>/ {questions.length}</span></p>
          <h2 id="question-heading" ref={questionTitle} tabIndex={-1}>{question.prompt}</h2>
          <QuestionChoices question={question} labelId="question-heading" answer={attempt.answers[question.number]}
            onAnswer={(letter) => update({ answers: { ...attempt.answers, [question.number]: letter } })} />
          <div className="question-actions">
            <button className="button outline-button" disabled={index === 0} onClick={() => move(index - 1)}><ArrowLeft size={16} /> Previous</button>
            {isLast ? <button className="button primary-button" onClick={finish}>Submit set <Check size={17} /></button>
              : <button className="button primary-button" onClick={() => move(index + 1)}>Next question <ArrowRight size={17} /></button>}
          </div>
          {confirm && <div className="confirm-box" role="status"><span>{questions.length - count} unanswered. Select Submit set again to view your results.</span><button onClick={() => setConfirm(false)}>Keep practicing</button></div>}
        </section>
      </div>
      <aside className="question-nav" aria-label="Question navigator">
        <h2>Questions</h2>
        <p>{count} of {questions.length} answered</p>
        <progress aria-label="Questions answered" value={count} max={questions.length} />
        <div className="question-grid">{questions.map((q, idx) => <button key={q.number}
          className={attempt.answers[q.number] ? 'answered' : ''}
          aria-label={`Question ${q.number}${attempt.answers[q.number] ? ', answered' : ''}`}
          aria-current={idx === index ? 'step' : undefined} onClick={() => move(idx)}>{q.number}</button>)}</div>
      </aside>
    </div>
  </>
}

function Results({ set, attempt, restart }) {
  const score = scoreOf(set, attempt)
  const total = questionsOf(set).length
  const nextSet = sets[set.id]
  return <>
    <section className="results-summary">
      <div className="score-badge"><strong>{score}</strong><span>/{total}</span></div>
      <div><h2>Set complete</h2><p>{score} correct · {Object.keys(attempt.answers).length} answered</p></div>
      <div className="result-actions">
        <button className="button outline-button" onClick={restart}><RotateCcw size={16} /> Try again</button>
        <a className="button primary-button" href={nextSet ? `#set-${nextSet.id}` : '#library'}>{nextSet ? 'Next set' : 'Set library'} <ArrowRight size={17} /></a>
      </div>
    </section>
    <section className="review">
      <h2>Answer review</h2>
      <p>Open a track to replay the audio, read the transcript, and see the explanations.</p>
      {set.tracks.map((track) => {
        const trackScore = track.questions.filter((q) => q.answer === attempt.answers[q.number]).length
        return <details key={track.number} className="review-track">
          <summary><span><Headphones size={19} /> Track {twoDigits(track.number)} <small>{track.type}</small></span><span>{trackScore}/{track.questions.length} correct <ChevronRight size={17} /></span></summary>
          <div className="review-content">
            <audio controls preload="none" src={audioUrl(track.number)} aria-label={`Replay track ${track.number}`} />
            <details className="transcript"><summary>Read transcript</summary>{track.transcript.map((paragraph, i) => <p key={i}>{paragraph}</p>)}</details>
            {track.questions.map((q) => <article key={q.number}>
              <h3>{q.number}. {q.prompt}</h3>
              <ol type="A">{q.choices.map((choice, i) => <li key={choice} className={alphabet[i] === q.answer ? 'correct-choice' : undefined}>{choice}</li>)}</ol>
              <p className="answer-summary">Your answer: {attempt.answers[q.number] || 'Unanswered'} <span>Correct answer: {q.answer}</span></p>
              <p>{q.explanation[0]}</p>
              {q.explanation.length > 1 && <ul>{q.explanation.slice(1).map((item) => <li key={item}>{item}</li>)}</ul>}
            </article>)}
          </div>
        </details>
      })}
    </section>
  </>
}

function App() {
  const [hash, setHash] = useState(route)
  const [progress, setProgress] = useState(loadProgress)

  useEffect(() => {
    function updateRoute() {
      setHash(route())
      if (!['#practice-sets', '#reading-practice-sets'].includes(location.hash)) window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', updateRoute)
    return () => window.removeEventListener('hashchange', updateRoute)
  }, [])

  useEffect(() => {
    try { window.localStorage.setItem(storageKey, JSON.stringify(progress)) } catch { /* Storage may be disabled. */ }
  }, [progress])

  const reading = /^#reading(?:$|-)/.test(hash)
  const activeSets = reading ? readingSets : sets
  const selected = Number(hash.match(/^#(?:reading-)?set-(\d+)$/)?.[1]) || 0
  const set = activeSets.find((item) => item.id === selected)
  const attempts = reading ? progress.reading ?? {} : progress
  const attempt = attempts[selected] ?? emptyAttempt
  const completed = activeSets.filter((item) => attempts[item.id]?.submitted).length
  const update = (patch) => setProgress((prev) => {
    const current = reading ? prev.reading ?? {} : prev
    const next = { ...current, [selected]: { ...(current[selected] ?? emptyAttempt), ...patch } }
    return reading ? { ...prev, reading: next } : next
  })
  const libraryPath = reading ? '#reading' : '#library'
  const sectionName = reading ? 'Reading' : 'Listening'
  const SectionIcon = reading ? BookOpen : Headphones
  function restart() {
    if (window.confirm('Start this set over? This clears your previous answers for this set.')) {
      window.scrollTo(0, 0)
      update(emptyAttempt)
    }
  }

  return <div className="app-shell">
    <Sidebar selected={selected} progress={attempts} completed={completed} reading={reading} />
    <div className="workspace">
      <header className="topbar">
        <div className="breadcrumbs"><a href={libraryPath} aria-label={`${sectionName} set library home`}><SectionIcon size={17} /></a><span>{sectionName}</span><ChevronRight size={14} /><span>{set ? `Practice Set ${set.id}` : 'Set library'}</span></div>
        <span className="top-progress"><ClipboardList size={16} /> {completed} of {activeSets.length} complete</span>
      </header>
      <main className="main" key={`${sectionName}-${selected}`}>
        {set ? <>
          <a className="back-link" href={libraryPath}><ArrowLeft size={16} /> Set library</a>
          <div className="practice-heading"><h1>Practice Set {set.id}</h1><p>{reading ? '3 reading tasks · 18 questions' : '7 audio tracks · 12 questions'}</p></div>
          {reading ? <ReadingPractice set={set} attempt={attempt} update={update} restart={restart} />
            : attempt.submitted ? <Results set={set} attempt={attempt} restart={restart} /> : <Quiz set={set} attempt={attempt} update={update} />}
        </> : reading ? <ReadingLibrary progress={attempts} /> : <Library progress={progress} />}
        <footer>Listening Studio <span>TOEFL iBT · Chapter {reading ? 2 : 3} practice</span></footer>
      </main>
    </div>
  </div>
}

createRoot(document.getElementById('root')).render(<App />)
