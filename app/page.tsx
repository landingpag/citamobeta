import Link from "next/link";
import { CalendarDays, LockKeyhole, Sparkles, ArrowRight, Users, Clock, TrendingUp } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen bg-ink text-white overflow-hidden">
      {/* Premium nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-ink/95 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img 
              src="/brand/citamo-logo.jpg" 
              alt="Citamo" 
              className="h-7 object-contain" 
            />
          </div>
          <div className="flex items-center gap-4 text-sm">
            <Link href="#features" className="text-white/70 hover:text-white transition">Características</Link>
            <Link href="#how" className="text-white/70 hover:text-white transition">Cómo funciona</Link>
            <Link href="/reservar" className="px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-sm font-medium transition">Reservar cita</Link>
            <Link href="/admin" className="px-4 py-1.5 rounded-full bg-[#FF6B6B] text-white text-sm font-semibold hover:bg-[#E85C5C] transition flex items-center gap-2">
              Acceder al panel <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero - premium brand aligned, using vertical logo + visual */}
      <section className="pt-16 min-h-[100dvh] flex items-center relative">
        <div className="mx-auto max-w-7xl px-6 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-4 py-1 text-xs tracking-[2px] text-white/60 mb-6">
                <Sparkles size={14} className="text-[#43D9AD]" /> MARCA PREMIUM
              </div>
              <h1 className="text-[72px] leading-[1.05] font-semibold tracking-[-3.5px] font-display">
                Menos caos.<br />Más crecimiento.
              </h1>
              <p className="mt-6 max-w-[42ch] text-2xl text-white/80 font-light">
                La plataforma que hace sentir tu negocio <span className="brand-gradient font-medium">organizado</span> y a tus clientes <span className="text-[#43D9AD]">felices</span>.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link href="/reservar" className="premium-button inline-flex h-14 items-center justify-center gap-3 rounded-2xl bg-[#FF6B6B] px-8 text-base font-semibold text-white active:bg-[#E85C5C]">
                <CalendarDays size={20} /> Reservar ahora
              </Link>
              <Link href="/admin" className="premium-button inline-flex h-14 items-center justify-center gap-3 rounded-2xl border border-white/15 bg-white/5 px-8 text-base font-semibold hover:bg-white/10">
                <LockKeyhole size={20} /> Panel del dueño
              </Link>
              <Link href="/colaborador" className="inline-flex h-14 items-center justify-center gap-3 rounded-2xl border border-[#43D9AD]/30 bg-[#43D9AD]/5 px-8 text-base font-semibold text-[#43D9AD] hover:bg-[#43D9AD]/10">
                Acceso para colaboradores
              </Link>
            </div>

            <div className="flex items-center gap-8 text-xs text-white/50">
              <div>Barberías • Salones • Estéticas • Consultorios • Pilates</div>
              <div className="hidden sm:block h-px w-8 bg-white/20" />
              <div>Confianza de cientos de negocios</div>
            </div>
          </div>

          {/* Right visual - use hero visual + subtle premium treatment */}
          <div className="relative">
            <div className="aspect-[16/10] rounded-3xl overflow-hidden border border-white/10 shadow-2xl shadow-black/60">
              <img 
                src="/brand/hero-visual.jpg" 
                alt="Profesional usando Citamo en salón premium" 
                className="w-full h-full object-cover" 
              />
              <div className="absolute inset-0 bg-gradient-to-br from-ink/70 via-transparent to-transparent" />
              <div className="absolute bottom-8 right-8 bg-ink/90 backdrop-blur border border-white/10 rounded-2xl p-4 text-xs">
                <div className="flex items-center gap-2 text-[#43D9AD]">
                  <div className="w-2 h-2 bg-[#43D9AD] rounded-full animate-pulse" /> En vivo ahora
                </div>
                <div className="text-white/80 mt-1">+47 citas agendadas hoy</div>
              </div>
            </div>
            <div className="absolute -bottom-6 -left-6 hidden lg:block">
              <img src="/brand/logo-hero-vertical.jpeg" alt="Citamo vertical logo" className="h-[120px] w-auto opacity-90" />
            </div>
          </div>
        </div>
      </section>

      {/* Trust / social proof - premium minimal */}
      <div className="border-y border-white/10 bg-white/[0.015] py-4">
        <div className="mx-auto max-w-5xl px-6 flex flex-wrap justify-center items-center gap-x-12 gap-y-4 text-xs tracking-[3px] text-white/40 font-medium">
          GENUINOS MID • DEIVI • NATALIA ESTÉTICA • BARBERÍA ELITE • PILATES FLOW • +120 MÁS
        </div>
      </div>

      {/* Features - enriched premium cards, using brand values */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-20">
        <div className="text-center mb-12">
          <div className="text-[#43D9AD] text-xs tracking-[3px] mb-3">DISEÑADO PARA NEGOCIOS REALES</div>
          <h2 className="text-5xl font-semibold tracking-[-1.5px] font-display">Todo lo que tu negocio necesita.<br />En una sola plataforma premium.</h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            { icon: CalendarDays, title: "Agenda inteligente", desc: "Bloqueos automáticos, disponibilidad real en tiempo real, recordatorios por WhatsApp." },
            { icon: Users, title: "Colaboradores conectados", desc: "Cada profesional ve solo lo suyo. Comisiones automáticas. Acceso seguro individual." },
            { icon: TrendingUp, title: "Crecimiento medible", desc: "Reportes claros, tickets, lealtad de clientes, inventario y ventas en un vistazo." },
          ].map((f, i) => (
            <div key={i} className="premium-card rounded-3xl p-8 group">
              <div className="brand-icon w-11 h-11 rounded-2xl bg-white/5 flex items-center justify-center mb-6 text-[#43D9AD] group-hover:bg-[#43D9AD] group-hover:text-ink transition">
                <f.icon size={22} />
              </div>
              <div className="text-2xl font-semibold tracking-tight mb-3">{f.title}</div>
              <div className="text-white/70 leading-relaxed text-[15px]">{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Visual proof - dashboard mock + brand feel */}
      <section className="bg-white/[0.015] border-y border-white/10 py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <div className="uppercase text-xs tracking-[3px] text-[#FF6B6B] mb-3">LA EXPERIENCIA QUE TUS CLIENTES MERECEN</div>
              <h3 className="text-4xl font-semibold tracking-[-1px] leading-tight">Una interfaz que transmite confianza y profesionalismo desde el primer clic.</h3>
              <p className="mt-4 text-white/60 max-w-md">Diseño inspirado directamente en nuestro brandbook: limpio, moderno, con el carácter premium que tu negocio representa.</p>
              <Link href="/reservar" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#43D9AD] hover:text-white transition">Ver flujo de reservas <ArrowRight size={16} /></Link>
            </div>
            <div className="lg:col-span-7 rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
              <img src="/brand/dashboard-mock.jpeg" alt="Dashboard premium Citamo" className="w-full" />
            </div>
          </div>
        </div>
      </section>

      {/* How it works - simple premium steps */}
      <section id="how" className="mx-auto max-w-5xl px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-semibold tracking-[-1px] font-display">Reserva en 3 pasos. Tan simple como debe ser.</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {["Elige servicio y profesional", "Selecciona día y hora disponible", "Confirma y recibe recordatorio"].map((step, i) => (
            <div key={i} className="premium-card p-8 rounded-3xl text-center">
              <div className="mx-auto w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-[#FF6B6B] mb-6 font-mono text-sm tracking-widest">0{i+1}</div>
              <div className="text-xl font-medium">{step}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA - premium */}
      <div className="border-t border-white/10 py-16 bg-gradient-to-b from-transparent to-white/[0.02]">
        <div className="text-center max-w-xl mx-auto px-6">
          <div className="text-[#43D9AD] text-sm tracking-[2px] mb-2">PRUEBA GRATIS HOY</div>
          <h2 className="text-4xl font-semibold tracking-[-1px] mb-4">Menos caos. Más crecimiento.</h2>
          <p className="text-white/70 mb-8">Únete a los negocios que ya sienten la diferencia de una plataforma hecha para premium.</p>
          <div className="flex justify-center gap-3">
            <Link href="/reservar" className="premium-button px-8 h-14 rounded-2xl bg-white text-ink font-semibold flex items-center">Empezar a reservar</Link>
            <Link href="/admin" className="premium-button px-8 h-14 rounded-2xl border border-white/20 hover:bg-white/5">Acceder como dueño</Link>
          </div>
          <p className="text-[10px] text-white/40 mt-6">Sin tarjeta. Cancela cuando quieras.</p>
        </div>
      </div>

      {/* Footer with brand consistency */}
      <footer className="border-t border-white/10 py-8 text-center text-xs text-white/40">
        © Citamo — Tu negocio, organizado. Tus clientes, felices. <span className="mx-2">·</span> Hecho con precisión.
      </footer>
    </main>
  );
}
