const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();

app.use(cors());
app.use(express.json());

// CONEXÃO COM POSTGRES - Render
const pool = new Pool({
  host: "dpgd4nh84i4d50c73ao0n80a",
  user: "comuc_db_user",
  password: "UeD7s6z4e1PTEYcabj69YNsk2rRLjbYx",
  database: "comuc_db",
  port: 5432,
  ssl: { rejectUnauthorized: false }
});

// Teste de conexão
pool.connect()
  .then(() => console.log("Postgres conectado!"))
  .catch(err => console.error("Erro ao conectar ao Postgres:", err));


// =========================
// ROTAS
// =========================

// Criar inscrição
app.post("/api/inscricoes", async (req, res) => {
  const { fullName, email, phone, church, category, observations } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO inscricoes 
        (fullname, email, phone, church, category, observations, status_pagamento)
       VALUES ($1, $2, $3, $4, $5, $6, 0)
       RETURNING id`,
      [fullName, email, phone, church, category, observations]
    );

    res.json({
      message: "Inscrição salva com sucesso!",
      inscricaoId: result.rows[0].id
    });
  } catch (err) {
    console.error("Erro ao salvar:", err);
    res.status(500).json({ error: "Erro ao salvar inscrição" });
  }
});

// Confirma pagamento
app.patch("/api/inscricoes/:id/pagamento", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      "UPDATE inscricoes SET status_pagamento = 1 WHERE id = $1",
      [id]
    );

    if (result.rowCount === 0)
      return res.status(404).json({ error: "Inscrição não encontrada" });

    res.json({ message: "Pagamento confirmado!" });
  } catch (err) {
    console.error("Erro ao atualizar pagamento:", err);
    res.status(500).json({ error: "Erro ao atualizar pagamento" });
  }
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Rodando na porta ${PORT}`));
