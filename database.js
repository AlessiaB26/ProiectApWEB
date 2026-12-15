import sqlite3 from 'sqlite3';
import express from 'express';
import cors from 'cors';
import {
    randomBytes,
    scryptSync,
    timingSafeEqual,
    createHash
} from 'node:crypto';

const db = new sqlite3.Database('./users.db');

const app = express();

app.use(cors({
    origin: "http://127.0.0.1:5500",
    credentials: true
}));

app.use(express.json());

// CONFIGURARE SESIUNE
const NUME_COOKIE = 'quiztrack_session';
const DURATA_SESIUNII = 7 * 24 * 60 * 60;

// CREARE TABELE

// CREARE TABELE - EXECUTARE IN ORDINE
db.serialize(() => {

    // Tabelul utilizatorilor
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nume TEXT,
            email TEXT UNIQUE NOT NULL,
            parola TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            last_loggedin DATETIME
        )
    `, (err) => {

        if (err) {
            console.error("Eroare la crearea tabelului users:", err.message);
        } else {
            console.log("Tabelul users este pregatit.");
        }

    });

    // Tabelul sesiunilor
    db.run(`
        CREATE TABLE IF NOT EXISTS sessions (
            token_hash TEXT PRIMARY KEY,
            user_id INTEGER NOT NULL,
            expires_at INTEGER NOT NULL,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    `, (err) => {

        if (err) {
            console.error("Eroare la crearea tabelului sessions:", err.message);
        } else {
            console.log("Tabelul sessions este pregatit.");
        }

    });


    // Tabelul rezultatelor chestionarelor
    db.run(`
        CREATE TABLE IF NOT EXISTS quiz_results (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            chestionar TEXT NOT NULL,
            punctaj INTEGER NOT NULL,
            total_intrebari INTEGER NOT NULL,
            completed_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    `, (err) => {

        if (err) {
            console.error(
                "Eroare la crearea tabelului quiz_results:",
                err.message
            );
        } else {
            console.log("Tabelul quiz_results este pregatit.");
        }

    });

    // Index pentru cautarea rapida a rezultatelor utilizatorilor
    db.run(`
        CREATE INDEX IF NOT EXISTS idx_quiz_results_user_date
        ON quiz_results(user_id, completed_at)
    `);

    // Stergere sesiuni expirate
    db.run(
        "DELETE FROM sessions WHERE expires_at <= ?",
        [Date.now()],
        (err) => {

            if (err) {
                console.error("Eroare la curatarea sesiunilor:", err.message);
                process.exit(1);
                return;
            }

            console.log("Sesiunile expirate au fost eliminate.");

            // Pornire server doar dupa pregatirea bazei de date
            app.listen(3001, () => {
                console.log("QUIZTRACK server running on port 3001");
            });

        }
    );

});


// CRIPTARE PAROLA
function hashparola(parola) {
    const salt = randomBytes(16).toString('hex');

    const hash = scryptSync(parola, salt, 64).toString('hex');

    return `${salt}:${hash}`;
}

// VERIFICARE PAROLA
function verificaparola(parola, parolaStocata) {
    const parti = parolaStocata.split(':');

    if (parti.length !== 2) {
        return false;
    }

    const salt = parti[0];
    const hashSalvat = Buffer.from(parti[1], 'hex');

    const hashCalculat = scryptSync(parola, salt, 64);

    if (hashSalvat.length !== hashCalculat.length) {
        return false;
    }

    return timingSafeEqual(hashCalculat, hashSalvat);
}

// GENERARE HASH PENTRU TOKEN
function hashToken(token) {
    return createHash('sha256')
        .update(token)
        .digest('hex');
}

// CITIRE COOKIE
function citesteCookie(req, nume) {
    const cookieuri = req.headers.cookie || '';

    const cookie = cookieuri
        .split(';')
        .map(element => element.trim())
        .find(element => element.startsWith(nume + '='));

    return cookie ?
        cookie.substring(nume.length + 1) :
        null;
}

function seteazaCookie(res, token) {

    const esteProductie =
        process.env.NODE_ENV === "production";

    const secure = esteProductie ? "; Secure" : "";

    res.setHeader(
        "Set-Cookie",
        `${NUME_COOKIE}=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${DURATA_SESIUNII}${secure}`
    );
}

// STERGERE COOKIE
function stergeCookie(res) {
    res.setHeader(
        'Set-Cookie',
        `${NUME_COOKIE}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0`
    );
}


// VERIFICARE SESIUNE UTILIZATOR
function verificaSesiune(req, res, next) {

    const token = citesteCookie(req, NUME_COOKIE);

    if (!token) {
        return res.status(401).json({
            error: "Trebuie sa fii autentificat."
        });
    }

    const tokenHash = hashToken(token);

    const sql = `
        SELECT users.id, users.nume, users.email
        FROM sessions
        JOIN users ON users.id = sessions.user_id
        WHERE sessions.token_hash = ?
        AND sessions.expires_at > ?
    `;

    db.get(sql, [tokenHash, Date.now()], (err, utilizator) => {

        if (err) {
            return res.status(500).json({
                error: "Eroare la verificarea sesiunii."
            });
        }

        if (!utilizator) {
            return res.status(401).json({
                error: "Sesiunea nu mai este valida."
            });
        }

        req.utilizator = utilizator;

        next();
    });
}

// TEST SERVER
app.get('/health', (req, res) => {
    res.status(200).json({
        version: '1.0.0',
        message: 'Serverul functioneaza!'
    });
});

// INREGISTRARE UTILIZATOR
app.post('/register', (req, res) => {

    const body = req.body || {};

    if (
        typeof body.email !== 'string' ||
        typeof body.parola !== 'string'
    ) {
        return res.status(400).json({
            error: 'Email-ul si parola sunt obligatorii.'
        });
    }

    if (typeof body.nume !== 'string' || !body.nume.trim()) {
        return res.status(400).json({
            error: 'Numele este obligatoriu.'
        });
    }

    const email = body.email.trim().toLowerCase();
    const parola = body.parola.trim();
    const nume = body.nume.trim();

    if (parola.length < 8) {
        return res.status(400).json({
            error: 'Parola trebuie sa aiba cel putin 8 caractere.'
        });
    }

    const parolaCriptata = hashparola(parola);

    const sql = `
        INSERT INTO users (nume, email, parola)
        VALUES (?, ?, ?)
    `;

    db.run(sql, [nume, email, parolaCriptata], function(err) {

        if (err) {
            if (err.code && err.code.startsWith('SQLITE_CONSTRAINT')) {
                return res.status(409).json({
                    error: 'Email-ul deja exista.'
                });
            }

            return res.status(500).json({
                error: 'Eroare la crearea contului.'
            });
        }

        return res.status(201).json({
            message: 'Utilizator creat cu succes!',
            user: {
                id: this.lastID,
                nume: nume,
                email: email
            }
        });
    });
});

// AUTENTIFICARE UTILIZATOR
app.post('/login', (req, res) => {

    const body = req.body || {};

    if (
        typeof body.email !== 'string' ||
        typeof body.parola !== 'string' ||
        !body.email.trim() ||
        !body.parola.trim()
    ) {
        return res.status(400).json({
            error: 'Completeaza email-ul si parola.'
        });
    }

    const email = body.email.trim().toLowerCase();
    const parola = body.parola.trim();

    const sql = `
        SELECT id, nume, email, parola
        FROM users
        WHERE email = ?
    `;

    db.get(sql, [email], (err, utilizator) => {

        if (err) {
            return res.status(500).json({
                error: 'Eroare la verificarea contului.'
            });
        }

        if (!utilizator ||
            !verificaparola(parola, utilizator.parola)) {

            return res.status(401).json({
                error: 'Email sau parola incorecta.'
            });
        }

        // Generare token aleatoriu
        const token = randomBytes(32).toString('hex');

        // In baza de date salvam doar hash-ul tokenului
        const tokenHash = hashToken(token);

        const expirare = Date.now() +
            DURATA_SESIUNII * 1000;

        const sqlSesiune = `
            INSERT INTO sessions (token_hash, user_id, expires_at)
            VALUES (?, ?, ?)
        `;

        db.run(
            sqlSesiune,
            [tokenHash, utilizator.id, expirare],
            function(err) {

                if (err) {
                    return res.status(500).json({
                        error: 'Nu s-a putut crea sesiunea.'
                    });
                }

                // Actualizare ultima autentificare
                db.run(
                    `UPDATE users
                     SET last_loggedin = CURRENT_TIMESTAMP
                     WHERE id = ?`,
                    [utilizator.id]
                );

                seteazaCookie(res, token);

                return res.status(200).json({
                    message: 'Autentificare reusita!',
                    user: {
                        id: utilizator.id,
                        nume: utilizator.nume,
                        email: utilizator.email
                    }
                });
            }
        );
    });
});

// VERIFICARE UTILIZATOR AUTENTIFICAT
app.get('/me', (req, res) => {

    const token = citesteCookie(req, NUME_COOKIE);

    if (!token) {
        return res.status(401).json({
            user: null,
            error: 'Nu esti autentificat.'
        });
    }

    const tokenHash = hashToken(token);

    const sql = `
        SELECT users.id, users.nume, users.email
        FROM sessions
        JOIN users ON users.id = sessions.user_id
        WHERE sessions.token_hash = ?
        AND sessions.expires_at > ?
    `;

    db.get(sql, [tokenHash, Date.now()], (err, utilizator) => {

        if (err) {
            return res.status(500).json({
                error: 'Eroare la verificarea sesiunii.'
            });
        }

        if (!utilizator) {
            stergeCookie(res);

            return res.status(401).json({
                user: null,
                error: 'Sesiunea a expirat.'
            });
        }

        return res.status(200).json({
            user: utilizator
        });
    });
});

// DECONECTARE
app.post('/logout', (req, res) => {

    const token = citesteCookie(req, NUME_COOKIE);

    if (!token) {
        stergeCookie(res);

        return res.status(200).json({
            message: 'Ai fost deconectat.'
        });
    }

    const tokenHash = hashToken(token);

    db.run(
        'DELETE FROM sessions WHERE token_hash = ?',
        [tokenHash],
        function(err) {

            if (err) {
                return res.status(500).json({
                    error: 'Eroare la deconectare.'
                });
            }

            stergeCookie(res);

            return res.status(200).json({
                message: 'Deconectare reusita!'
            });
        }
    );
});


// SALVARE REZULTAT
app.post('/results', verificaSesiune, (req, res) => {

    const body = req.body || {};

    const categoriiPermise = [
        "contabilitate",
        "fiscalitate",
        "finante"
    ];

    const chestionar = body.chestionar;
    const punctaj = Number(body.punctaj);
    const total = Number(body.total_intrebari);

    // Validare categorie
    if (!categoriiPermise.includes(chestionar)) {
        return res.status(400).json({
            error: "Categoria chestionarului este invalida."
        });
    }

    // Validare punctaj
    if (
        !Number.isInteger(punctaj) ||
        !Number.isInteger(total) ||
        total <= 0 ||
        punctaj < 0 ||
        punctaj > total
    ) {
        return res.status(400).json({
            error: "Datele rezultatului sunt invalide."
        });
    }

    // Timestamp generat pe server
    const completedAt = new Date().toISOString();

    const sql = `
        INSERT INTO quiz_results (
            user_id,
            chestionar,
            punctaj,
            total_intrebari,
            completed_at
        )
        VALUES (?, ?, ?, ?, ?)
    `;

    db.run(
        sql,
        [
            req.utilizator.id,
            chestionar,
            punctaj,
            total,
            completedAt
        ],
        function(err) {

            if (err) {
                console.error(err.message);

                return res.status(500).json({
                    error: "Rezultatul nu a putut fi salvat."
                });
            }

            return res.status(201).json({
                message: "Rezultat salvat cu succes!",
                result: {
                    id: this.lastID,
                    chestionar: chestionar,
                    punctaj: punctaj,
                    total_intrebari: total,
                    completed_at: completedAt
                }
            });
        }
    );
});


// INCARCARE ISTORIC UTILIZATOR
app.get('/results', verificaSesiune, (req, res) => {

    const sql = `
        SELECT
            id,
            chestionar,
            punctaj,
            total_intrebari,
            completed_at
        FROM quiz_results
        WHERE user_id = ?
        ORDER BY completed_at DESC, id DESC
    `;

    db.all(sql, [req.utilizator.id], (err, rezultate) => {

        if (err) {
            console.error(err.message);

            return res.status(500).json({
                error: "Istoricul nu a putut fi incarcat."
            });
        }

        return res.status(200).json({
            results: rezultate
        });
    });
});
