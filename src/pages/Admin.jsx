import { useState, useEffect } from "react"
import { supabase } from "../supabase"

const STATUS = {
  marcado:   { cls: "badge badge-marcado",    label: "Marcado"    },
  confirmado:{ cls: "badge badge-confirmado", label: "Confirmado" },
  cancelado: { cls: "badge badge-cancelado",  label: "Cancelado"  },
  concluido: { cls: "badge badge-concluido",  label: "Concluído"  },
}

const ABA_ITEMS = [
  ["agendamentos", "📅 Agendamentos"],
  ["medicos",      "👨‍⚕️ Médicos"],
  ["horarios",     "🕐 Horários"],
  ["usuarios",     "👥 Usuários"],
  ["relatorios",   "📊 Relatórios"],
]

export default function Admin({ onVoltar, session }) {
  const [aba, setAba] = useState("agendamentos")

  // ── Agendamentos ──
  const [agendamentos, setAgendamentos] = useState([])
  const [loadingAg, setLoadingAg] = useState(true)
  const [filtroData, setFiltroData] = useState(new Date().toISOString().split("T")[0])
  const [filtroStatus, setFiltroStatus] = useState("todos")
  const [busca, setBusca] = useState("")

  // ── Médicos ──
  const [medicos, setMedicos] = useState([])
  const [especialidades, setEspecialidades] = useState([])
  const [loadingMed, setLoadingMed] = useState(false)
  const [modalMedico, setModalMedico] = useState(null) // null | 'novo' | objeto
  const [formMedico, setFormMedico] = useState({ nome: "", crm: "", email: "", telefone: "", especialidade_id: "", valor_consulta: "", status: "ativo" })

  // ── Horários ──
  const [medicoSel, setMedicoSel] = useState("")
  const [horariosSalvos, setHorariosSalvos] = useState([])
  const DIAS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"]
  const HORAS = ["08:00","08:30","09:00","09:30","10:00","10:30","11:00","11:30","14:00","14:30","15:00","15:30","16:00","16:30","17:00"]

  // ── Usuários ──
  const [pacientes, setPacientes] = useState([])
  const [admins, setAdmins] = useState([])
  const [loadingUsr, setLoadingUsr] = useState(false)

  // ── Toast ──
  const [toast, setToast] = useState("")

  useEffect(() => { buscarAgendamentos() }, [filtroData])
  useEffect(() => {
    if (aba === "medicos") buscarMedicos()
    if (aba === "usuarios") buscarUsuarios()
    if (aba === "relatorios") buscarAgendamentos()
  }, [aba])

  // ── AGENDAMENTOS ──
  async function buscarAgendamentos() {
    setLoadingAg(true)
    const { data } = await supabase.from("agendamentos")
      .select("*, medicos(nome, crm, especialidades(nome)), pacientes(nome)")
      .gte("data_hora", filtroData + "T00:00:00")
      .lte("data_hora", filtroData + "T23:59:59")
      .order("data_hora")
    setAgendamentos(data || [])
    setLoadingAg(false)
  }

  async function atualizarStatus(id, status) {
    await supabase.from("agendamentos").update({ status }).eq("id", id)
    buscarAgendamentos()
    mostrarToast("Status atualizado!")
  }

  // ── MÉDICOS ──
  async function buscarMedicos() {
    setLoadingMed(true)
    const [{ data: m }, { data: e }] = await Promise.all([
      supabase.from("medicos").select("*, especialidades(nome)").order("nome"),
      supabase.from("especialidades").select("*").order("nome"),
    ])
    setMedicos(m || [])
    setEspecialidades(e || [])
    setLoadingMed(false)
  }

  async function salvarMedico() {
    if (!formMedico.nome || !formMedico.crm || !formMedico.especialidade_id) {
      mostrarToast("❌ Preencha nome, CRM e especialidade!")
      return
    }
    if (modalMedico === "novo") {
      await supabase.from("medicos").insert(formMedico)
      mostrarToast("✅ Médico cadastrado!")
    } else {
      await supabase.from("medicos").update(formMedico).eq("id", modalMedico.id)
      mostrarToast("✅ Médico atualizado!")
    }
    setModalMedico(null)
    buscarMedicos()
  }

  async function toggleStatusMedico(id, statusAtual) {
    const novo = statusAtual === "ativo" ? "inativo" : "ativo"
    await supabase.from("medicos").update({ status: novo }).eq("id", id)
    buscarMedicos()
    mostrarToast(`Médico ${novo === "ativo" ? "ativado" : "desativado"}!`)
  }

  function abrirModalMedico(medico) {
    if (medico === "novo") {
      setFormMedico({ nome: "", crm: "", email: "", telefone: "", especialidade_id: "", valor_consulta: "", status: "ativo" })
    } else {
      setFormMedico({ nome: medico.nome, crm: medico.crm, email: medico.email || "", telefone: medico.telefone || "", especialidade_id: medico.especialidade_id, valor_consulta: medico.valor_consulta || "", status: medico.status })
    }
    setModalMedico(medico)
  }

  // ── HORÁRIOS ──
  async function buscarHorarios(medicoId) {
    const { data } = await supabase.from("horarios_medico").select("*").eq("medico_id", medicoId)
    setHorariosSalvos(data || [])
  }

  async function toggleHorario(dia, hora) {
    const existe = horariosSalvos.find(h => h.dia_semana === dia && h.horario === hora)
    if (existe) {
      await supabase.from("horarios_medico").delete().eq("id", existe.id)
    } else {
      await supabase.from("horarios_medico").insert({ medico_id: medicoSel, dia_semana: dia, horario: hora })
    }
    buscarHorarios(medicoSel)
  }

  // ── USUÁRIOS ──
  async function buscarUsuarios() {
    setLoadingUsr(true)
    const [{ data: pacs }, { data: adms }] = await Promise.all([
      supabase.from("pacientes").select("id, nome"),
      supabase.from("admins").select("user_id, nome"),
    ])
    setPacientes(pacs || [])
    setAdmins(adms || [])
    setLoadingUsr(false)
  }

  function isAdmin(userId) { return admins.some(a => a.user_id === userId) }

  async function promover(userId, nome) {
    await supabase.from("admins").insert({ user_id: userId, nome })
    mostrarToast(`✅ ${nome} promovido a admin!`)
    buscarUsuarios()
  }

  async function removerAdmin(userId, nome) {
    await supabase.from("admins").delete().eq("user_id", userId)
    mostrarToast(`🗑️ ${nome} removido dos admins!`)
    buscarUsuarios()
  }

  function mostrarToast(msg) {
    setToast(msg)
    setTimeout(() => setToast(""), 3000)
  }

  const filtrados = agendamentos.filter(a => {
    const okStatus = filtroStatus === "todos" || a.status === filtroStatus
    const okBusca = !busca || a.pacientes?.nome?.toLowerCase().includes(busca.toLowerCase()) || a.medicos?.nome?.toLowerCase().includes(busca.toLowerCase())
    return okStatus && okBusca
  })

  const cnt = {
    total: agendamentos.length,
    marcado: agendamentos.filter(a => a.status === "marcado").length,
    confirmado: agendamentos.filter(a => a.status === "confirmado").length,
    cancelado: agendamentos.filter(a => a.status === "cancelado").length,
  }

  const s = {
    input: { width: "100%", padding: "10px 14px", borderRadius: 8, border: "1.5px solid var(--border)", background: "white", color: "#0a1628", fontSize: 14, fontFamily: "inherit", outline: "none", boxSizing: "border-box", colorScheme: "light" },
    label: { fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", display: "block", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.5px" },
  }

  return (
    <div>
      {/* Toast */}
      {toast && (
        <div style={{ position: "fixed", bottom: 28, right: 28, zIndex: 999, background: "#0a1628", color: "white", padding: "14px 20px", borderRadius: 12, fontSize: 14, fontWeight: 600, boxShadow: "0 8px 24px rgba(0,0,0,0.3)", display: "flex", alignItems: "center", gap: 10, animation: "slideIn 0.3s ease" }}>
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="page-header">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={onVoltar} className="back-btn">← Voltar</button>
          <div>
            <h1 className="page-title">⚕️ Painel Administrativo</h1>
            <p className="page-subtitle">Gerencie toda a clínica em um só lugar</p>
          </div>
        </div>
      </div>

      {/* Abas */}
      <div style={{ display: "flex", gap: 4, marginBottom: 24, background: "rgba(255,255,255,0.1)", borderRadius: 12, padding: 4, flexWrap: "wrap" }}>
        {ABA_ITEMS.map(([id, label]) => (
          <button key={id} onClick={() => setAba(id)} style={{
            padding: "9px 18px", borderRadius: 8, border: "none", cursor: "pointer",
            fontFamily: "inherit", fontSize: 13, fontWeight: 500, transition: "all 0.2s",
            background: aba === id ? "white" : "none",
            color: aba === id ? "#0a1628" : "rgba(255,255,255,0.75)",
            boxShadow: aba === id ? "0 2px 8px rgba(0,0,0,0.15)" : "none",
          }}>{label}</button>
        ))}
      </div>

      {/* ══ ABA AGENDAMENTOS ══ */}
      {aba === "agendamentos" && (
        <>
          <div className="grid-4" style={{ marginBottom: 24 }}>
            {[["Total hoje", cnt.total], ["Marcados", cnt.marcado], ["Confirmados", cnt.confirmado], ["Cancelados", cnt.cancelado]].map(([label, val]) => (
              <div key={label} className="stat-card">
                <div className="stat-number">{val}</div>
                <div className="stat-label">{label}</div>
              </div>
            ))}
          </div>
          <div className="filter-bar">
            <div className="filter-group">
              <label className="label">Data</label>
              <input type="date" style={{ ...s.input, width: "auto" }} value={filtroData} onChange={e => setFiltroData(e.target.value)} />
            </div>
            <div className="filter-group">
              <label className="label">Status</label>
              <select style={{ ...s.input, width: "auto", cursor: "pointer" }} value={filtroStatus} onChange={e => setFiltroStatus(e.target.value)}>
                <option value="todos">Todos</option>
                <option value="marcado">Marcado</option>
                <option value="confirmado">Confirmado</option>
                <option value="cancelado">Cancelado</option>
                <option value="concluido">Concluído</option>
              </select>
            </div>
            <div className="filter-group" style={{ flex: 1 }}>
              <label className="label">Buscar</label>
              <input type="text" style={s.input} placeholder="Paciente ou médico..." value={busca} onChange={e => setBusca(e.target.value)} />
            </div>
            <button className="btn-primary" style={{ alignSelf: "flex-end" }} onClick={buscarAgendamentos}>🔄 Atualizar</button>
          </div>
          <div className="table-wrap">
            <div className="table-header">
              <span className="table-title">
                {new Date(filtroData + "T12:00:00").toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
              </span>
              <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{filtrados.length} registro(s)</span>
            </div>
            {loadingAg ? <div style={{ padding: 40, textAlign: "center", color: "var(--text-muted)" }}>Carregando...</div>
            : filtrados.length === 0 ? (
              <div style={{ padding: 60, textAlign: "center" }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>📅</div>
                <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Nenhum agendamento encontrado.</p>
              </div>
            ) : (
              <table>
                <thead><tr>{["Horário","Paciente","Médico","Especialidade","Tipo","Pagamento","Status","Ações"].map(h => <th key={h}>{h}</th>)}</tr></thead>
                <tbody>
                  {filtrados.map(a => {
                    const st = STATUS[a.status] || STATUS.marcado
                    return (
                      <tr key={a.id}>
                        <td style={{ color: "var(--text-primary)", fontWeight: 600 }}>{a.data_hora?.slice(11,16)}</td>
                        <td>{a.pacientes?.nome || "—"}</td>
                        <td><div style={{ color: "var(--text-primary)" }}>{a.medicos?.nome}</div><div style={{ fontSize: 11, color: "var(--text-muted)" }}>{a.medicos?.crm}</div></td>
                        <td>{a.medicos?.especialidades?.nome || "—"}</td>
                        <td>{a.tipo === "online" ? "📱 Online" : "🏥 Presencial"}</td>
                        <td style={{ textTransform: "capitalize" }}>{a.forma_pagamento}</td>
                        <td><span className={st.cls}>{st.label}</span></td>
                        <td>
                          <div style={{ display: "flex", gap: 6 }}>
                            {a.status === "marcado" && <button onClick={() => atualizarStatus(a.id, "confirmado")} style={{ padding: "4px 10px", borderRadius: 6, border: "1px solid rgba(16,185,129,0.3)", background: "rgba(16,185,129,0.1)", color: "#34d399", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>✓ Confirmar</button>}
                            {a.status === "confirmado" && <button onClick={() => atualizarStatus(a.id, "concluido")} style={{ padding: "4px 10px", borderRadius: 6, border: "1px solid rgba(56,189,248,0.3)", background: "rgba(56,189,248,0.1)", color: "var(--accent)", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>✓ Concluir</button>}
                            {a.status !== "cancelado" && a.status !== "concluido" && <button onClick={() => atualizarStatus(a.id, "cancelado")} style={{ padding: "4px 10px", borderRadius: 6, border: "1px solid rgba(244,63,94,0.3)", background: "rgba(244,63,94,0.1)", color: "#fb7185", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>✕</button>}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {/* ══ ABA MÉDICOS ══ */}
      {aba === "medicos" && (
        <>
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
            <button className="btn-primary" onClick={() => abrirModalMedico("novo")}>+ Cadastrar Médico</button>
          </div>
          <div className="table-wrap">
            <div className="table-header">
              <span className="table-title">👨‍⚕️ Médicos cadastrados</span>
              <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{medicos.length} médico(s)</span>
            </div>
            {loadingMed ? <div style={{ padding: 40, textAlign: "center", color: "var(--text-muted)" }}>Carregando...</div>
            : medicos.length === 0 ? (
              <div style={{ padding: 60, textAlign: "center" }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>👨‍⚕️</div>
                <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Nenhum médico cadastrado.</p>
              </div>
            ) : (
              <table>
                <thead><tr>{["Nome","CRM","Especialidade","Valor","Status","Ações"].map(h => <th key={h}>{h}</th>)}</tr></thead>
                <tbody>
                  {medicos.map(m => (
                    <tr key={m.id}>
                      <td style={{ color: "var(--text-primary)", fontWeight: 500 }}>{m.nome}</td>
                      <td style={{ fontSize: 12, color: "var(--text-muted)" }}>{m.crm}</td>
                      <td>{m.especialidades?.nome || "—"}</td>
                      <td>R$ {m.valor_consulta}</td>
                      <td>
                        <span className={m.status === "ativo" ? "badge badge-confirmado" : "badge badge-cancelado"}>
                          {m.status === "ativo" ? "Ativo" : "Inativo"}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button onClick={() => abrirModalMedico(m)} style={{ padding: "4px 10px", borderRadius: 6, border: "1px solid rgba(56,189,248,0.3)", background: "rgba(56,189,248,0.1)", color: "var(--accent)", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>✏️ Editar</button>
                          <button onClick={() => toggleStatusMedico(m.id, m.status)} style={{ padding: "4px 10px", borderRadius: 6, border: m.status === "ativo" ? "1px solid rgba(244,63,94,0.3)" : "1px solid rgba(16,185,129,0.3)", background: m.status === "ativo" ? "rgba(244,63,94,0.1)" : "rgba(16,185,129,0.1)", color: m.status === "ativo" ? "#fb7185" : "#34d399", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                            {m.status === "ativo" ? "⛔ Desativar" : "✅ Ativar"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Modal Médico */}
          {modalMedico !== null && (
            <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
              <div style={{ background: "white", borderRadius: 16, padding: 32, width: "100%", maxWidth: 520, boxShadow: "0 24px 64px rgba(0,0,0,0.3)" }}>
                <h2 style={{ fontSize: 18, fontWeight: 700, color: "#0a1628", marginBottom: 24 }}>
                  {modalMedico === "novo" ? "➕ Novo Médico" : "✏️ Editar Médico"}
                </h2>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  {[["nome","Nome completo","text","Dr. Nome Sobrenome"],["crm","CRM","text","CRM-00000"],["email","E-mail","email","medico@clinica.com"],["telefone","Telefone","text","(00) 00000-0000"],["valor_consulta","Valor da consulta (R$)","number","250"]].map(([campo, label, tipo, ph]) => (
                    <div key={campo}>
                      <label style={s.label}>{label}</label>
                      <input style={s.input} type={tipo} placeholder={ph} value={formMedico[campo]}
                        onChange={e => setFormMedico(f => ({ ...f, [campo]: e.target.value }))} />
                    </div>
                  ))}
                  <div>
                    <label style={s.label}>Especialidade</label>
                    <select style={{ ...s.input, cursor: "pointer" }} value={formMedico.especialidade_id}
                      onChange={e => setFormMedico(f => ({ ...f, especialidade_id: e.target.value }))}>
                      <option value="">Selecione</option>
                      {especialidades.map(e => <option key={e.id} value={e.id}>{e.nome}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={s.label}>Status</label>
                    <select style={{ ...s.input, cursor: "pointer" }} value={formMedico.status}
                      onChange={e => setFormMedico(f => ({ ...f, status: e.target.value }))}>
                      <option value="ativo">Ativo</option>
                      <option value="inativo">Inativo</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 24 }}>
                  <button onClick={() => setModalMedico(null)} style={{ padding: "10px 20px", borderRadius: 8, border: "1px solid #e2e8f0", background: "white", cursor: "pointer", fontSize: 14, color: "#64748b", fontFamily: "inherit" }}>Cancelar</button>
                  <button onClick={salvarMedico} style={{ padding: "10px 24px", borderRadius: 8, border: "none", background: "linear-gradient(135deg, #2563eb, #38bdf8)", color: "white", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                    {modalMedico === "novo" ? "✅ Cadastrar" : "💾 Salvar"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* ══ ABA HORÁRIOS ══ */}
      {aba === "horarios" && (
        <div className="card">
          <div className="section-divider">🕐 Horários por Médico</div>
          <div style={{ marginBottom: 20 }}>
            <label style={s.label}>Selecione o médico</label>
            <select style={{ ...s.input, maxWidth: 360 }} value={medicoSel}
              onChange={e => { setMedicoSel(e.target.value); if (e.target.value) buscarHorarios(e.target.value) }}>
              <option value="">Escolha um médico...</option>
              {medicos.filter(m => m.status === "ativo").map(m => <option key={m.id} value={m.id}>{m.nome} — {m.especialidades?.nome}</option>)}
            </select>
          </div>

          {!medicoSel ? (
            <div style={{ textAlign: "center", padding: "40px 0", color: "var(--text-muted)" }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🕐</div>
              <p>Selecione um médico para configurar os horários</p>
            </div>
          ) : (
            <>
              <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 16 }}>
                Clique nos horários para ativar/desativar. <span style={{ color: "var(--accent)" }}>Azul = disponível</span>
              </p>
              {DIAS.map(dia => (
                <div key={dia} style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 8 }}>{dia}</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {HORAS.map(hora => {
                      const ativo = horariosSalvos.some(h => h.dia_semana === dia && h.horario === hora)
                      return (
                        <button key={hora} onClick={() => toggleHorario(dia, hora)} style={{
                          padding: "7px 14px", borderRadius: 8, fontSize: 13, fontFamily: "inherit", cursor: "pointer", transition: "all 0.15s",
                          background: ativo ? "linear-gradient(135deg, #2563eb, #38bdf8)" : "rgba(255,255,255,0.08)",
                          border: ativo ? "none" : "1px solid var(--border)",
                          color: ativo ? "white" : "var(--text-secondary)",
                          boxShadow: ativo ? "0 4px 12px rgba(37,99,235,0.35)" : "none",
                        }}>{hora}</button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      )}

      {/* ══ ABA USUÁRIOS ══ */}
      {aba === "usuarios" && (
        <div className="table-wrap">
          <div className="table-header">
            <span className="table-title">👥 Pacientes cadastrados</span>
            <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{pacientes.length} usuário(s)</span>
          </div>
          {loadingUsr ? <div style={{ padding: 40, textAlign: "center", color: "var(--text-muted)" }}>Carregando...</div>
          : (
            <table>
              <thead><tr>{["Nome","Perfil","Ação"].map(h => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {pacientes.map(p => {
                  const ehAdmin = isAdmin(p.id)
                  const ehEuMesmo = session?.user?.id === p.id
                  return (
                    <tr key={p.id}>
                      <td style={{ color: "var(--text-primary)", fontWeight: 500 }}>
                        {p.nome || "—"}
                        {ehEuMesmo && <span style={{ fontSize: 11, color: "var(--accent)", marginLeft: 8 }}>(você)</span>}
                      </td>
                      <td>
                        {ehAdmin
                          ? <span className="badge badge-confirmado">⚕️ Admin</span>
                          : <span className="badge badge-concluido">👤 Paciente</span>}
                      </td>
                      <td>
                        {ehEuMesmo ? <span style={{ fontSize: 12, color: "var(--text-muted)" }}>—</span>
                        : ehAdmin ? (
                          <button onClick={() => removerAdmin(p.id, p.nome)} style={{ padding: "5px 12px", borderRadius: 6, border: "1px solid rgba(244,63,94,0.3)", background: "rgba(244,63,94,0.1)", color: "#fb7185", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>🗑️ Remover Admin</button>
                        ) : (
                          <button onClick={() => promover(p.id, p.nome || "Admin")} style={{ padding: "5px 12px", borderRadius: 6, border: "1px solid rgba(16,185,129,0.3)", background: "rgba(16,185,129,0.1)", color: "#34d399", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>⬆️ Promover a Admin</button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* ══ ABA RELATÓRIOS ══ */}
      {aba === "relatorios" && (
        <>
          <div className="grid-4" style={{ marginBottom: 24 }}>
            {[
              ["Total de agendamentos", agendamentos.length, "📅"],
              ["Confirmados", agendamentos.filter(a => a.status === "confirmado").length, "✅"],
              ["Concluídos", agendamentos.filter(a => a.status === "concluido").length, "🏁"],
              ["Cancelados", agendamentos.filter(a => a.status === "cancelado").length, "❌"],
            ].map(([label, val, icon]) => (
              <div key={label} className="stat-card">
                <div style={{ fontSize: 28, marginBottom: 8 }}>{icon}</div>
                <div className="stat-number">{val}</div>
                <div className="stat-label">{label}</div>
              </div>
            ))}
          </div>
          <div className="grid-2">
            <div className="card">
              <div className="section-divider">👨‍⚕️ Médicos ativos</div>
              {medicos.filter(m => m.status === "ativo").map(m => (
                <div key={m.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
                  <span style={{ color: "var(--text-primary)", fontSize: 14 }}>{m.nome}</span>
                  <span style={{ color: "var(--text-muted)", fontSize: 13 }}>{m.especialidades?.nome}</span>
                </div>
              ))}
              {medicos.filter(m => m.status === "ativo").length === 0 && (
                <p style={{ color: "var(--text-muted)", fontSize: 13 }}>Nenhum médico ativo.</p>
              )}
            </div>
            <div className="card">
              <div className="section-divider">📊 Agendamentos por status</div>
              {[["Marcados", cnt.marcado, "#3b82f6"], ["Confirmados", cnt.confirmado, "#10b981"], ["Cancelados", cnt.cancelado, "#f43f5e"]].map(([label, val, cor]) => (
                <div key={label} style={{ marginBottom: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>{label}</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: cor }}>{val}</span>
                  </div>
                  <div style={{ height: 6, borderRadius: 3, background: "var(--border)", overflow: "hidden" }}>
                    <div style={{ height: "100%", borderRadius: 3, background: cor, width: agendamentos.length ? `${(val / agendamentos.length) * 100}%` : "0%" }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
