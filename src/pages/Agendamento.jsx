import { useState, useEffect } from "react"
import { supabase } from "../supabase"

const HORARIOS = ["08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00"]

export default function Agendamento({ session, onVoltar }) {
  const [especialidades, setEspecialidades] = useState([])
  const [medicos, setMedicos] = useState([])
  const [horariosOcupados, setHorariosOcupados] = useState([])
  const [form, setForm] = useState({ especialidade_id: "", medico_id: "", data: "", horario: "", tipo: "presencial", observacoes: "", forma_pagamento: "particular" })
  const [passo, setPasso] = useState(1)
  const [loading, setLoading] = useState(false)
  const [sucesso, setSucesso] = useState(false)

  useEffect(() => {
    supabase.from("especialidades").select("*").order("nome").then(({ data }) => setEspecialidades(data || []))
  }, [])

  useEffect(() => {
    if (form.especialidade_id) {
      supabase.from("medicos").select("*").eq("especialidade_id", form.especialidade_id).eq("status", "ativo")
        .then(({ data }) => setMedicos(data || []))
      setForm(f => ({ ...f, medico_id: "", data: "", horario: "" }))
    }
  }, [form.especialidade_id])

  useEffect(() => {
    if (form.medico_id && form.data) {
      supabase.from("agendamentos")
        .select("data_hora")
        .eq("medico_id", form.medico_id)
        .gte("data_hora", form.data + "T00:00:00")
        .lte("data_hora", form.data + "T23:59:59")
        .neq("status", "cancelado")
        .then(({ data }) => {
          const ocupados = (data || []).map(a => a.data_hora.slice(11, 16))
          setHorariosOcupados(ocupados)
        })
    }
  }, [form.medico_id, form.data])

  async function confirmar() {
    setLoading(true)
    const data_hora = `${form.data}T${form.horario}:00`
    const { error } = await supabase.from("agendamentos").insert({
      paciente_id: session.user.id,
      medico_id: form.medico_id,
      data_hora,
      tipo: form.tipo,
      observacoes: form.observacoes,
      forma_pagamento: form.forma_pagamento,
      status: "marcado"
    })
    setLoading(false)
    if (!error) setSucesso(true)
  }

  const medicoSel = medicos.find(m => m.id === form.medico_id)
  const espSel = especialidades.find(e => e.id === form.especialidade_id)

  if (sucesso) return (
    <div className="card success-screen">
      <div className="success-icon">✅</div>
      <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 22, fontWeight: 700, color: "var(--text-primary)", marginBottom: 8 }}>
        Consulta agendada!
      </h2>
      <p style={{ color: "var(--text-secondary)", marginBottom: 28 }}>
        {medicoSel?.nome} · {form.data && new Date(form.data + "T" + form.horario).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}
      </p>
      <button className="btn-primary" onClick={onVoltar}>Ver meus agendamentos</button>
    </div>
  )

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
        <button onClick={onVoltar} className="back-btn">← Voltar</button>
        <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: 22, fontWeight: 700, color: "var(--text-primary)" }}>
          Agendar Consulta
        </h1>
      </div>

      <div className="stepper">
        {["Especialidade e Médico", "Data e Horário", "Confirmar"].map((label, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div className={`step-circle ${passo > i + 1 ? "done" : passo === i + 1 ? "active" : "pending"}`}>
              {passo > i + 1 ? "✓" : i + 1}
            </div>
            <span className="step-label" style={{ color: passo === i + 1 ? "var(--text-primary)" : "var(--text-muted)" }}>
              {label}
            </span>
            {i < 2 && <span style={{ color: "var(--text-muted)", margin: "0 4px" }}>›</span>}
          </div>
        ))}
      </div>

      <div className="card">
        {passo === 1 && (
          <div>
            <div className="section-divider">Escolha a especialidade e o médico</div>
            <label className="label">Especialidade</label>
            <select className="select" style={{ marginBottom: 20 }} value={form.especialidade_id}
              onChange={e => setForm(f => ({ ...f, especialidade_id: e.target.value }))}>
              <option value="">Selecione a especialidade</option>
              {especialidades.map(e => <option key={e.id} value={e.id}>{e.nome}</option>)}
            </select>

            {form.especialidade_id && (
              <>
                <label className="label" style={{ marginBottom: 12 }}>Médico</label>
                <div className="grid-2" style={{ marginBottom: 20 }}>
                  {medicos.map(m => (
                    <div key={m.id} className={`medico-card ${form.medico_id === m.id ? "selected" : ""}`}
                      onClick={() => setForm(f => ({ ...f, medico_id: m.id }))}>
                      <div style={{ fontWeight: 600, color: "var(--text-primary)", fontSize: 14 }}>{m.nome}</div>
                      <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 3 }}>{m.crm}</div>
                      <div style={{ fontSize: 13, color: "var(--accent)", marginTop: 8, fontWeight: 600 }}>R$ {m.valor_consulta}</div>
                    </div>
                  ))}
                </div>
              </>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button className="btn-primary" style={{ opacity: !form.medico_id ? 0.4 : 1 }}
                disabled={!form.medico_id} onClick={() => setPasso(2)}>Próximo →</button>
            </div>
          </div>
        )}

        {passo === 2 && (
          <div>
            <div className="section-divider">Escolha a data e horário</div>
            <div className="grid-2">
              <div>
                <div style={{ marginBottom: 16 }}>
                  <label className="label">Tipo de consulta</label>
                  <select className="select" value={form.tipo} onChange={e => setForm(f => ({ ...f, tipo: e.target.value }))}>
                    <option value="presencial">🏥 Presencial</option>
                    <option value="online">📱 Online (Telemedicina)</option>
                  </select>
                </div>
                <div style={{ marginBottom: 16 }}>
                  <label className="label">Data</label>
                  <input className="input" type="date" value={form.data}
                    min={new Date().toISOString().split("T")[0]}
                    onChange={e => setForm(f => ({ ...f, data: e.target.value, horario: "" }))} />
                </div>
                <div>
                  <label className="label">Forma de pagamento</label>
                  <select className="select" value={form.forma_pagamento}
                    onChange={e => setForm(f => ({ ...f, forma_pagamento: e.target.value }))}>
                    <option value="particular">Particular</option>
                    <option value="convenio">Convênio</option>
                    <option value="cartao">Cartão</option>
                    <option value="pix">PIX</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label" style={{ marginBottom: 12 }}>Horário disponível</label>
                {!form.data ? (
                  <p style={{ color: "var(--text-muted)", fontSize: 13 }}>Selecione uma data primeiro</p>
                ) : (
                  <div className="grid-3">
                    {HORARIOS.map(h => {
                      const ocupado = horariosOcupados.includes(h)
                      const selecionado = form.horario === h
                      return (
                        <button key={h} disabled={ocupado}
                          className={`horario-btn ${selecionado ? "selected" : ""}`}
                          onClick={() => setForm(f => ({ ...f, horario: h }))}>{h}</button>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
            <div style={{ marginTop: 20 }}>
              <label className="label">Observações (opcional)</label>
              <textarea className="input" style={{ height: 80, resize: "none", marginTop: 6, display: "block" }}
                placeholder="Descreva seus sintomas ou motivo da consulta..."
                value={form.observacoes} onChange={e => setForm(f => ({ ...f, observacoes: e.target.value }))} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20 }}>
              <button className="btn-secondary" onClick={() => setPasso(1)}>← Voltar</button>
              <button className="btn-primary" style={{ opacity: (!form.data || !form.horario) ? 0.4 : 1 }}
                disabled={!form.data || !form.horario} onClick={() => setPasso(3)}>Próximo →</button>
            </div>
          </div>
        )}

        {passo === 3 && (
          <div>
            <div className="section-divider">Confirme seu agendamento</div>
            <div className="summary-box" style={{ marginBottom: 20 }}>
              {[
                ["Especialidade", espSel?.nome],
                ["Médico", medicoSel?.nome],
                ["CRM", medicoSel?.crm],
                ["Data e horário", form.data && new Date(form.data + "T" + form.horario).toLocaleString("pt-BR", { dateStyle: "long", timeStyle: "short" })],
                ["Tipo", form.tipo === "online" ? "📱 Online" : "🏥 Presencial"],
                ["Pagamento", form.forma_pagamento],
                ["Valor", `R$ ${medicoSel?.valor_consulta}`],
              ].map(([label, val]) => (
                <div key={label} className="summary-row">
                  <span className="summary-key">{label}</span>
                  <span className="summary-val">{val}</span>
                </div>
              ))}
            </div>
            {form.observacoes && (
              <div className="alert-obs" style={{ marginBottom: 20 }}>
                <strong>Observações:</strong> {form.observacoes}
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <button className="btn-secondary" onClick={() => setPasso(2)}>← Voltar</button>
              <button className="btn-primary" onClick={confirmar} disabled={loading}>
                {loading ? "Agendando..." : "✅ Confirmar Agendamento"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
