"use client";

import { AdminAuth } from "@/components/admin-auth";
import { AdminDashboard } from "@/components/admin-dashboard";
import { useAgendaStore } from "@/lib/store";

export default function AdminPage() {
  const store = useAgendaStore();

  return (
    <AdminAuth description="Acceso privado para administrar citas, servicios y profesionales de Citamo.">
      <AdminDashboard store={store} />
    </AdminAuth>
  );
}
