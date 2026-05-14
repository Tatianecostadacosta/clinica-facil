import { useState, useEffect } from "react"
import { supabase } from "../supabase"

function mascaraCPF(v) {
  return v.replace(/\D/g, "")
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2")
}

function mascaraTelefone(v) {
  const n = v.replace(/\D/g, "").slice(0, 11)
  if (n.length <= 10)
    return n.replace(/(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3")
  return n.replace(/(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3")
}

export default function Perfil({ session, onVoltar }) {
  const [perfil, setPerfil] = useState({ nome: "", cpf: "", telefone: "", data_nascimento: "", convenio: "", numero_carteirinha: "", sexo: "", endereco: "", alergias: "", doencas_preexistentes: "", contato_emergencia: "", contato_emergencia_telefone: "" })
  const [loading, setLoading] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [sucesso, setSucesso] = useState(false)
  const [erro, setErro] = useState("")

  useEffect(() => {
    supabase.from("pacientes").select("*").eq("id", session.user.id).single()
      .then(({ data }) => {
        if (data) setPerfil({ nome: data.nome || "", cpf: data.cpf || "", telefone: data.telefone || "", data_nascimento: data.data_nascimento || "", convenio: data.convenio || "", numero_carteirinha: data.numero_carteirinha || "", sexo: data.sexo || "", endereco: data.endereco || "", alergias: data.alergias || "", doencas_preexistentes: data.doencas_preexistentes || "", contato_emergencia: data.contato_emergencia || "", contato_emergencia_telefone: data.contato_emergencia_telefone || "" })
        setLoading(false)
      })
  }, [session])

  async function salvar() {
    setSalvando(true); setErro(""); setSucesso(false)
    const { error } = await supabase.from("pacientes").update(perfil).eq("id", session.user.id)
    setSalvando(false)
    if (error) setErro("Erro ao salvar.")
    else { setSucesso(true); setTimeout(() => setSucesso(false), 3000) }
  }

  function set(campo, valor) { setPerfil(p => ({ ...p, [campo]: valor })) }

  if (loading) return <div style={{ textAlign: "center", padding: 60, color: "var(--text-muted)" }}>Carregando...</div>

  return (
    <div>
      {/* Toast fixo no canto inferior direito */}
      {sucesso && (
        <div style={{
          position: "fixed", bottom: 28, right: 28, zIndex: 999,
          background: "#0a1628", color: "white", padding: "14px 20px",
          borderRadius: 12, fontSize: 14, fontWeight: 600,
          boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
          display: "flex", alignItems: "center", gap: 10,
          animation: "slideIn 0.3s ease"
        }}>
          <span style={{ fontSize: 18 }}>✅</span> Perfil salvo com sucesso!
        </div>
      )}
      <div className="page-header">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={onVoltar} className="back-btn">← Voltar</button>
          <div>
            <h1 className="page-title">Meu Perfil</h1>
            <p className="page-subtitle">{session.user.email}</p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {erro && <span style={{ fontSize: 13, color: "var(--danger)" }}>{erro}</span>}
          <button className="btn-primary" onClick={salvar} disabled={salvando}>
            {salvando ? "Salvando..." : "💾 Salvar alterações"}
          </button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="section-divider">👤 Dados Pessoais</div>
        <div className="grid-2">
          <div style={{ marginBottom: 16 }}>
            <label className="label">Nome completo</label>
            <input className="input" type="text" placeholder="Seu nome completo" value={perfil.nome}
              onChange={e => set("nome", e.target.value)} />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label className="label">CPF</label>
            <input className="input" type="text" placeholder="000.000.000-00" value={perfil.cpf}
              maxLength={14}
              onChange={e => set("cpf", mascaraCPF(e.target.value))} />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label className="label">Data de nascimento</label>
            <input className="input" type="date" value={perfil.data_nascimento}
              onChange={e => set("data_nascimento", e.target.value)} />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label className="label">Telefone</label>
            <input className="input" type="text" placeholder="(00) 00000-0000" value={perfil.telefone}
              maxLength={15}
              onChange={e => set("telefone", mascaraTelefone(e.target.value))} />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label className="label">Nome do contato de emergência</label>
            <input className="input" type="text" placeholder="Nome completo" value={perfil.contato_emergencia}
              onChange={e => set("contato_emergencia", e.target.value)} />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label className="label">Telefone do contato de emergência</label>
            <input className="input" type="text" placeholder="(00) 00000-0000" value={perfil.contato_emergencia_telefone}
              maxLength={15}
              onChange={e => set("contato_emergencia_telefone", mascaraTelefone(e.target.value))} />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label className="label">Sexo</label>
            <select className="select" value={perfil.sexo} onChange={e => set("sexo", e.target.value)}>
              <option value="">Selecione</option>
              <option value="masculino">Masculino</option>
              <option value="feminino">Feminino</option>
              <option value="outro">Outro</option>
              <option value="nao_informar">Prefiro não informar</option>
            </select>
          </div>
        </div>
        <div>
          <label className="label">Endereço</label>
          <input className="input" placeholder="Rua, número, bairro, cidade" value={perfil.endereco}
            onChange={e => set("endereco", e.target.value)} />
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="section-divider">🏥 Convênio</div>
        <div className="grid-2">
          <div>
            <label className="label">Convênio</label>
            <select className="select" value={perfil.convenio} onChange={e => set("convenio", e.target.value)}>
              <option value="">Particular / Sem convênio</option>
              <option value="unimed">Unimed</option>
              <option value="bradesco_saude">Bradesco Saúde</option>
              <option value="amil">Amil</option>
              <option value="sulamerica">SulAmérica</option>
              <option value="hapvida">Hapvida</option>
              <option value="notredame">NotreDame Intermédica</option>
              <option value="porto_seguro">Porto Seguro Saúde</option>
              <option value="outros">Outros</option>
            </select>
          </div>
          <div>
            <label className="label">Número da carteirinha</label>
            <input className="input" placeholder="00000000000000000 (até 17 dígitos)" value={perfil.numero_carteirinha}
              maxLength={17}
              onChange={e => set("numero_carteirinha", e.target.value.replace(/\D/g, "").slice(0, 17))} />
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 32 }}>
        <div className="section-divider">🩺 Histórico Médico</div>
        <div style={{ marginBottom: 16 }}>
          <label className="label">Alergias</label>
          <textarea className="input" style={{ height: 80, resize: "none", display: "block", marginTop: 6 }}
            placeholder="Ex: penicilina, dipirona, látex..." value={perfil.alergias}
            onChange={e => set("alergias", e.target.value)} />
        </div>
        <div>
          <label className="label">Doenças pré-existentes</label>
          <textarea className="input" style={{ height: 80, resize: "none", display: "block", marginTop: 6 }}
            placeholder="Ex: diabetes, hipertensão, asma..." value={perfil.doencas_preexistentes}
            onChange={e => set("doencas_preexistentes", e.target.value)} />
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, paddingBottom: 32 }}>
        <button className="btn-secondary" onClick={onVoltar}>Cancelar</button>
        <button className="btn-primary" onClick={salvar} disabled={salvando}>
          {salvando ? "Salvando..." : "💾 Salvar alterações"}
        </button>
      </div>
    </div>
  )
}
