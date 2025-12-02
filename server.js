import express from "express";
import cors from "cors";
import pkg from "pg";
const { Pool } = pkg;

const app = express();
app.use(cors());
app.use(express.json());

// ============================
// 🔗 CONEXÃO COM POSTGRES (NEON)
// ============================
// ➡️ Substituir pela SUA string do Neon (aba "Connect")

const pool = new Pool({
  connectionString: "postgresql://neondb_owner:npg_s4mdvEfSZ6gX@ep-winter-field-adx0viqv-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require",
  ssl: { rejectUnauthorized: false }
});

// TESTE DE CONEXÃO
pool.connect()
  .then(() => console.log("PostgreSQL (Neon) conectado! 🚀"))
  .catch(err => console.error("Erro ao conectar:", err));


// ======================================
// 📌 ROTA PARA CRIAR NOVA INSCRIÇÃO
// ======================================
app.post("/api/inscricoes", async (req, res) => {
  try {
    const { fullName, email, phone, church, category, observations } = req.body;

    const result = await pool.query(
      `INSERT INTO inscricoes (fullname, email, phone, church, category, observations)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
      [fullName, email, phone, church, category, observations]
    );

    const id = result.rows[0].id;

    res.json({
      message: "Inscrição criada!",
      inscricaoId: id,
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${id}`
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao salvar inscrição" });
  }
});


// ======================================
// 💰 ROTA PATCH — Atualizar Pagamento
// ======================================
app.patch("/api/inscricoes/:id/pagamento", async (req, res) => {
  try {
    const { status_pagamento } = req.body;
    const { id } = req.params;

    await pool.query(
      `UPDATE inscricoes SET status_pagamento = $1 WHERE id = $2`,
      [status_pagamento, id]
    );

    res.json({ message: "Pagamento atualizado!" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao atualizar pagamento" });
  }
});


// ======================================
// 🚀 INICIAR SERVIDOR
// ======================================
const port = process.env.PORT || 3000;
app.listen(port, () => console.log("Servidor rodando na porta " + port));
