import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import styles from './Layout.module.css'

export default function Layout() {
  const isAdmin = !!localStorage.getItem('admin_token')
  const navigate = useNavigate()

  return (
    <div className={styles.root}>
      <nav className={styles.nav}>
        <NavLink to="/" className={styles.brand}>
          <span className={styles.brandIcon}>M</span>
          <span className={styles.brandName}>Muebles Osorio</span>
        </NavLink>

        <div className={styles.links}>
          <NavLink to="/" end className={({ isActive }) => isActive ? `${styles.link} ${styles.active}` : styles.link}>
            Inicio
          </NavLink>
          <NavLink to="/chat" className={({ isActive }) => isActive ? `${styles.link} ${styles.active}` : styles.link}>
            Asistente IA
          </NavLink>
          {isAdmin && (
            <NavLink to="/dashboard" className={({ isActive }) => isActive ? `${styles.link} ${styles.active}` : styles.link}>
              Dashboard
            </NavLink>
          )}
        </div>

        {isAdmin ? (
          <button className={styles.cta} onClick={() => { localStorage.removeItem('admin_token'); navigate('/') }}>
            Cerrar sesión
          </button>
        ) : (
          <NavLink to="/chat" className={styles.cta}>
            Cotizar ahora
          </NavLink>
        )}
      </nav>

      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}
