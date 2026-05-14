import { useState, useEffect, useCallback } from "react"
import { supabase } from "./supabase"
import Landing from "./pages/Landing"
import Login from "./pages/Login"
import Dashboard from "./pages/Dashboard"
import Agendamento from "./pages/Agendamento"
import Admin from "./pages/Admin"
import Perfil from "./pages/Perfil"
import "./App.css"

function App() {
  const [session, setSession] = useState(null)
  const [tela, setTela] = useState("landing") // landing | login-paciente | login-admin
  const [pagina, setPagina] = useState("dashboard")
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setSession(data.session)
    })
    supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s)
      if (!s) setTela("landing")
    })
  }, [])

  const verificarAdmin = useCallback(async (userId) => {
    const { data } = await supabase.from("admins").select("id").eq("user_id", userId).single()
    setIsAdmin(!!data)
  }, [])

  useEffect(() => {
    if (session) verificarAdmin(session.user.id)
  }, [session, verificarAdmin])

  async function sair() {
    await supabase.auth.signOut()
    setIsAdmin(false)
    setPagina("dashboard")
    setTela("landing")
  }

  // Sem sessão — mostra landing ou login
  if (!session) {
    if (tela === "landing") return <Landing onPaciente={() => setTela("login-paciente")} onAdmin={() => setTela("login-admin")} />
    if (tela === "login-paciente") return <Login tipo="paciente" onVoltar={() => setTela("landing")} />
    if (tela === "login-admin") return <Login tipo="admin" onVoltar={() => setTela("landing")} />
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--gradient-main)" }}>
      <nav className="navbar">
        <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
          <span className="navbar-logo">🏥 ClinicaFácil</span>
          <div className="navbar-links">
            {!isAdmin && <>
              <button className={`nav-btn ${pagina === "dashboard" ? "active" : ""}`} onClick={() => setPagina("dashboard")}>Meus Agendamentos</button>
              <button className={`nav-btn ${pagina === "agendar" ? "active" : ""}`} onClick={() => setPagina("agendar")}>Agendar Consulta</button>
              <button className={`nav-btn ${pagina === "perfil" ? "active" : ""}`} onClick={() => setPagina("perfil")}>Meu Perfil</button>
            </>}
            {isAdmin && (
              <button className={`nav-btn nav-btn-admin ${pagina === "admin" ? "active" : ""}`} onClick={() => setPagina("admin")}>
                ⚕️ Painel Admin
              </button>
            )}
          </div>
        </div>
        <div className="navbar-right">
          {isAdmin && <span className="badge-admin">ADMIN</span>}
          <span className="navbar-email">{session.user.email}</span>
          <button className="btn-sair" onClick={sair}>Sair</button>
        </div>
      </nav>

      <main className="main-content">
        {pagina === "dashboard" && !isAdmin && <Dashboard session={session} onAgendar={() => setPagina("agendar")} />}
        {pagina === "agendar" && !isAdmin && <Agendamento session={session} onVoltar={() => setPagina("dashboard")} />}
        {pagina === "perfil" && !isAdmin && <Perfil session={session} onVoltar={() => setPagina("dashboard")} />}
        {pagina === "admin" && isAdmin && <Admin session={session} onVoltar={() => setPagina("dashboard")} />}
        {/* Admin logado cai direto no painel */}
        {isAdmin && pagina !== "admin" && <Admin session={session} onVoltar={() => setPagina("dashboard")} />}
      </main>
    </div>
  )
}

export default App
