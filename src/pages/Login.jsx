import { useState } from "react"
import { supabase } from "../supabase"

export default function Login({ tipo, onVoltar }) {
  const isAdmin = tipo === "admin"
  const [modo, setModo] = useState("login")
  const [email, setEmail] = useState("")
  const [senha, setSenha] = useState("")
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState("")
  const [sucesso, setSucesso] = useState("")

  async function entrar() {
    setLoading(true); setErro("")
    const { error } = await supabase.auth.signInWithPassword({ email, password: senha })
    if (error) setErro("E-mail ou senha incorretos.")
    setLoading(false)
  }

  async function cadastrar() {
    setLoading(true); setErro("")
    const { error } = await supabase.auth.signUp({ email, password: senha })
    if (error) setErro("Erro ao cadastrar. Verifique os dados.")
    else setSucesso("Cadastro realizado! Verifique seu e-mail para confirmar.")
    setLoading(false)
  }

  return (
    <div className="login-bg">
      <div className="login-card">
        {/* Voltar */}
        <button onClick={onVoltar} style={{
          background: "none", border: "none", cursor: "pointer",
          color: "var(--text-muted)", fontSize: 13, fontFamily: "inherit",
          marginBottom: 20, display: "flex", alignItems: "center", gap: 6,
          padding: 0,
        }}>← Voltar</button>

        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{
            width: 60, height: 60, borderRadius: 16,
            background: isAdmin
              ? "linear-gradient(135deg, #0f172a, #1e3a5f)"
              : "linear-gradient(135deg, #1d4ed8, #0ea5e9)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 28, margin: "0 auto 16px",
            boxShadow: isAdmin
              ? "0 8px 24px rgba(0,0,0,0.3)"
              : "0 8px 24px rgba(37,99,235,0.4)",
          }}>
            {isAdmin ? "⚕️" : "👤"}
          </div>
          <h1 style={{
            fontFamily: "'Syne', sans-serif", fontSize: 22, fontWeight: 800,
            background: isAdmin
              ? "linear-gradient(135deg, #1e3a5f, #2563eb)"
              : "linear-gradient(135deg, #00d4ff, #60a5fa)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            backgroundClip: "text", letterSpacing: "-0.5px",
          }}>
            {isAdmin ? "Acesso Administrativo" : "ClinicaFácil"}
          </h1>
          <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 6 }}>
            {isAdmin
              ? "Entre com suas credenciais de administrador"
              : modo === "login" ? "Entre na sua conta de paciente" : "Crie sua conta gratuitamente"}
          </p>
        </div>

        {/* Toggle — só para pacientes */}
        {!isAdmin && (
          <div style={{
            display: "flex", background: "rgba(255,255,255,0.04)", borderRadius: 10,
            padding: 4, marginBottom: 28, border: "1px solid var(--border)",
          }}>
            {["login", "cadastro"].map(m => (
              <button key={m} onClick={() => { setModo(m); setErro(""); setSucesso("") }}
                style={{
                  flex: 1, padding: "9px 0", borderRadius: 8, border: "none", cursor: "pointer",
                  fontFamily: "inherit", fontSize: 14, fontWeight: 500, transition: "all 0.2s",
                  background: modo === m ? "linear-gradient(135deg, #1d4ed8, #0ea5e9)" : "none",
                  color: modo === m ? "white" : "var(--text-muted)",
                  boxShadow: modo === m ? "0 4px 12px rgba(37,99,235,0.3)" : "none",
                }}>
                {m === "login" ? "Entrar" : "Cadastrar"}
              </button>
            ))}
          </div>
        )}

        {/* Campos */}
        <div style={{ marginBottom: 16 }}>
          <label className="label">E-mail</label>
          <input className="input" type="email" placeholder="seu@email.com"
            value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div style={{ marginBottom: 24 }}>
          <label className="label">Senha</label>
          <input className="input" type="password" placeholder="••••••••"
            value={senha} onChange={e => setSenha(e.target.value)}
            onKeyDown={e => e.key === "Enter" && (modo === "login" || isAdmin ? entrar() : cadastrar())} />
        </div>

        {erro && (
          <div style={{ background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.25)", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#fb7185", marginBottom: 16 }}>{erro}</div>
        )}
        {sucesso && (
          <div style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.25)", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#34d399", marginBottom: 16 }}>{sucesso}</div>
        )}

        <button className="btn-primary" style={{
          width: "100%", padding: "13px",
          background: isAdmin ? "linear-gradient(135deg, #0f172a, #1e3a5f)" : undefined,
        }}
          onClick={modo === "login" || isAdmin ? entrar : cadastrar} disabled={loading}>
          {loading ? "Aguarde..." : (modo === "login" || isAdmin) ? "Entrar →" : "Criar conta →"}
        </button>
      </div>
    </div>
  )
}
