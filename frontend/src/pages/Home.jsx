import { useNavigate } from 'react-router-dom'
import styles from './Home.module.css'

const features = [
  {
    icon: '💬',
    title: 'Asistente 24/7',
    desc: 'Nuestro chatbot con IA responde tus preguntas en cualquier momento del día, sin esperas.'
  },
  {
    icon: '📋',
    title: 'Cotización Automática',
    desc: 'Recibe tu cotización personalizada al instante según tus medidas, material y acabado.'
  },
  {
    icon: '🪵',
    title: 'Materiales Premium',
    desc: 'MDF, madera sólida y melamina con acabados lacados, naturales y enchapados.'
  },
  {
    icon: '📊',
    title: 'Gestión Inteligente',
    desc: 'Panel de control con análisis de productos más consultados y registro de ventas.'
  }
]

const products = [
  { name: 'Closets', emoji: '🚪', desc: 'Personalizados a tu espacio' },
  { name: 'Cocinas', emoji: '🍳', desc: 'Modulares e integrales' },
  { name: 'Camas', emoji: '🛏️', desc: 'Con cajones y cabeceros' },
  { name: 'Escritorios', emoji: '💼', desc: 'Para trabajo y estudio' },
  { name: 'Salas', emoji: '🛋️', desc: 'Muebles a la medida' },
  { name: 'Baños', emoji: '🪥', desc: 'Vanitorios y gabinetes' },
]

export default function Home() {
  const navigate = useNavigate()

  return (
    <div className={styles.page}>

      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroBg} />
        <div className={styles.heroContent}>
          <span className={styles.badge}>✦ Sistema Inteligente 24/7</span>
          <h1 className={styles.heroTitle}>
            Muebles a la medida,<br />
            <em>cotizados al instante</em>
          </h1>
          <p className={styles.heroSub}>
            Dinos qué necesitas y nuestro asistente con IA te guía paso a paso para
            obtener tu cotización personalizada sin esperar.
          </p>
          <div className={styles.heroActions}>
            <button className={styles.btnPrimary} onClick={() => navigate('/chat')}>
              Hablar con el asistente →
            </button>
            <button className={styles.btnSecondary} onClick={() => navigate('/dashboard')}>
              Ver dashboard
            </button>
          </div>
        </div>
        <div className={styles.heroVisual}>
          <div className={styles.chatPreview}>
            <div className={styles.chatHeader}>
              <div className={styles.chatDot} />
              <span>Asistente Muebles Osorio</span>
              <span className={styles.onlineBadge}>● En línea</span>
            </div>
            <div className={styles.chatBody}>
              <div className={styles.msgBot}>¡Hola! ¿En qué te puedo ayudar hoy? 👋</div>
              <div className={styles.msgUser}>Quiero cotizar un closet</div>
              <div className={styles.msgBot}>¡Con gusto! ¿Qué dimensiones aproximadas tienes en mente?</div>
              <div className={styles.quickBtns}>
                <span>2m × 2.4m</span>
                <span>1.5m × 2m</span>
                <span>Personalizado</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>¿Qué ofrece nuestra plataforma?</h2>
        <div className={styles.featuresGrid}>
          {features.map((f, i) => (
            <div key={i} className={styles.featureCard}>
              <span className={styles.featureIcon}>{f.icon}</span>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Products */}
      <section className={styles.sectionDark}>
        <div className={styles.sectionInner}>
          <h2 className={styles.sectionTitleLight}>Nuestros productos</h2>
          <p className={styles.sectionSub}>Todo fabricado a la medida en nuestro taller en Colombia</p>
          <div className={styles.productsGrid}>
            {products.map((p, i) => (
              <div key={i} className={styles.productCard} onClick={() => navigate('/chat')}>
                <span className={styles.productEmoji}>{p.emoji}</span>
                <h3>{p.name}</h3>
                <p>{p.desc}</p>
                <span className={styles.productCta}>Cotizar →</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className={styles.ctaBanner}>
        <h2>¿Listo para cotizar tu mueble?</h2>
        <p>Nuestro asistente está disponible ahora mismo</p>
        <button className={styles.btnPrimary} onClick={() => navigate('/chat')}>
          Iniciar cotización gratis →
        </button>
      </section>

    </div>
  )
}
