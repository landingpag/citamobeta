"use client";

import { useEffect, useState } from "react";
import { CalendarDays, DollarSign, LogOut, MessageCircle, Plus, Trash2, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAgendaStore } from "@/lib/store";
import type { User } from "@supabase/supabase-js";
import type { Appointment } from "@/lib/types";
import { Button, Input, Select } from "@/components/ui";

export default function BarberPortal() {
  const store = useAgendaStore();
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // For demo / when no auth_user_id linked yet: allow selecting which collaborator I am
  const [selectedBarberId, setSelectedBarberId] = useState<string>("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  // Try to auto-detect my collaborator from authUserId, with fallback to email match for robustness (so even if auth_user_id link is missing/wrong, email match works)
  const myBarberFromAuth = store.barbers.find((b) => 
    (b.authUserId && user && b.authUserId === user.id) ||
    (b.email && user && user.email && b.email.toLowerCase() === user.email.toLowerCase())
  );
  const currentBarber = myBarberFromAuth || (selectedBarberId ? store.getBarber(selectedBarberId) : null);

  const isOwner = !!(user && store.businessUserId && store.userId === store.businessUserId);
  const hasBarberData = store.barbers.length > 0;

  // Lock to own data for real collaborators; selector only for owner simulation
  useEffect(() => {
    if (myBarberFromAuth && selectedBarberId) {
      setSelectedBarberId("");
    }
  }, [myBarberFromAuth, selectedBarberId]);

  // Only this collaborator's appointments (today + future)
  const myAppointments = store.appointments
    .filter((a) => currentBarber && a.barberId === currentBarber.id)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

  const today = new Date().toISOString().slice(0, 10);
  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + 6);
  const maxDateStr = maxDate.toISOString().slice(0, 10);
  const todaysAppointments = myAppointments.filter((a) => a.date === today);

  // Simple commission calculation for this period (month)
  const month = today.slice(0, 7);
  const mySales = store.sales.filter((s) => s.barberId === currentBarber?.id && s.createdAt.startsWith(month));
  const totalSales = mySales.reduce((sum, s) => sum + s.total, 0);
  const commissionRate = currentBarber?.commissionRate ?? 0;
  const commissionEarned = Math.round(totalSales * (commissionRate / 100));
  const base = currentBarber?.baseSalary ?? 0;
  const periodLabel = currentBarber?.salaryPeriod === "monthly" ? "este mes" : "esta semana";

  // Premium date and time helpers for week
  const getWeekDays = () => {
    const days = [];
    const d = new Date(today);
    for (let i = 0; i < 7; i++) {
      const dateStr = d.toISOString().slice(0, 10);
      const dayName = d.toLocaleDateString('es-ES', { weekday: 'short' });
      const dayNum = d.getDate();
      days.push({
        date: dateStr,
        label: `${dayName} ${dayNum}`,
        isToday: dateStr === today
      });
      d.setDate(d.getDate() + 1);
    }
    return days;
  };

  const generateTimeSlots = (start: string, end: string) => {
    const slots: string[] = [];
    let [h, m] = start.split(':').map(Number);
    const [endH, endM] = end.split(':').map(Number);
    while (h < endH || (h === endH && m <= endM)) {
      if ([0, 15, 30].includes(m)) {  // only 00-15-30 as requested
        slots.push(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`);
      }
      m += 15;
      if (m >= 60) {
        m = 0;
        h++;
      }
    }
    return slots;
  };

  const weekDays = getWeekDays().filter((day) => {
    if (!currentBarber) return true;
    const dow = new Date(day.date).getDay();
    return currentBarber.workDays.includes(dow);
  });

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
    if (loginError) setError(loginError.message);
    setLoading(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
    setSelectedBarberId("");
  }

  function updateStatus(appointmentId: string, status: Appointment["status"]) {
    store.updateAppointmentStatus(appointmentId, status);
  }

  function deleteAppointment(appointmentId: string) {
    if (!confirm("¿Borrar esta cita?")) return;
    store.deleteAppointment(appointmentId);
  }

  // Very simple "add appointment for me" (owner user context still used behind the scenes)
  const [showAdd, setShowAdd] = useState(false);
  const [newClientName, setNewClientName] = useState("");
  const [newWhatsapp, setNewWhatsapp] = useState("");
  const [newDate, setNewDate] = useState(today);
  const [newTime, setNewTime] = useState("10:00");
  const [newServiceId, setNewServiceId] = useState(currentBarber?.serviceIds[0] ?? "");

  function quickAdd() {
    if (!currentBarber || !newClientName) return;
    const service = store.getService(newServiceId);
    if (!service) return;

    const day = new Date(newDate).getDay();
    if (!currentBarber.workDays.includes(day)) {
      alert("Ese día no es laboral para ti. Elige un día de tus días laborales.");
      return;
    }

    store.createAppointment({
      name: newClientName,
      whatsapp: newWhatsapp || "0000000000",
      serviceId: newServiceId,
      barberId: currentBarber.id,
      date: newDate,
      time: newTime,
      status: "confirmada",
    });

    setNewClientName("");
    setNewWhatsapp("");
    setNewDate(today);
    setShowAdd(false);
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-ink text-white flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          {/* Brand header matching the Citamo look */}
          <div className="mb-10 text-center">
            <div className="mx-auto mb-4 h-14 w-14 rounded-2xl bg-gradient-to-br from-[#43D9AD] to-[#FF6B6B] flex items-center justify-center">
              <span className="text-2xl font-bold text-ink tracking-tighter">C</span>
            </div>
            <div className="text-4xl font-extrabold tracking-[-1.5px]">Citamo</div>
            <p className="mt-2 text-white/60">Acceso para colaboradores</p>
            <p className="text-xs text-white/40 mt-1">Tu agenda, tus comisiones, tus citas.</p>
          </div>

          <div className="rounded-3xl bg-white/5 border border-white/10 p-6 backdrop-blur">
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="text-sm font-medium text-white/70 mb-1.5 block">Correo electrónico</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-2xl bg-white/5 border border-white/10 px-4 py-3.5 text-white placeholder:text-white/40 focus:outline-none focus:border-[#43D9AD] transition"
                  placeholder="colaborador@ejemplo.com"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-white/70 mb-1.5 block">Contraseña</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-2xl bg-white/5 border border-white/10 px-4 py-3.5 text-white placeholder:text-white/40 focus:outline-none focus:border-[#43D9AD] transition"
                  placeholder="••••••••"
                  required
                />
              </div>

              {error && (
                <div className="rounded-2xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-400">
                  {error}
                </div>
              )}

              <Button 
                type="submit" 
                disabled={loading} 
                className="w-full h-14 rounded-2xl bg-[#FF6B6B] text-white font-semibold text-base hover:bg-[#E85C5C] active:scale-[0.985] transition disabled:opacity-60"
              >
                {loading ? "Ingresando..." : "Entrar a mi agenda"}
              </Button>
            </form>
          </div>

          <p className="text-center text-[11px] text-white/40 mt-8 leading-tight">
            Ingresa con las credenciales que te proporcionó el dueño.<br />
            Cada colaborador tiene su cuenta individual.
          </p>
        </div>
      </main>
    );
  }

  // Logged in - Enriched Colaborador view (premium mobile-first, matching Citamo brand)
  return (
    <main className="min-h-screen bg-ink text-white pb-20">
      {/* Premium sticky header */}
      <div className="sticky top-0 z-50 border-b border-white/10 bg-ink/95 backdrop-blur-md">
        <div className="max-w-md mx-auto flex items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5">
              <img 
                src="/brand/citamo-logo.jpg" 
                alt="Citamo" 
                className="h-7 object-contain" 
              />
              <div>
                <div className="font-semibold text-lg leading-none tracking-tight">Citamo</div>
                <div className="text-[10px] text-white/50 -mt-0.5">para colaboradores</div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 text-right">
            <div>
              <div className="text-sm font-medium">{currentBarber?.name || "Colaborador"}</div>
              <div className="text-[10px] text-white/50">Mi agenda</div>
            </div>
            <button 
              onClick={handleLogout} 
              className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white/5 text-white/60 hover:bg-white/10 hover:text-white active:bg-white/15 transition"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto p-4 space-y-6">
        {/* Barber selector (demo until auth_user_id is linked) */}
        {!currentBarber && isOwner && hasBarberData && (
          <div className="rounded-2xl bg-white/5 p-4">
            <div className="text-sm mb-2 text-white/70">¿Quién eres? (solo para pruebas como dueño)</div>
            <select
              className="w-full rounded-xl bg-white/5 border border-white/10 p-3 text-white"
              value={selectedBarberId}
              onChange={(e) => setSelectedBarberId(e.target.value)}
            >
              <option value="">Selecciona un colaborador para simular</option>
              {store.barbers.filter(b => b.active).map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
            <p className="text-[10px] text-white/40 mt-2">Como dueño puedes simular cualquier colaborador. Colaboradores con su login individual nunca ven esto.</p>
          </div>
        )}

        {!currentBarber && (!isOwner || !hasBarberData) && user && (
          <div className="rounded-2xl bg-red-500/10 border border-red-500/20 p-4 text-center">
            <p className="text-red-400">Tu cuenta no está vinculada como colaborador de este negocio.</p>
            <p className="text-sm text-white/60 mt-1">Inicia sesión con el correo y contraseña individual que te asignó el administrador. Solo verás tu propia información.</p>
            <button onClick={handleLogout} className="mt-3 text-sm underline">Cerrar sesión</button>
          </div>
        )}

        {currentBarber && (
          <>
            {/* Hero commission & salary card - premium look */}
            <div className="rounded-3xl bg-gradient-to-br from-[#43D9AD]/10 via-white/5 to-transparent border border-[#43D9AD]/20 p-6">
              <div className="flex items-start justify-between">
                <div>
                  <div className="uppercase text-[10px] tracking-[1.5px] text-[#43D9AD]/80 font-medium">Mis resultados {periodLabel}</div>
                  <div className="mt-2 text-5xl font-semibold tracking-[-2px] text-white tabular-nums">
                    ${commissionEarned}
                  </div>
                  <div className="text-sm text-white/60 mt-0.5">comisiones</div>
                </div>
                <div className="text-right">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-xs text-white/70">
                    <DollarSign size={14} /> Sueldo base
                  </div>
                  <div className="mt-1 text-2xl font-semibold text-white/90 tabular-nums">+${base}</div>
                  <div className="text-[10px] text-white/50">{currentBarber.salaryPeriod}</div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs">
                <div className="text-white/50">
                  {mySales.length} venta{mySales.length === 1 ? "" : "s"} este período
                </div>
                <div className="font-medium text-[#43D9AD]">{commissionRate}% comisión</div>
              </div>
            </div>

            {/* Quick action */}
            <button
              onClick={() => {
                setNewDate(today);
                const slots = generateTimeSlots(currentBarber.startTime, currentBarber.endTime);
                setNewTime(slots[0] || "10:00");
                setShowAdd(true);
              }}
              className="w-full flex items-center justify-center gap-3 rounded-3xl bg-[#FF6B6B] py-4 text-lg font-semibold text-white active:bg-[#E85C5C] active:scale-[0.985] transition shadow-lg shadow-[#FF6B6B]/30"
            >
              <Plus size={22} />
              Agregar cita rápida
            </button>

            {/* Hoy section - rich cards */}
            <div>
              <div className="flex items-baseline justify-between mb-4 px-1">
                <div>
                  <span className="font-semibold text-xl">Hoy</span>
                  <span className="ml-2 text-sm text-white/50">({todaysAppointments.length} citas)</span>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full bg-white/5 text-white/60">{today}</span>
              </div>

              {todaysAppointments.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-white/15 bg-white/5 p-8 text-center">
                  <div className="mx-auto mb-3 h-10 w-10 rounded-2xl bg-white/5 flex items-center justify-center">
                    <CalendarDays size={20} className="text-white/40" />
                  </div>
                  <p className="text-sm text-white/60">No tienes citas programadas para hoy.</p>
                  <p className="text-xs text-white/40 mt-1">¡Buen momento para descansar o preparar el día!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {todaysAppointments.map((apt) => {
                    const client = store.getClient(apt.clientId);
                    const service = store.getService(apt.serviceId);

                    const statusColors = {
                      pendiente: "bg-amber-500/10 text-amber-400 border-amber-500/20",
                      confirmada: "bg-[#43D9AD]/10 text-[#43D9AD] border-[#43D9AD]/20",
                      atendida: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
                      cancelada: "bg-red-500/10 text-red-400 border-red-500/20",
                    } as const;

                    return (
                      <div key={apt.id} className="group rounded-3xl bg-white/5 border border-white/10 p-5 active:bg-white/10 transition">
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2.5">
                              <div className="font-mono text-3xl font-semibold tabular-nums tracking-[-1px]">{apt.time}</div>
                              <div className={`text-[10px] font-semibold px-2.5 py-px rounded-full border ${statusColors[apt.status] || "bg-white/5"}`}>
                                {apt.status.toUpperCase()}
                              </div>
                            </div>

                            <div className="mt-3">
                              <div className="font-semibold text-lg leading-tight truncate">{client?.name || "Cliente"}</div>
                              <div className="text-sm text-[#43D9AD] mt-0.5">{service?.name}</div>
                              {client?.whatsapp && (
                                <a href={`https://wa.me/52${client.whatsapp.replace(/\D/g, "")}`} target="_blank" className="inline-flex items-center gap-1 text-xs text-white/50 hover:text-[#43D9AD] mt-1.5">
                                  <MessageCircle size={13} /> {client.whatsapp}
                                </a>
                              )}
                            </div>

                            {apt.notes && (
                              <div className="mt-3 text-sm text-white/60 line-clamp-2 border-l-2 border-white/10 pl-3">
                                {apt.notes}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Action bar - big touch targets */}
                        <div className="mt-5 grid grid-cols-4 gap-2 text-sm font-medium">
                          {apt.status !== "confirmada" && (
                            <button 
                              onClick={() => updateStatus(apt.id, "confirmada")} 
                              className="col-span-1 rounded-2xl bg-white/5 py-3 text-white/90 active:bg-[#43D9AD] active:text-black transition"
                            >
                              Confirmar
                            </button>
                          )}
                          {apt.status !== "atendida" && (
                            <button 
                              onClick={() => updateStatus(apt.id, "atendida")} 
                              className="col-span-1 rounded-2xl bg-[#43D9AD] py-3 text-black font-semibold active:bg-[#36b38a] transition"
                            >
                              Atendida
                            </button>
                          )}
                          <button 
                            onClick={() => updateStatus(apt.id, "cancelada")} 
                            className="col-span-1 rounded-2xl bg-white/5 py-3 text-white/90 active:bg-white/10 transition"
                          >
                            Cancelar
                          </button>
                          <button 
                            onClick={() => deleteAppointment(apt.id)} 
                            className="col-span-1 rounded-2xl bg-red-500/10 text-red-400 py-3 active:bg-red-500/20 transition flex items-center justify-center"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Próximas citas */}
            <div>
              <div className="px-1 mb-3 flex items-center justify-between">
                <div className="font-semibold">Próximas citas</div>
                <div className="text-xs text-white/40">{myAppointments.filter(a => a.date !== today).length} más</div>
              </div>

              {myAppointments.filter(a => a.date !== today).length === 0 ? (
                <div className="text-sm text-white/40 px-1 py-3">No tienes más citas programadas.</div>
              ) : (
                <div className="space-y-[1px] rounded-3xl overflow-hidden border border-white/10 bg-white/5">
                  {myAppointments.filter(a => a.date !== today).slice(0, 5).map((apt) => {
                    const client = store.getClient(apt.clientId);
                    const service = store.getService(apt.serviceId);
                    return (
                      <div key={apt.id} className="flex items-center justify-between bg-white/5 px-5 py-4 text-sm border-b border-white/10 last:border-none">
                        <div className="min-w-0">
                          <div className="font-medium truncate">{client?.name}</div>
                          <div className="text-xs text-white/50">{apt.date.slice(5)} · {apt.time} · {service?.name}</div>
                        </div>
                        <button 
                          onClick={() => updateStatus(apt.id, "cancelada")} 
                          className="text-xs px-4 py-2 rounded-2xl bg-white/5 text-white/70 active:bg-red-500/10 active:text-red-400 transition"
                        >
                          Cancelar
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {/* Add quick appointment modal - enriched */}
        {showAdd && currentBarber && (
          <div className="fixed inset-0 bg-black/70 flex items-end justify-center z-[60] p-4" onClick={() => setShowAdd(false)}>
            <div className="bg-ink border border-white/10 rounded-3xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="font-semibold text-xl">Agregar cita</div>
                  <div className="text-sm text-white/50">Para {currentBarber.name} (dentro de la semana)</div>
                </div>
                <button onClick={() => { setShowAdd(false); setNewDate(today); }} className="text-white/50 hover:text-white p-1"><X size={22} /></button>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="text-xs font-medium tracking-wider text-white/60 uppercase block mb-1.5">Nombre del cliente</label>
                  <Input 
                    value={newClientName} 
                    onChange={(e) => setNewClientName(e.target.value)} 
                    placeholder="Nombre completo" 
                    className="bg-white/5 border-white/10 text-lg h-14" 
                  />
                </div>

                <div>
                  <label className="text-xs font-medium tracking-wider text-white/60 uppercase block mb-1.5">Fecha (semana en curso)</label>
                  <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1 snap-x snap-mandatory">
                    {weekDays.map((day) => (
                      <button
                        key={day.date}
                        onClick={() => {
                          setNewDate(day.date);
                          const slots = generateTimeSlots(currentBarber.startTime, currentBarber.endTime);
                          setNewTime(slots[0] || "10:00");
                        }}
                        className={`flex-shrink-0 min-w-[68px] px-3 py-2 rounded-2xl text-center text-sm font-medium border transition-all snap-start active:scale-95 ${
                          newDate === day.date 
                            ? 'bg-[#FF6B6B] text-white border-[#FF6B6B] shadow-sm' 
                            : 'bg-white/5 border-white/10 text-white/80 hover:bg-white/10'
                        }`}
                      >
                        <div>{day.label}</div>
                        {day.isToday && <div className="text-[9px] opacity-70 mt-0.5">Hoy</div>}
                      </button>
                    ))}
                  </div>
                </div>

                {newDate && newTime && (
                  <div className="text-center text-sm -my-1">
                    <span className="text-white/50">Seleccionado: </span>
                    <span className="font-semibold text-[#43D9AD]">{newDate} • {newTime}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium tracking-wider text-white/60 uppercase block mb-1.5">WhatsApp</label>
                    <Input 
                      value={newWhatsapp} 
                      onChange={(e) => setNewWhatsapp(e.target.value)} 
                      placeholder="5512345678" 
                      className="bg-white/5 border-white/10" 
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium tracking-wider text-white/60 uppercase block mb-1.5">Hora</label>
                    <div className="grid grid-cols-3 gap-1.5 max-h-[140px] overflow-y-auto pr-1">
                      {generateTimeSlots(currentBarber.startTime, currentBarber.endTime).map((time) => (
                        <button
                          key={time}
                          onClick={() => setNewTime(time)}
                          className={`py-2.5 rounded-2xl text-sm font-medium border transition-all active:scale-[0.96] ${
                            newTime === time 
                              ? 'bg-[#43D9AD] text-ink border-[#43D9AD] font-semibold shadow-sm' 
                              : 'bg-white/5 border-white/10 text-white/90 hover:bg-white/10'
                          }`}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium tracking-wider text-white/60 uppercase block mb-1.5">Servicio</label>
                  <Select 
                    value={newServiceId} 
                    onChange={(e) => setNewServiceId(e.target.value)} 
                    className="bg-white/5 border-white/10 h-14 text-base"
                  >
                    {currentBarber.serviceIds.map((sid) => {
                      const s = store.getService(sid);
                      return s ? <option key={sid} value={sid}>{s.name} — ${s.price}</option> : null;
                    })}
                  </Select>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-3">
                <Button variant="ghost" onClick={() => { setShowAdd(false); setNewDate(today); }} className="h-14 text-base">Cancelar</Button>
                <Button 
                  onClick={quickAdd} 
                  disabled={!newClientName} 
                  className="h-14 text-base bg-[#FF6B6B] hover:bg-[#E85C5C] text-white"
                >
                  Guardar cita
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Subtle bottom bar */}
      <div className="fixed bottom-0 left-0 right-0 border-t border-white/10 bg-ink/95 backdrop-blur py-3 text-center text-[10px] text-white/40 max-w-md mx-auto">
        Citamo • Menos caos, más crecimiento
      </div>
    </main>
  );
}
