import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import styles from './Login.module.css'

export default function Login() {
  const [usuario, setUsuario] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const form = new URLSearchParams()
      form.append('username', usuario)
      form.append('password', password)

      const res = await axios.post('http://127.0.0.1:8000/login', form, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      })
      localStorage.setItem('admin_token', res.data.access_token)
      navigate('/dashboard')
    } catch (e) {
      setError('Usuario o contraseña incorrectos')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <div className={styles.logo}>M</div>
          <h1>Panel Administrador</h1>
          <p>Muebles Osorio · Acceso exclusivo</p>
        </div>

        <div className={styles.cardBody}>
          {error && <div className={styles.error}>{error}</div>}

          <div className={styles.field}>
            <label>Usuario</label>
            <input
              type="text"
              value={usuario}
              onChange={e => setUsuario(e.target.value)}
              placeholder="Ingresa tu usuario"
              disabled={loading}
            />
          </div>

          <div className={styles.field}>
            <label>Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Ingresa tu contraseña"
              disabled={loading}
              onKeyDown={e => e.key === 'Enter' && handleLogin(e)}
            />
          </div>

          <button
            className={styles.btn}
            onClick={handleLogin}
            disabled={loading || !usuario || !password}
          >
            {loading ? 'Ingresando...' : 'Ingresar'}
          </button>
        </div>
      </div>
    </div>
  )
}
