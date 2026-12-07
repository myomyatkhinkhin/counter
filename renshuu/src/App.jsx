import { useEffect, useState } from 'react'
import './App.css'

const STEPS = [1, 5, 10]

function loadCount() {
  try {
    const saved = Number(localStorage.getItem('count'))
    return Number.isFinite(saved) ? saved : 0
  } catch {
    return 0
  }
}

function loadTheme() {
  try {
    const saved = localStorage.getItem('theme')
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    /* storage not available, ignore */
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

function App() {
  const [count, setCount] = useState(loadCount)
  const [step, setStep] = useState(1)
  const [history, setHistory] = useState([])
  const [theme, setTheme] = useState(loadTheme)

  // Save the count so it stays after a page reload
  useEffect(() => {
    try {
      localStorage.setItem('count', String(count))
    } catch {
      /* storage not available, ignore */
    }
  }, [count])

  // Apply and save the theme
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('theme', theme)
    } catch {
      /* storage not available, ignore */
    }
  }, [theme])

  function update(next) {
    if (next === count) return
    setHistory((h) => [...h.slice(-49), count])
    setCount(next)
  }

  function undo() {
    if (history.length === 0) return
    setCount(history[history.length - 1])
    setHistory((h) => h.slice(0, -1))
  }

  // Keyboard shortcuts: ArrowUp / ArrowDown / R / Z
  useEffect(() => {
    function onKey(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === 'ArrowUp') update(count + step)
      else if (e.key === 'ArrowDown') update(count - step)
      else if (e.key === 'r' || e.key === 'R') update(0)
      else if (e.key === 'z' || e.key === 'Z') undo()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <main className="page">
      {/* Space background (only visible in dark mode) */}
      <div className="space" aria-hidden="true">
        <div className="stars s1" />
        <div className="stars s2" />
        <div className="stars s3" />
        <span className="shooting-star ss1" />
        <span className="shooting-star ss2" />
        <span className="shooting-star ss3" />
        <div className="planet" />
        <div className="moon" />
      </div>

      <section className="card">
        <button
          className="theme-toggle"
          onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          aria-label={
            theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
          }
          title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
        >
          {theme === 'dark' ? '☀' : '☾'}
        </button>
        <p className="eyebrow">daily counter</p>
        <h1>Count</h1>
        <p className="subtitle">Tap a button and take it one step at a time.</p>

        <div key={count} className="count-number" aria-live="polite">
          {count}
        </div>

        <div className="steps" role="group" aria-label="Step size">
          <span className="steps-label">Step</span>
          {STEPS.map((s) => (
            <button
              key={s}
              className={s === step ? 'step active' : 'step'}
              onClick={() => setStep(s)}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="counter-buttons">
          <button
            className="counter decrease"
            onClick={() => update(count - step)}
          >
            Decrease
          </button>
          <button className="counter reset" onClick={() => update(0)}>
            Reset
          </button>
          <button
            className="counter increase"
            onClick={() => update(count + step)}
          >
            Increase
          </button>
        </div>

        <button
          className="undo"
          onClick={undo}
          disabled={history.length === 0}
        >
          ↶ Undo
        </button>

        <p className="hint">Shortcuts: ↑ increase · ↓ decrease · R reset · Z undo</p>
      </section>
    </main>
  )
}

export default App