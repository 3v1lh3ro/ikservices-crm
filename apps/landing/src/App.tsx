import { useState, useEffect, useRef } from 'react';
import {
  HiMenu, HiX, HiPhone, HiMail, HiLocationMarker,
  HiArrowRight, HiCheckCircle, HiChevronDown,
} from 'react-icons/hi';
import {
  FaInstagram, FaFacebook, FaTiktok, FaWhatsapp,
} from 'react-icons/fa';

// ── Config ────────────────────────────────────────────────────────────────────
const CRM_URL = import.meta.env.VITE_CRM_URL || 'http://localhost:5173';
const WP = 'https://ikservices.com.co/wp-content/uploads';

const LOGO = `${WP}/2025/04/ik-services-logo-web2_Mesa-de-trabajo-1-110x105.png`;
const TEAM_PHOTO = `${WP}/2025/04/08fe6665-93dd-4966-9aaa-3e94c0bcd3a5-scaled-e1743539074787-1024x955.jpg`;

const SERVICES = [
  {
    icon: `${WP}/2025/03/documento.gif`,
    title: 'Obligaciones MinTIC',
    desc: 'Presentación y gestión completa de tus obligaciones ante el Ministerio TIC: SER, HECAA, CRC y más.',
    color: 'from-blue-500/10 to-brand-500/5',
  },
  {
    icon: `${WP}/2025/03/grafico-de-linea.gif`,
    title: 'Consultoría Comercial',
    desc: 'Estrategias de crecimiento, captación de clientes y posicionamiento para tu ISP en el mercado colombiano.',
    color: 'from-brand-500/10 to-yellow-500/5',
  },
  {
    icon: `${WP}/2025/03/equilibrar-1.gif`,
    title: 'Consultoría Jurídica',
    desc: 'Asesoría legal especializada en telecomunicaciones: contratos, actas, estatutos y requerimientos normativos.',
    color: 'from-purple-500/10 to-brand-500/5',
  },
  {
    icon: `${WP}/2025/03/edc.gif`,
    title: 'Consultoría Contable',
    desc: 'Gestión tributaria, declaraciones, nómina electrónica, facturación electrónica y estados financieros.',
    color: 'from-green-500/10 to-brand-500/5',
  },
  {
    icon: `${WP}/2025/04/velocidad-wifi-1.gif`,
    title: 'Compra y Venta de ISP',
    desc: 'Acompañamiento en procesos de adquisición, venta y valoración de proveedores de internet.',
    color: 'from-red-500/10 to-brand-500/5',
  },
  {
    icon: `${WP}/2025/04/administracion-de-empresas.gif`,
    title: 'Liquidación y Creación',
    desc: 'Creación y liquidación de empresas ISP con todos los procesos legales y administrativos requeridos.',
    color: 'from-teal-500/10 to-brand-500/5',
  },
];

const NAV_LINKS = ['Inicio', 'Servicios', 'Nosotros', 'Contacto'];

// ── Navbar ────────────────────────────────────────────────────────────────────
function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  const scroll = (id: string) => {
    setOpen(false);
    document.getElementById(id.toLowerCase())?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-dark/95 backdrop-blur-md shadow-lg shadow-black/30' : 'bg-transparent'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <img src={LOGO} alt="IK Services" className="h-12 w-auto" />
            <div className="hidden sm:block">
              <p className="text-xs font-semibold tracking-widest text-brand-500 uppercase">IK Services</p>
              <p className="text-[10px] text-gray-400 tracking-wider">Especialistas en ISP</p>
            </div>
          </div>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-8">
            {NAV_LINKS.map(link => (
              <button
                key={link}
                onClick={() => scroll(link)}
                className="text-sm font-medium text-gray-300 hover:text-brand-500 transition-colors"
              >
                {link}
              </button>
            ))}
          </div>

          {/* CTA + mobile */}
          <div className="flex items-center gap-3">
            <a
              href={CRM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-dark hover:bg-brand-400 transition-all hover:shadow-lg hover:shadow-brand-500/25 active:scale-95"
            >
              <span className="hidden sm:inline">Acceder al</span> CRM
              <HiArrowRight className="h-4 w-4" />
            </a>
            <button
              onClick={() => setOpen(o => !o)}
              className="lg:hidden rounded-lg p-2 text-gray-300 hover:bg-dark-200"
            >
              {open ? <HiX className="h-6 w-6" /> : <HiMenu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="lg:hidden border-t border-brand-500/20 bg-dark-100/98 backdrop-blur-md px-4 pb-6 pt-4">
          {NAV_LINKS.map(link => (
            <button
              key={link}
              onClick={() => scroll(link)}
              className="block w-full py-3 text-left text-base font-medium text-gray-300 hover:text-brand-500 border-b border-white/5"
            >
              {link}
            </button>
          ))}
          <a
            href={CRM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-brand-500 py-3 text-sm font-bold text-dark"
          >
            Acceder al CRM <HiArrowRight className="h-4 w-4" />
          </a>
        </div>
      )}
    </nav>
  );
}

// ── Hero ──────────────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section
      id="inicio"
      className="relative min-h-screen flex items-center overflow-hidden"
    >
      {/* Background gradients */}
      <div className="absolute inset-0 bg-dark" />
      <div className="absolute inset-0 bg-gradient-to-br from-brand-500/5 via-transparent to-transparent" />
      <div className="absolute top-0 right-0 h-[600px] w-[600px] rounded-full bg-brand-500/5 blur-[120px]" />
      <div className="absolute bottom-0 left-0 h-[400px] w-[400px] rounded-full bg-blue-500/5 blur-[100px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left */}
          <div className="animate-fade-up">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-brand-400">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-500 animate-pulse" />
              Empresa Nariñense · Especialistas en ISP
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-tight">
              <span className="text-white">Transformamos la</span>
              <br />
              <span className="text-gradient">Consultoría ISP</span>
              <br />
              <span className="text-white">en Colombia</span>
            </h1>

            <p className="mt-6 text-lg text-gray-400 leading-relaxed max-w-xl">
              Somos una empresa orgullosamente Nariñense comprometida con brindar
              soluciones integrales de consultoría para proveedores de servicios
              de internet en Colombia.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <button
                onClick={() => document.getElementById('servicios')?.scrollIntoView({ behavior: 'smooth' })}
                className="flex items-center gap-2 rounded-lg bg-brand-500 px-6 py-3.5 text-sm font-bold text-dark hover:bg-brand-400 transition-all hover:shadow-xl hover:shadow-brand-500/30 active:scale-95"
              >
                Ver Servicios <HiArrowRight className="h-4 w-4" />
              </button>
              <a
                href={CRM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-lg border border-brand-500/40 px-6 py-3.5 text-sm font-bold text-brand-400 hover:bg-brand-500/10 transition-all"
              >
                Acceder al CRM
              </a>
            </div>

            {/* Quick contact */}
            <div className="mt-10 flex flex-wrap gap-6">
              <a
                href="https://wa.me/573238091612"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-gray-400 hover:text-green-400 transition-colors"
              >
                <FaWhatsapp className="h-4 w-4 text-green-500" /> 323 809 1612
              </a>
              <a
                href="mailto:Comercial02@ikservices.com.co"
                className="flex items-center gap-2 text-sm text-gray-400 hover:text-brand-400 transition-colors"
              >
                <HiMail className="h-4 w-4 text-brand-500" /> Comercial02@ikservices.com.co
              </a>
            </div>
          </div>

          {/* Right — team photo */}
          <div className="relative animate-fade-in">
            {/* Decorative gold ring */}
            <div className="absolute -inset-4 rounded-2xl border border-brand-500/20" />
            <div className="absolute -inset-8 rounded-3xl border border-brand-500/10" />

            <div className="relative overflow-hidden rounded-2xl gold-border">
              <img
                src={TEAM_PHOTO}
                alt="Equipo IK Services"
                className="w-full h-[520px] object-cover object-center"
              />
              {/* Overlay gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-dark/80 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <p className="text-sm font-semibold text-brand-400 uppercase tracking-wider">Nuestro Equipo</p>
                <p className="text-white font-bold text-lg mt-1">Profesionales comprometidos con tu crecimiento</p>
              </div>
            </div>

            {/* Floating badge */}
            <div className="absolute -top-4 -right-4 glass rounded-xl px-4 py-3 text-center animate-float">
              <p className="text-2xl font-black text-brand-500">ISP</p>
              <p className="text-[10px] text-gray-400 uppercase tracking-widest">Expertos</p>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-gray-600 animate-bounce">
          <HiChevronDown className="h-5 w-5" />
        </div>
      </div>
    </section>
  );
}

// ── Services ──────────────────────────────────────────────────────────────────
function Services() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.1 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <section id="servicios" className="relative py-28 bg-dark-100">
      <div className="section-divider absolute top-0 left-0 right-0" />

      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[800px] rounded-full bg-brand-500/3 blur-[150px]" />

      <div ref={ref} className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <p className="text-brand-500 text-sm font-semibold uppercase tracking-widest mb-3">Lo que hacemos</p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white">
            Nuestras <span className="text-gradient">Líneas de Servicio</span>
          </h2>
          <p className="mt-4 text-gray-400 max-w-2xl mx-auto">
            Soluciones especializadas para que tu ISP opere con cumplimiento, eficiencia y crecimiento sostenido.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map((s, i) => (
            <div
              key={s.title}
              className={`group glass rounded-2xl p-7 hover:border-brand-500/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-500/10 ${
                visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
              }`}
              style={{ transitionDelay: `${i * 80}ms`, transition: 'opacity 0.5s, transform 0.5s' }}
            >
              <div className={`mb-5 inline-flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-to-br ${s.color} border border-brand-500/20`}>
                <img src={s.icon} alt={s.title} className="h-9 w-9 object-contain" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2 group-hover:text-brand-400 transition-colors">
                {s.title}
              </h3>
              <p className="text-sm text-gray-400 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="section-divider absolute bottom-0 left-0 right-0" />
    </section>
  );
}

// ── About ─────────────────────────────────────────────────────────────────────
function About() {
  const values = [
    'Compromiso con el cumplimiento normativo de tu empresa',
    'Equipo multidisciplinar: legal, contable, comercial y técnico',
    'Conocimiento profundo del ecosistema ISP colombiano',
    'Acompañamiento personalizado en cada etapa de tu negocio',
  ];

  return (
    <section id="nosotros" className="relative py-28 bg-dark overflow-hidden">
      <div className="absolute bottom-0 right-0 h-[500px] w-[500px] rounded-full bg-brand-500/5 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Image */}
          <div className="relative order-2 lg:order-1">
            <div className="absolute -inset-3 rounded-3xl border border-brand-500/15 rotate-1" />
            <div className="relative overflow-hidden rounded-2xl gold-border">
              <img src={TEAM_PHOTO} alt="Equipo IK Services" className="w-full h-[480px] object-cover object-top" />
              <div className="absolute inset-0 bg-gradient-to-r from-dark/60 to-transparent" />
            </div>
            {/* Stats card */}
            <div className="absolute -bottom-6 -right-6 glass rounded-2xl p-5 text-center min-w-[140px]">
              <p className="text-4xl font-black text-brand-500">6</p>
              <p className="text-xs text-gray-400 uppercase tracking-wider mt-1">Líneas de<br />Consultoría</p>
            </div>
          </div>

          {/* Text */}
          <div className="order-1 lg:order-2">
            <p className="text-brand-500 text-sm font-semibold uppercase tracking-widest mb-3">Quiénes somos</p>
            <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight">
              Empresa Nariñense con <span className="text-gradient">visión nacional</span>
            </h2>
            <p className="mt-6 text-gray-400 leading-relaxed">
              Somos <strong className="text-white">IK Services (Innovative Key Services)</strong>, una empresa
              orgullosamente Nariñense comprometida con brindar soluciones integrales de consultoría para
              los proveedores de servicios de internet (ISP) en Colombia.
            </p>
            <p className="mt-4 text-gray-400 leading-relaxed">
              Desde <strong className="text-white">Pasto, Nariño</strong>, atendemos ISPs en todo el
              territorio nacional, acompañándolos en el cumplimiento de sus obligaciones MinTIC,
              su gestión contable, jurídica, comercial y técnica.
            </p>

            <ul className="mt-8 space-y-3">
              {values.map(v => (
                <li key={v} className="flex items-start gap-3 text-sm text-gray-300">
                  <HiCheckCircle className="h-5 w-5 shrink-0 text-brand-500 mt-0.5" />
                  {v}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap gap-4">
              <button
                onClick={() => document.getElementById('contacto')?.scrollIntoView({ behavior: 'smooth' })}
                className="flex items-center gap-2 rounded-lg bg-brand-500 px-6 py-3 text-sm font-bold text-dark hover:bg-brand-400 transition-all"
              >
                Contáctanos <HiArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Contact ───────────────────────────────────────────────────────────────────
function Contact() {
  return (
    <section id="contacto" className="relative py-28 bg-dark-100">
      <div className="section-divider absolute top-0 left-0 right-0" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <p className="text-brand-500 text-sm font-semibold uppercase tracking-widest mb-3">Hablemos</p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white">
            ¿Listo para <span className="text-gradient">crecer tu ISP?</span>
          </h2>
          <p className="mt-4 text-gray-400 max-w-xl mx-auto">
            Escríbenos o llámanos. Nuestro equipo está listo para asesorarte sin costo inicial.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {[
            {
              icon: <FaWhatsapp className="h-7 w-7 text-green-400" />,
              label: 'WhatsApp',
              value: '323 809 1612',
              href: 'https://wa.me/573238091612',
              btn: 'Escríbenos',
              color: 'hover:border-green-500/40',
            },
            {
              icon: <HiMail className="h-7 w-7 text-brand-500" />,
              label: 'Correo Electrónico',
              value: 'Comercial02@ikservices.com.co',
              href: 'mailto:Comercial02@ikservices.com.co',
              btn: 'Enviar correo',
              color: 'hover:border-brand-500/40',
            },
            {
              icon: <HiLocationMarker className="h-7 w-7 text-blue-400" />,
              label: 'Ubicación',
              value: 'Pasto – Nariño, Colombia',
              href: 'https://maps.google.com/?q=Pasto+Narino+Colombia',
              btn: 'Ver en mapa',
              color: 'hover:border-blue-500/40',
            },
          ].map(c => (
            <a
              key={c.label}
              href={c.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`group glass rounded-2xl p-8 text-center flex flex-col items-center gap-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${c.color}`}
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-white/5">
                {c.icon}
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-gray-500 mb-1">{c.label}</p>
                <p className="font-semibold text-white text-sm">{c.value}</p>
              </div>
              <span className="mt-auto text-xs font-semibold text-brand-400 group-hover:text-brand-300">
                {c.btn} →
              </span>
            </a>
          ))}
        </div>

        {/* Big WhatsApp CTA */}
        <div className="text-center">
          <a
            href="https://wa.me/573238091612?text=Hola%2C%20necesito%20asesor%C3%ADa%20para%20mi%20ISP"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 rounded-2xl bg-green-500 px-10 py-5 text-base font-bold text-white hover:bg-green-400 transition-all hover:shadow-2xl hover:shadow-green-500/30 active:scale-95"
          >
            <FaWhatsapp className="h-6 w-6" />
            Solicitar Asesoría por WhatsApp
          </a>
          <p className="mt-4 text-xs text-gray-500">Sin costo · Respuesta en menos de 2 horas</p>
        </div>
      </div>

      <div className="section-divider absolute bottom-0 left-0 right-0" />
    </section>
  );
}

// ── Footer ────────────────────────────────────────────────────────────────────
function Footer() {
  const scroll = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <footer className="bg-dark pt-16 pb-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 pb-12 border-b border-white/5">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-5">
              <img src={LOGO} alt="IK Services" className="h-14 w-auto" />
              <div>
                <p className="font-bold text-white">IK Services</p>
                <p className="text-xs text-brand-500">Innovative Key Services</p>
              </div>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed max-w-xs">
              Especialistas en consultoría integral para proveedores de internet (ISP) en Colombia.
              Empresa orgullosamente Nariñense.
            </p>
            <div className="flex gap-4 mt-6">
              {[
                { icon: <FaInstagram />, href: 'https://instagram.com/innovativekeyservice', label: 'Instagram' },
                { icon: <FaFacebook />, href: 'https://facebook.com/profile.php?id=61557166529244', label: 'Facebook' },
                { icon: <FaTiktok />, href: 'https://tiktok.com/@innovative.key.se', label: 'TikTok' },
                { icon: <FaWhatsapp />, href: 'https://wa.me/573238091612', label: 'WhatsApp' },
              ].map(s => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-gray-400 hover:bg-brand-500 hover:text-dark transition-all"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Servicios */}
          <div>
            <p className="text-sm font-semibold text-white uppercase tracking-wider mb-5">Servicios</p>
            <ul className="space-y-3 text-sm text-gray-400">
              {SERVICES.map(s => (
                <li key={s.title}>
                  <button
                    onClick={() => scroll('servicios')}
                    className="hover:text-brand-400 transition-colors text-left"
                  >
                    {s.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Empresa + CRM */}
          <div>
            <p className="text-sm font-semibold text-white uppercase tracking-wider mb-5">Empresa</p>
            <ul className="space-y-3 text-sm text-gray-400 mb-8">
              {['Inicio', 'Nosotros', 'Contacto'].map(l => (
                <li key={l}>
                  <button onClick={() => scroll(l.toLowerCase())} className="hover:text-brand-400 transition-colors">
                    {l}
                  </button>
                </li>
              ))}
              <li>
                <a href="https://checkout.wompi.co/l/VPOS_I6w5IX" target="_blank" rel="noopener noreferrer" className="hover:text-brand-400 transition-colors">
                  Pagos PSE
                </a>
              </li>
            </ul>

            {/* CRM access box */}
            <div className="glass rounded-xl p-4">
              <p className="text-xs text-gray-400 mb-2">¿Eres cliente o empleado?</p>
              <a
                href={CRM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-lg bg-brand-500 py-2.5 text-xs font-bold text-dark hover:bg-brand-400 transition-all w-full"
              >
                Acceder al CRM <HiArrowRight className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-8 text-xs text-gray-600">
          <p>© {new Date().getFullYear()} IK Services – Innovative Key Services. Todos los derechos reservados.</p>
          <div className="flex gap-6">
            <a href="https://ikservices.com.co/tratamiento-de-datos" target="_blank" rel="noopener noreferrer" className="hover:text-brand-500 transition-colors">
              Tratamiento de Datos
            </a>
            <a href="https://ikservices.com.co/terminos-y-condiciones" target="_blank" rel="noopener noreferrer" className="hover:text-brand-500 transition-colors">
              Términos y Condiciones
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <>
      <Navbar />
      <Hero />
      <Services />
      <About />
      <Contact />
      <Footer />
    </>
  );
}
