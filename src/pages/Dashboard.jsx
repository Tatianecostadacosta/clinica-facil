import { useState, useEffect } from "react"
import { supabase } from "../supabase"

export default function Dashboard({ session, onAgendar }) {
  const [agendamentos, setAgendamentos] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from("agendamentos")
      .select("*, medicos(nome, crm, especialidades(nome))")
      .eq("paciente_id", session.user.id)
      .order("data_hora", { ascending: false })
      .then(({ data }) => {
        setAgendamentos(data || [])
        setLoading(false)
      })
  }, [session])

  async function cancelar(id) {
    await supabase.from("agendamentos").update({ status: "cancelado" }).eq("id", id)
    setAgendamentos(a => a.map(x => x.id === id ? { ...x, status: "cancelado" } : x))
  }

  const proximas = agendamentos.filter(a => ["marcado", "confirmado"].includes(a.status))
  const historico = agendamentos.filter(a => ["cancelado", "concluido"].includes(a.status))

  const badgeClass = {
    marcado: "badge badge-marcado",
    confirmado: "badge badge-confirmado",
    cancelado: "badge badge-cancelado",
    concluido: "badge badge-concluido",
  }

  const badgeLabel = {
    marcado: "Marcado",
    confirmado: "Confirmado",
    cancelado: "Cancelado",
    concluido: "Concluído",
  }

  function formatData(str) {
    if (!str) return ""
    return new Date(str).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })
  }

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Olá, {session.user.email.split("@")[0]} 👋</h1>
          <p className="page-subtitle">Gerencie suas consultas em um só lugar</p>
        </div>
        <button className="btn-primary" onClick={onAgendar}>+ Agendar Consulta</button>
      </div>

      {/* Stats */}
      <div className="grid-3" style={{ marginBottom: 28 }}>
        {[
          { label: "Total de consultas", valor: agendamentos.length },
          { label: "Próximas consultas", valor: proximas.length },
          { label: "Concluídas", valor: agendamentos.filter(a => a.status === "concluido").length },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-number">{s.valor}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Próximas consultas */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="section-divider">📅 Próximas Consultas</div>

        {loading ? (
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Carregando...</p>
        ) : proximas.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px 0" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>📭</div>
            <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Nenhuma consulta agendada.</p>
            <button className="btn-primary" style={{ marginTop: 16 }} onClick={onAgendar}>Agendar agora</button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {proximas.map(a => (
              <div key={a.id} style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "16px 20px", borderRadius: 10, border: "1px solid var(--border)",
                background: "var(--glass)", transition: "all 0.2s"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: 10,
                    background: "linear-gradient(135deg, rgba(37,99,235,0.3), rgba(14,165,233,0.2))",
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20
                  }}>
                    {a.tipo === "online" ? "📱" : "🏥"}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, color: "var(--text-primary)", fontSize: 14 }}>
                      {a.medicos?.nome}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
                      {a.medicos?.especialidades?.nome} · {formatData(a.data_hora)}
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span className={badgeClass[a.status]}>{badgeLabel[a.status]}</span>
                  {a.status !== "cancelado" && (
                    <button onClick={() => cancelar(a.id)} style={{
                      padding: "5px 12px", borderRadius: 6, border: "1px solid rgba(244,63,94,0.3)",
                      background: "rgba(244,63,94,0.08)", color: "#fb7185", fontSize: 12,
                      fontWeight: 600, cursor: "pointer", fontFamily: "inherit"
                    }}>
                      Cancelar
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Histórico */}
      {historico.length > 0 && (
        <div className="card">
          <div className="section-divider">🕓 Histórico</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {historico.map(a => (
              <div key={a.id} style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "14px 18px", borderRadius: 10, border: "1px solid var(--border)",
                opacity: 0.65
              }}>
                <div>
                  <div style={{ fontWeight: 500, color: "var(--text-primary)", fontSize: 14 }}>
                    {a.medicos?.nome}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
                    {a.medicos?.especialidades?.nome} · {formatData(a.data_hora)}
                  </div>
                </div>
                <span className={badgeClass[a.status]}>{badgeLabel[a.status]}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
