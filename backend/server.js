const express = require("express");
const mysql = require("mysql2/promise");
const bcrypt = require("bcrypt");
const multer = require("multer");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());
app.use(express.urlencoded({ extended: true }));

// Upload da foto
const upload = multer({ storage: multer.memoryStorage() });

// Conexão MySQL
const db = mysql.createPool({
    host: "serverdbp2.mysql.database.azure.com",
    user: "useradmin",
    password: "admin@123",
    database: "db_raulbigode"
});

// Endpoint para inserir aluno
app.post("/api/alunos", upload.single("foto"), async (req, res) => {
    try {
        const { nome_completo, usuario_acesso, senha, email_aluno, observacao } = req.body;
        
        if (!nome_completo || !usuario_acesso || !senha || !email_aluno) {
            return res.status(400).json({ erro: "Campos obrigatórios ausentes." });
        }
        
        const senha_hash = await bcrypt.hash(senha, 10);
        const foto = req.file ? req.file.buffer : null;

        const sql = `
            INSERT INTO alunos 
            (nome_completo, usuario_acesso, senha_hash, email_aluno, observacao, foto)
            VALUES (?, ?, ?, ?, ?, ?)
        `;

        await db.query(sql, [
            nome_completo,
            usuario_acesso,
            senha_hash,
            email_aluno,
            observacao || null,
            foto
        ]);

        res.json({ mensagem: "Aluno cadastrado com sucesso." });
    } catch (erro) {
        res.status(500).json({ erro: erro.message });
    }
});

app.listen(3000, () => {
    console.log("Servidor rodando na porta 3000");
});
