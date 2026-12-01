import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-600.css';
import '@fontsource/dm-sans/latin-700.css';
import '@fontsource/fraunces/latin-400.css';
import '@fontsource/fraunces/latin-400-italic.css';
import './style.css';

const links = [
  ['carta', 'La carta'],
  ['galeria', 'Galería'],
  ['visita', 'Visítanos'],
  ['contacto', 'Contacto'],
];

const menu = [
  {
    name: 'Cafés',
    items: [
      ['Espresso', 'Intenso, corto y dulce.', '2,00'],
      ['Flat white', 'Doble espresso y leche sedosa.', '3,40'],
      ['Café de filtro', 'Origen de temporada, preparado a mano.', '3,80'],
    ],
  },
  {
    name: 'Desayunos',
    items: [
      ['Tostada de tomate', 'Pan de masa madre, tomate y aceite de oliva.', '4,80'],
      ['Tostada de aguacate', 'Aguacate, limón y semillas tostadas.', '7,20'],
      ['Yogur con granola', 'Granola de la casa y fruta de temporada.', '5,90'],
    ],
  },
  {
    name: 'Repostería',
    items: [
      ['Croissant de mantequilla', 'Hojaldre dorado y recién hecho.', '2,90'],
      ['Bizcocho de limón', 'Tierno, con un glaseado ligero.', '3,80'],
      ['Roll de canela', 'Canela y glaseado de vainilla.', '4,20'],
    ],
  },
];

function Brand() {
  return <a className="brand" href="#inicio" aria-label="La Esquina Café, inicio">
    <img src="/brand/logotipo.svg" width="403" height="72" alt="" />
  </a>;
}

function Gesture({ name, height = 62 }) {
  return <img className="gesture" src={'/gestos/' + name + '.svg'} width="100" height={height}
    alt="" loading="lazy" decoding="async" />;
}

function Header() {
  const [open, setOpen] = useState(false);
  return <header className="header" id="inicio">
    <div className="wrap header-inner">
      <Brand />
      <button className="nav-toggle" type="button" aria-controls="primary-nav" aria-expanded={open}
        onClick={() => setOpen(!open)}>{open ? 'Cerrar' : 'Menú'} <span aria-hidden="true">{open ? '×' : '≡'}</span></button>
      <nav className={open ? 'nav is-open' : 'nav'} id="primary-nav" aria-label="Navegación principal"
        onKeyDown={(event) => {
          if (event.key === 'Escape' && open) {
            setOpen(false);
            document.querySelector('.nav-toggle').focus();
          }
        }}>
        {links.map(([id, label]) => <a key={id} href={'#' + id} onClick={() => setOpen(false)}>{label}</a>)}
      </nav>
    </div>
  </header>;
}

function Menu() {
  return <section className="menu-section" id="carta" aria-labelledby="menu-title">
    <div className="wrap">
      <div className="section-heading centered">
        <div className="gesture-kicker"><Gesture name="grano" /><p className="eyebrow">La carta</p></div>
        <h2 id="menu-title">Algo rico <em>cada día.</em></h2>
        <p>Café de especialidad, desayunos sin prisa y el olor de la mantequilla recién horneada.</p>
      </div>
      <div className="menu-grid">
        {menu.map((category) => <div className="menu-category" key={category.name}>
          <h3>{category.name}</h3>
          <ul>
            {category.items.map(([name, description, price]) => <li key={name}>
              <span className="dish"><strong>{name}</strong><span>{description}</span></span>
              <span className="price">{price} €</span>
            </li>)}
          </ul>
        </div>)}
      </div>
    </div>
  </section>;
}

function Contact() {
  const [status, setStatus] = useState({ kind: 'idle', text: '' });
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (status.kind === 'pending') return;
    const fields = Object.fromEntries(new FormData(form));
    setStatus({ kind: 'pending', text: 'Enviando mensaje…' });
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
        signal: AbortSignal.timeout(12000),
      });
      const result = await response.json();
      if (!response.ok || !result.id) throw new Error(result.error || 'Inténtalo de nuevo más tarde.');
      form.reset();
      setStatus({ kind: 'success', text: '¡Gracias! Tu mensaje de prueba se ha guardado.' });
    } catch (error) {
      const text = error.name === 'TimeoutError' || error instanceof TypeError || error instanceof SyntaxError
        ? 'No se pudo confirmar el envío. Espera un momento e inténtalo de nuevo.'
        : error.message;
      setStatus({ kind: 'error', text });
    }
  }
  return <section className="contact" id="contacto" aria-labelledby="contact-title">
    <div className="wrap contact-grid">
      <div className="section-heading">
        <p className="eyebrow">Contacto</p>
        <h2 id="contact-title">Cuéntanos.<br /><em>Te leemos.</em></h2>
        <p>Puedes probar el formulario con datos inventados. Esta cafetería es ficticia.</p>
      </div>
      <form className="contact-form" onSubmit={submit}>
        <div className="field-pair">
          <label>Nombre<input name="name" autoComplete="name" required maxLength={100} placeholder="Tu nombre" /></label>
          <label>Correo electrónico<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="tu@email.com" /></label>
        </div>
        <label>Mensaje<textarea name="message" rows={4} minLength={10} maxLength={2000} required placeholder="Escribe tu mensaje" /></label>
        <div hidden><label>Empresa<input name="company" tabIndex={-1} autoComplete="off" /></label></div>
        <button className="button primary" disabled={status.kind === 'pending'} type="submit">
          {status.kind === 'pending' ? 'Enviando…' : 'Enviar mensaje'}
        </button>
        <p className={'form-status ' + status.kind} role="status">{status.text}</p>
      </form>
    </div>
  </section>;
}

function App() {
  return <>
    <a className="skip" href="#contenido">Saltar al contenido</a>
    <Header />
    <main id="contenido">
      <section className="hero wrap" aria-labelledby="hero-title">
        <div className="hero-content">
          <p className="eyebrow"><span aria-hidden="true"></span> Café de barrio en Madrid</p>
          <h1 id="hero-title">Tu pausa<br className="wide-break" /> favorita, <em>a la vuelta de<br className="wide-break" /> la esquina.</em></h1>
          <p className="hero-copy">Café de especialidad, repostería recién hecha y una mesa donde el día baja el ritmo.</p>
          <div className="hero-actions">
            <a className="button primary" href="#carta">Ver la carta</a>
            <a className="text-link" href="#visita">Planear mi visita</a>
          </div>
        </div>
        <figure className="hero-figure">
          <img src="/images/fachada.webp" width="1536" height="1024" fetchPriority="high"
            alt="Fachada verde oliva y terraza de La Esquina Café bañadas por el sol" />
          <figcaption>La Esquina Café <span aria-hidden="true">·</span> Madrid</figcaption>
        </figure>
      </section>
      <section className="intro" aria-labelledby="intro-title">
        <div className="wrap intro-grid">
          <div>
            <div className="gesture-kicker"><p className="eyebrow">Nuestra esquina</p><Gesture name="vapor" /></div>
            <h2 id="intro-title">Qué bien <em>que viniste.</em></h2>
          </div>
          <p>Hay días que empiezan con un café en la barra y otros que piden una mesa junto a la ventana. En La Esquina hay sitio para los dos, con café molido al momento y algo recién salido del horno.</p>
        </div>
      </section>
      <Menu />
      <section className="gallery wrap" id="galeria" aria-labelledby="gallery-title">
        <div className="section-heading gallery-heading">
          <div><p className="eyebrow">Galería</p><h2 id="gallery-title">Así es <em>nuestra esquina.</em></h2></div>
          <Gesture name="luz" height={83} />
        </div>
        <div className="gallery-grid">
          <figure><img src="/images/cafe.webp" width="716" height="724" loading="lazy" decoding="async" alt="Taza de café de cerámica con un dibujo de leche" /><figcaption>El primer café</figcaption></figure>
          <figure><img src="/images/croissant.webp" width="716" height="724" loading="lazy" decoding="async" alt="Croissants dorados sobre una bandeja" /><figcaption>Recién salido del horno</figcaption></figure>
          <figure><img src="/images/interior.webp" width="716" height="724" loading="lazy" decoding="async" alt="Mesas de madera dentro de la cafetería" /><figcaption>Una mesa para quedarte</figcaption></figure>
        </div>
      </section>
      <section className="visit" id="visita" aria-labelledby="visit-title">
        <div className="wrap visit-grid">
          <div className="section-heading"><p className="eyebrow">Visítanos</p><h2 id="visit-title">Nos vemos<br /> <em>en la esquina.</em></h2></div>
          <div>
            <h3>Horarios</h3>
            <dl className="hours"><div><dt>Lunes a viernes</dt><dd>08:00–19:00</dd></div><div><dt>Sábado y domingo</dt><dd>09:00–18:00</dd></div></dl>
          </div>
          <div>
            <h3>Ubicación</h3>
            <address>Calle del Grano, 12<br />Madrid, España</address>
            <p className="location-note">Dirección ficticia para esta demo.</p>
          </div>
        </div>
      </section>
      <Contact />
    </main>
    <footer className="footer">
      <div className="wrap footer-inner"><Brand /><p>Cafetería ficticia · Madrid</p><a className="text-link" href="#contacto">Contacto</a></div>
    </footer>
  </>;
}

createRoot(document.getElementById('root')).render(<App />);

