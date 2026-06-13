import { useState, useRef, useEffect } from 'react'
import axios from 'axios'
import styles from './Chat.module.css'

const QUICK_OPTIONS = [
  'Quiero cotizar un closet',
  'Quiero cotizar una cocina',
  '¿Qué materiales manejan?',
  'Quiero cotizar una cama',
  'Tiempos de fabricación',
  'Hablar con un asesor',
]

export default function Chat() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: '¡Hola! Soy el asistente de Muebles Osorio 👋\n\n¿En qué te puedo ayudar hoy? Puedo orientarte sobre nuestros productos, materiales, y ayudarte a generar una cotización personalizada.'
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async (text) => {
    const msg = text || input.trim()
    if (!msg || loading) return

    const userMsg = { role: 'user', content: msg }
    const newMessages = [...messages, userMsg]
    setMessages(newMessages)
    setInput('')
    setLoading(true)

    try {
      const historial = newMessages.slice(0, -1).map(m => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content
      }))

      const res = await axios.post('http://127.0.0.1:8000/chat', {
        historial,
        mensaje: msg
      })

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: res.data.respuesta || res.data.error
      }])
    } catch (e) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Hubo un problema al conectar con el servidor. Por favor intenta de nuevo.'
      }])
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const clearChat = () => {
    setMessages([{
      role: 'assistant',
      content: '¡Hola! Soy el asistente de Muebles Osorio 👋\n\n¿En qué te puedo ayudar hoy?'
    }])
  }

  return (
    <div className={styles.page}>

      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <div className={styles.avatar}>M</div>
          <div>
            <p className={styles.agentName}>Asistente Osorio</p>
            <p className={styles.agentStatus}>● Disponible 24/7</p>
          </div>
        </div>

        <div className={styles.sidebarSection}>
          <p className={styles.sidebarLabel}>Consultas rápidas</p>
          <div className={styles.quickList}>
            {QUICK_OPTIONS.map((opt, i) => (
              <button
                key={i}
                className={styles.quickBtn}
                onClick={() => sendMessage(opt)}
                disabled={loading}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.sidebarSection}>
          <p className={styles.sidebarLabel}>Materiales disponibles</p>
          <div className={styles.materialChips}>
            {['MDF', 'Madera sólida', 'Melamina'].map((m, i) => (
              <span key={i} className={styles.chip}>{m}</span>
            ))}
          </div>
        </div>

        <button className={styles.clearBtn} onClick={clearChat}>
          🗑 Nueva conversación
        </button>
      </aside>

      {/* Chat area */}
      <div className={styles.chatArea}>
        <div className={styles.chatHeader}>
          <h2>Chat con IA</h2>
          <span className={styles.headerBadge}>Powered by Groq · Llama 3.3</span>
        </div>

        <div className={styles.messages}>
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`${styles.msgWrap} ${msg.role === 'user' ? styles.msgWrapUser : styles.msgWrapBot}`}
            >
              {msg.role === 'assistant' && (
                <div className={styles.botAvatar}>M</div>
              )}
              <div className={`${styles.bubble} ${msg.role === 'user' ? styles.bubbleUser : styles.bubbleBot}`}>
                {msg.content.split('\n').map((line, j) => (
                  <span key={j}>{line}{j < msg.content.split('\n').length - 1 && <br />}</span>
                ))}
              </div>
            </div>
          ))}

          {loading && (
            <div className={`${styles.msgWrap} ${styles.msgWrapBot}`}>
              <div className={styles.botAvatar}>M</div>
              <div className={`${styles.bubble} ${styles.bubbleBot} ${styles.typing}`}>
                <span /><span /><span />
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <div className={styles.inputArea}>
          <textarea
            className={styles.input}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Escribe tu mensaje... (Enter para enviar)"
            rows={1}
            disabled={loading}
          />
          <button
            className={styles.sendBtn}
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
