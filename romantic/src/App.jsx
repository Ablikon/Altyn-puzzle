import { useState, useCallback, useRef, useEffect } from 'react'
import couplePhoto from './assets/Романтика в кафе с селфи.png'
import './App.css'

/* ─────────── Confetti ─────────── */
function Confetti() {
  const colors = ['#c0545e','#e8a0a8','#d4c5a0','#f5d5d5','#5a4040','#fff','#c4b590']
  const pieces = Array.from({ length: 60 }, (_, i) => {
    const left = Math.random() * 100
    const delay = Math.random() * 2
    const duration = 2.5 + Math.random() * 2
    const size = 5 + Math.random() * 8
    const color = colors[i % colors.length]
    const borderRadius = Math.random() > 0.5 ? '50%' : '2px'
    return (
      <div
        key={i}
        className="confetti-piece"
        style={{
          left: `${left}%`,
          width: `${size}px`,
          height: `${size}px`,
          backgroundColor: color,
          borderRadius,
          animationDelay: `${delay}s`,
          animationDuration: `${duration}s`,
        }}
      />
    )
  })
  return <div className="confetti-container">{pieces}</div>
}

/* ─────────── Heart SVG (reusable) ─────────── */
function HeartSVG({ color = '#c0545e', size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} xmlns="http://www.w3.org/2000/svg">
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
    </svg>
  )
}

/* ─────────── Floating Hearts Background ─────────── */
function FloatingHearts() {
  const hearts = Array.from({ length: 6 }, (_, i) => {
    const left = 10 + Math.random() * 80
    const delay = Math.random() * 8
    const duration = 10 + Math.random() * 8
    const size = 12 + Math.random() * 14
    return (
      <div
        key={i}
        className="floating-heart"
        style={{
          left: `${left}%`,
          width: `${size}px`,
          height: `${size}px`,
          animationDelay: `${delay}s`,
          animationDuration: `${duration}s`,
        }}
      >
        <HeartSVG color="var(--accent)" size={size} />
      </div>
    )
  })
  return <div className="floating-hearts">{hearts}</div>
}

/* ─────────── Envelope Stage ─────────── */
function EnvelopeStage({ onOpen }) {
  const [opened, setOpened] = useState(false)

  const handleClick = () => {
    if (opened) return
    setOpened(true)
    setTimeout(() => onOpen(), 900)
  }

  return (
    <div className="envelope-scene" onClick={handleClick}>
      <div className={`envelope-wrapper ${opened ? 'opened' : ''}`}>
        <div className="envelope-flap-top" />
        <div className="heart-seal">
          <HeartSVG color="#c0545e" size={36} />
        </div>
        <div className="letter-preview">
          <div className="letter-lines">
            <div className="letter-line" />
            <div className="letter-line" />
            <div className="letter-line" />
          </div>
        </div>
        <div className="envelope-flap-left" />
        <div className="envelope-flap-right" />
        <div className="envelope-body" />
        <div className="envelope-back" />
      </div>
      {!opened && <p className="tap-hint">tap to open</p>}
    </div>
  )
}

/* ─────────── Puzzle Stage ─────────── */
function shuffleArray(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  // Make sure it's not already solved
  if (a.every((v, i) => v === i)) {
    [a[0], a[1]] = [a[1], a[0]]
  }
  return a
}

function PuzzleStage({ onComplete }) {
  const GRID = 3
  const TOTAL = GRID * GRID
  const SIZE = 280

  const [pieces, setPieces] = useState(() => shuffleArray(Array.from({ length: TOTAL }, (_, i) => i)))
  const [solved, setSolved] = useState(false)
  const [showRef, setShowRef] = useState(false)
  const dragPiece = useRef(null)
  const dragOverPiece = useRef(null)
  const touchStartCell = useRef(null)

  const checkSolved = useCallback((currentPieces) => {
    if (currentPieces.every((v, i) => v === i)) {
      setSolved(true)
      setTimeout(() => onComplete(), 1500)
    }
  }, [onComplete])

  const swapPieces = useCallback((fromIdx, toIdx) => {
    if (fromIdx === toIdx) return
    setPieces(prev => {
      const next = [...prev];
      [next[fromIdx], next[toIdx]] = [next[toIdx], next[fromIdx]]
      checkSolved(next)
      return next
    })
  }, [checkSolved])

  /* --- Desktop drag and drop --- */
  const handleDragStart = (cellIdx) => {
    dragPiece.current = cellIdx
  }

  const handleDragOver = (e, cellIdx) => {
    e.preventDefault()
    dragOverPiece.current = cellIdx
  }

  const handleDrop = () => {
    if (dragPiece.current !== null && dragOverPiece.current !== null) {
      swapPieces(dragPiece.current, dragOverPiece.current)
    }
    dragPiece.current = null
    dragOverPiece.current = null
  }

  /* --- Touch support --- */
  const handleTouchStart = (cellIdx) => {
    if (touchStartCell.current === null) {
      touchStartCell.current = cellIdx
    } else {
      swapPieces(touchStartCell.current, cellIdx)
      touchStartCell.current = null
    }
  }

  const getBackgroundPosition = (pieceId) => {
    const col = pieceId % GRID
    const row = Math.floor(pieceId / GRID)
    const cellSize = SIZE / GRID
    return `-${col * cellSize}px -${row * cellSize}px`
  }

  return (
    <div className="card-scene">
      <div className="card">
        <h1 className="card-title">Dear Altynai...</h1>

        <div className="puzzle-container">
          {solved ? (
            <div className="puzzle-complete-overlay">
              <img src={couplePhoto} alt="Us" />
            </div>
          ) : (
            <div className="puzzle-grid">
              {pieces.map((pieceId, cellIdx) => (
                <div
                  key={cellIdx}
                  className={`puzzle-cell ${dragOverPiece.current === cellIdx ? 'drag-over' : ''}`}
                  onDragOver={(e) => handleDragOver(e, cellIdx)}
                  onDrop={handleDrop}
                >
                  <div
                    className={`puzzle-piece ${pieceId === cellIdx ? 'correct' : ''} ${touchStartCell.current === cellIdx ? 'dragging' : ''}`}
                    style={{
                      backgroundImage: `url(${couplePhoto})`,
                      backgroundPosition: getBackgroundPosition(pieceId),
                      backgroundSize: `${SIZE}px ${SIZE}px`,
                    }}
                    draggable
                    onDragStart={() => handleDragStart(cellIdx)}
                    onTouchEnd={(e) => {
                      e.preventDefault()
                      handleTouchStart(cellIdx)
                    }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {!solved && (
          <>
            <p style={{ fontSize: '12px', color: 'var(--text-medium)', fontWeight: 300, opacity: 0.6 }}>
              tap two pieces to swap them
            </p>
            <button className="reference-toggle" onClick={() => setShowRef(!showRef)}>
              {showRef ? 'hide reference' : 'show reference'}
            </button>
            {showRef && <img className="reference-image" src={couplePhoto} alt="reference" />}
          </>
        )}
      </div>
    </div>
  )
}

/* ─────────── Valentine Question Stage ─────────── */
function ValentineStage({ onYes }) {
  return (
    <div className="valentine-scene">
      <div className="valentine-card">
        <h1 className="card-title">Dear Altynai...</h1>
        <img className="valentine-photo" src={couplePhoto} alt="Us" />
        <p className="valentine-subtitle">Every moment with you is my favorite.</p>
        <h2 className="valentine-question">Will you be my Valentine?</h2>
        <button className="yes-button" onClick={onYes}>Yes</button>
      </div>
    </div>
  )
}

/* ─────────── Celebration Stage ─────────── */
function CelebrationStage({ onReset }) {
  const [showConfetti, setShowConfetti] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 5000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="celebration-scene">
      {showConfetti && <Confetti />}
      <FloatingHearts />
      <h1 className="celebration-text">I can't wait!</h1>
      <img className="celebration-photo" src={couplePhoto} alt="Us" />
      <button className="reset-button" onClick={onReset}>Reset</button>
    </div>
  )
}

/* ─────────── Main App ─────────── */
function App() {
  const [stage, setStage] = useState('envelope')

  return (
    <div className="app">
      {stage === 'envelope' && <EnvelopeStage onOpen={() => setStage('puzzle')} />}
      {stage === 'puzzle' && <PuzzleStage onComplete={() => setStage('valentine')} />}
      {stage === 'valentine' && <ValentineStage onYes={() => setStage('celebration')} />}
      {stage === 'celebration' && <CelebrationStage onReset={() => setStage('envelope')} />}
    </div>
  )
}

export default App