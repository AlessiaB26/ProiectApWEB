import sqlite3 from 'sqlite3';
import express from 'express';
import cors from 'cors';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

// Step 1
const db = new sqlite3.Database('./users.db');

// Step 2
db.run(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nume TEXT,
        email TEXT UNIQUE NOT NULL,
        parola TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        last_loggedin DATETIME
    )
`);

function hashparola(parola) {
    const salt = randomBytes(16).toString("hex");
    const hash = scryptSync(parola, salt, 64).toString("hex");
    return `${salt}:${hash}`;
}

//----API----//
const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (req,res) => {
    return res.status(200).json({version: "1.0.0"});
})

app.post("/register", (req, res) => {
    // Step 1 Extragere date
    const body = req.body;

    // Step 2 Validare date
    if (!body.email || !body.parola) {
        return res.status(400).json({error: "Email-ul si parola nu trebuie sa fie goale."});
    }

    if(body.parola.length < 8) {
        return res.status(400).json({error: "Parola trebuie sa aiba cel putin 8 caractere."});
    }

    if(!body.nume) {
        return res.status(400).json({error: "Numele este nedefinit."});
    }
    // Step 3 Normalizare date
    const email = body.email.toLowerCase().trim();
    const parola = body.parola.trim();
    const nume = body.nume.trim();

    // Step 4 Encriptam
    const hashedparola = hashparola(parola);

    // Step 5 Inserare date in tabela users
    const sql = "INSERT INTO users(nume, email, parola) VALUES (?, ?, ?)";
    db.run (
        sql,
        [nume, email, hashedparola],
        function (err) {
            if (err) {
                if(err.code === "SQLITE_CONSTRAINT") {
                    return res.status(400).json({error: "Email-ul deja exista."});
                }
                return res.status(500).json({error: "Ceva nu a mers corect."});
            }
            return res.status(200).json({
                message: "Utilizator creat",
                user: {
                    id: this.lastID,
                    email: email.trim().toLowerCase()
                }
            });
        }
    )
    // Step 6 Returnare raspuns sau eroare
});

app.listen(3001, () => {
    console.log("Server running...")
});