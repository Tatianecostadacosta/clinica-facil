# 🏥 ClinicaFácil

> Sistema de agendamento médico com painel administrativo completo

🔗 **[Ver projeto ao vivo](https://clinica-facil-two.vercel.app)**

---

## 📋 Sobre o projeto

O ClinicaFácil é uma aplicação web completa para gestão de clínicas médicas. Pacientes podem agendar consultas de forma simples e intuitiva, enquanto administradores gerenciam toda a operação em um painel dedicado.

---

## ✨ Funcionalidades

**Área do Paciente**
- Cadastro e login de pacientes
- Agendamento de consultas em 3 etapas (especialidade → data/horário → confirmação)
- Dashboard com próximas consultas e histórico
- Cancelamento de consultas

**Painel Administrativo**
- Gestão de médicos e especialidades
- Controle de horários por médico
- Gerenciamento de usuários e perfis
- Relatórios de agendamentos por status
- Filtros por data, médico e paciente

---

## 🚀 Tecnologias

- **React** — biblioteca de interface
- **Vite** — build tool
- **Supabase** — banco de dados e autenticação
- **CSS** — estilização customizada
- **Vercel** — deploy

---

## 🖥️ Como rodar localmente

```bash
# Clone o repositório
git clone https://github.com/Tatianecostadacosta/clinica-facil.git

# Entre na pasta
cd clinica-facil

# Instale as dependências
npm install

# Configure as variáveis de ambiente
# Crie um arquivo .env com suas credenciais do Supabase:
# VITE_SUPABASE_URL=sua_url
# VITE_SUPABASE_ANON_KEY=sua_chave

# Rode o projeto
npm run dev
```

---

## 👩‍💻 Autora

Feito por **Tatiane Costa** — [GitHub](https://github.com/Tatianecostadacosta)
