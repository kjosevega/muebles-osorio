import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import styles from './Dashboard.module.css'

const ESTADOS = ['pendiente', 'fabricando', 'terminado']

const ESTADO_STYLE = {
  pendiente:  { bg: '#FEF3C7', color: '#92400E' },
  fabricando: { bg: '#DBEAFE', color: '#1E40AF' },
  terminado:  { bg: '#D1FAE5', color: '#065F46' },
}

export default function Dashboard() {
  const [pedidos, setPedidos]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState('')
  const [filtro, setFiltro]     = useState('todos')
  const navigate = useNavigate()

  const token = localStorage.getItem('admin_token')

  const headers = { Authorization: `Bearer ${token}` }

  const cargarPedidos = async () => {
    try {
      setLoading(true)
      const res = await axios.get('http://127.0.0.1:8000/admin/pedidos', { headers })
      setPedidos(res.data)
      setError('')
    } catch (e) {
      if (e.response?.status === 401) {
        localStorage.removeItem('admin_token')
        navigate('/login')
      } else {
        setError('Error al cargar los pedidos')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { cargarPedidos() }, [])

  const cambiarEstado = async (id, estado) => {
    try {
      await axios.put(`http://127.0.0.1:8000/admin/pedidos/${id}/estado`, { estado }, { headers })
      setPedidos(prev => prev.map(p => p.id === id ? { ...p, estado } : p))
    } catch (e) {
      alert('Error al cambiar el estado')
    }
  }

  const eliminarPedido = async (id, nombre) => {
    if (!confirm(`¿Eliminar el pedido de ${nombre}? Esta acción no se puede deshacer.`)) return
    try {
      await axios.delete(`http://127.0.0.1:8000/admin/pedidos/${id}`, { headers })
      setPedidos(prev => prev.filter(p => p.id !== id))
    } catch (e) {
      alert('Error al eliminar el pedido')
    }
  }

  const cerrarSesion = () => {
    localStorage.removeItem('admin_token')
    navigate('/login')
  }

  const pedidosFiltrados = filtro === 'todos' ? pedidos : pedidos.filter(p => p.estado === filtro)

  const conteo = {
    todos:      pedidos.length,
    pendiente:  pedidos.filter(p => p.estado === 'pendiente').length,
    fabricando: pedidos.filter(p => p.estado === 'fabricando').length,
    terminado:  pedidos.filter(p => p.estado === 'terminado').length,
  }

  return (
    <div className={styles.page}>

      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1>Panel Administrador</h1>
          <p className={styles.subtitle}>Gestión de pedidos · Muebles Osorio</p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.refreshBtn} onClick={cargarPedidos}>
            ↻ Actualizar
          </button>
          <button className={styles.logoutBtn} onClick={cerrarSesion}>
            Cerrar sesión
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className={styles.statsGrid}>
        {[
          { label: 'Total pedidos',  value: conteo.todos,      key: 'todos',      emoji: '📋' },
          { label: 'Pendientes',     value: conteo.pendiente,  key: 'pendiente',  emoji: '⏳' },
          { label: 'Fabricando',     value: conteo.fabricando, key: 'fabricando', emoji: '🔨' },
          { label: 'Terminados',     value: conteo.terminado,  key: 'terminado',  emoji: '✅' },
        ].map(s => (
          <div
            key={s.key}
            className={`${styles.statCard} ${filtro === s.key ? styles.statActive : ''}`}
            onClick={() => setFiltro(s.key)}
          >
            <span className={styles.statEmoji}>{s.emoji}</span>
            <span className={styles.statValue}>{s.value}</span>
            <span className={styles.statLabel}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Error */}
      {error && <div className={styles.errorBox}>{error}</div>}

      {/* Table */}
      <div className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <h3>
            {filtro === 'todos' ? 'Todos los pedidos' : `Pedidos: ${filtro}`}
            <span className={styles.count}>{pedidosFiltrados.length}</span>
          </h3>
        </div>

        {loading ? (
          <div className={styles.loading}>Cargando pedidos...</div>
        ) : pedidosFiltrados.length === 0 ? (
          <div className={styles.empty}>
            {filtro === 'todos' ? 'No hay pedidos registrados aún.' : `No hay pedidos en estado "${filtro}".`}
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Cliente</th>
                  <th>Producto</th>
                  <th>Teléfono</th>
                  <th>Medio de pago</th>
                  <th>Hora contacto</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {pedidosFiltrados.map(p => (
                  <tr key={p.id}>
                    <td className={styles.tdId}>#{p.id}</td>
                    <td className={styles.tdCliente}>
                      <span className={styles.clienteNombre}>{p.nombre} {p.apellido}</span>
                    </td>
                    <td>{p.producto}</td>
                    <td>{p.telefono}</td>
                    <td>{p.medio_pago}</td>
                    <td>{p.hora_contacto}</td>
                    <td className={styles.tdFecha}>{p.fecha_registro}</td>
                    <td>
                      <select
                        className={styles.estadoSelect}
                        value={p.estado}
                        onChange={e => cambiarEstado(p.id, e.target.value)}
                        style={{
                          background: ESTADO_STYLE[p.estado]?.bg,
                          color: ESTADO_STYLE[p.estado]?.color,
                        }}
                      >
                        {ESTADOS.map(e => (
                          <option key={e} value={e}>{e.charAt(0).toUpperCase() + e.slice(1)}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button
                        className={styles.deleteBtn}
                        onClick={() => eliminarPedido(p.id, `${p.nombre} ${p.apellido}`)}
                        title="Eliminar pedido"
                      >
                        🗑
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  )
}
