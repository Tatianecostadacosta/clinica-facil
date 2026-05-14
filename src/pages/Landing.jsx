export default function Landing({ onPaciente, onAdmin }) {
  const imgFachada = "https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=1200&q=80"
  const imgInterior1 = "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=600&q=80"
  const imgInterior2 = "https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=600&q=80"

  return (
    <div style={{
      fontFamily: "'DM Sans', sans-serif",
      height: "100vh",
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gridTemplateRows: "1fr 1fr",
      overflow: "hidden",
    }}>
      {/* ── QUADRANTE 1: Hero com fachada (ocupa coluna 1, linhas 1 e 2) ── */}
      <div style={{
        gridRow: "1 / 3",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}>
        <img src={imgFachada} alt="Clínica" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.4)" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, rgba(0,100,180,0.6), rgba(0,40,100,0.75))" }} />
        <div style={{ position: "relative", zIndex: 1, textAlign: "center", color: "white", padding: "0 40px" }}>
          <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: 48, fontWeight: 800, letterSpacing: -2, marginBottom: 12, textShadow: "0 2px 12px rgba(0,0,0,0.4)", lineHeight: 1 }}>
            Clinica<br/>Fácil
          </h1>
          <p style={{ fontSize: 16, opacity: 0.85, maxWidth: 300, margin: "0 auto 32px", lineHeight: 1.6 }}>
            Cuidando da sua saúde com tecnologia e humanidade
          </p>

          {/* Botões */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <button onClick={onPaciente} style={{
              padding: "15px 24px", borderRadius: 12, border: "none",
              background: "linear-gradient(135deg, #2563eb, #38bdf8)",
              color: "white", fontSize: 15, fontWeight: 700, fontFamily: "inherit",
              cursor: "pointer", transition: "all 0.2s",
              boxShadow: "0 6px 20px rgba(37,99,235,0.4)",
              display: "flex", alignItems: "center", gap: 10,
            }}
              onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
              onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}
            >
              <span style={{ fontSize: 20 }}>👤</span>
              <div style={{ textAlign: "left" }}>
                <div>Sou Paciente</div>
                <div style={{ fontSize: 11, fontWeight: 400, opacity: 0.85 }}>Agendar consultas e ver histórico</div>
              </div>
              <span style={{ marginLeft: "auto" }}>→</span>
            </button>

            <button onClick={onAdmin} style={{
              padding: "15px 24px", borderRadius: 12,
              border: "2px solid rgba(255,255,255,0.35)",
              background: "rgba(255,255,255,0.1)",
              color: "white", fontSize: 15, fontWeight: 700, fontFamily: "inherit",
              cursor: "pointer", transition: "all 0.2s", backdropFilter: "blur(10px)",
              display: "flex", alignItems: "center", gap: 10,
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.background = "rgba(255,255,255,0.2)" }}
              onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.background = "rgba(255,255,255,0.1)" }}
            >
              <span style={{ fontSize: 20 }}>⚕️</span>
              <div style={{ textAlign: "left" }}>
                <div>Sou Administrador</div>
                <div style={{ fontSize: 11, fontWeight: 400, opacity: 0.75 }}>Gerenciar clínica, médicos e agenda</div>
              </div>
              <span style={{ marginLeft: "auto" }}>→</span>
            </button>
          </div>

          <p style={{ fontSize: 11, opacity: 0.5, marginTop: 24 }}>© 2026 ClinicaFácil</p>
        </div>
      </div>

      {/* ── QUADRANTE 2: Interior 1 ── */}
      <div style={{ position: "relative", overflow: "hidden" }}>
        <img src={imgInterior1} alt="Recepção" style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.75)" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,50,120,0.65), transparent)" }} />
        <div style={{ position: "absolute", bottom: 20, left: 20 }}>
          <p style={{ color: "white", fontSize: 15, fontWeight: 700, margin: 0 }}>🛋️ Ambiente Acolhedor</p>
          <p style={{ color: "rgba(255,255,255,0.75)", fontSize: 12, margin: "3px 0 0" }}>Espaços pensados para seu conforto</p>
        </div>
      </div>

      {/* ── QUADRANTE 3: Interior 2 ── */}
      <div style={{ position: "relative", overflow: "hidden" }}>
        <img src={imgInterior2} alt="Consultório" style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.75)" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,50,120,0.65), transparent)" }} />
        <div style={{ position: "absolute", bottom: 20, left: 20 }}>
          <p style={{ color: "white", fontSize: 15, fontWeight: 700, margin: 0 }}>⚕️ Estrutura Moderna</p>
          <p style={{ color: "rgba(255,255,255,0.75)", fontSize: 12, margin: "3px 0 0" }}>Equipamentos de última geração</p>
        </div>
      </div>
    </div>
  )
}
