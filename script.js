const API_URL = `http://${window.location.hostname}:3001`;

function afiseaza(pagina) {

    document.querySelectorAll("section").forEach(function(sectiune) {
        sectiune.hidden = true;
    });

    document.getElementById(pagina).hidden = false;
}

let utilizatorCurent = null;
let timp = 30;
let cronometru;
let testpornit = false;
let testFinalizat = false;
let rezolvate = 0;
let punctaj = 0;
let istoric = [];
let raspunsuriUtilizator = [];
let chestionare = {
    contabilitate: [{
            intrebare: "Care este formula rezultatului contabil?",
            variante: [
                "Active - Datorii",
                "Venituri - Cheltuieli",
                "Venituri + Cheltuieli"
            ],
            corect: 1
        },
        {
            intrebare: "Ce reprezinta contul 5311?",
            variante: [
                "Casa in lei",
                "Furnizori",
                "Clienti"
            ],
            corect: 0
        },
        {
            intrebare: "Care este contul de profit si pierdere?",
            variante: [
                "401",
                "5121",
                "121"
            ],
            corect: 2
        }
    ],

    fiscalitate: [{
            intrebare: "Care este cota standard a impozitului pe profit in Romania?",
            variante: [
                "10%",
                "16%",
                "5%"
            ],
            corect: 1
        },
        {
            intrebare: "Ce inseamna TVA?",
            variante: [
                "Taxa pe valoarea adaugata",
                "Taxa pe venit anual",
                "Taxa pe vanzari externe"
            ],
            corect: 0
        },
        {
            intrebare: "Care este cota generala a impozitului pe venit?",
            variante: [
                "16%",
                "25%",
                "10%"
            ],
            corect: 2
        }
    ],

    finante: [{
            intrebare: "Care este formula capitalurilor proprii?",
            variante: [
                "Active - Datorii",
                "Active + Datorii",
                "Venituri - Cheltuieli"
            ],
            corect: 0
        },
        {
            intrebare: "Ce reprezinta lichiditatea?",
            variante: [
                "Numarul de salariati",
                "Capacitatea de plata a obligatiilor pe termen scurt",
                "Valoarea vanzarilor"
            ],
            corect: 1
        },
        {
            intrebare: "Care este formula profitului brut?",
            variante: [
                "Venituri + Cheltuieli",
                "Active + Datorii",
                "Venituri - Cheltuieli, inainte de impozitare"
            ],
            corect: 2
        }
    ]
};
let chestionarCurent = "";
let intrebareCurenta = 0;
let scorTest = 0;

function pornesteCronometru() {

    // Cronometrul poate porni o singura data per chestionar
    if (testpornit || testFinalizat) {
        return;
    }

    testpornit = true;

    const butonStart = document.getElementById("butonStart");

    butonStart.disabled = true;

    butonStart.textContent = "Cronometru pornit";

    clearInterval(cronometru);

    cronometru = setInterval(function() {

        timp--;

        document.getElementById("timp").textContent = timp;

        // Timpul s-a terminat
        if (timp <= 0) {

            clearInterval(cronometru);

            cronometru = null;

            timp = 0;

            document.getElementById("timp").textContent = 0;

            finalizeazaTest(true);

        }

    }, 1000);
}

function verifica(indexAles) {

    if (testFinalizat) {
        return;
    }

    if (!testpornit) {
        alert("Porneste cronometrul inainte de a raspunde!");
        return;
    }

    if (timp <= 0) {
        return;
    }

    // Evitam raspunsurile multiple la aceeasi intrebare
    if (raspunsuriUtilizator[intrebareCurenta] !== null &&
        raspunsuriUtilizator[intrebareCurenta] !== undefined) {
        return;
    }

    const intrebare =
        chestionare[chestionarCurent][intrebareCurenta];

    const esteCorect = indexAles === intrebare.corect;

    // Salvam raspunsul utilizatorului
    raspunsuriUtilizator[intrebareCurenta] = {

        raspunsAles: indexAles,

        raspunsCorect: intrebare.corect,

        esteCorect: esteCorect

    };

    if (esteCorect) {

        scorTest++;

        document.getElementById("rezultat").textContent =
            "Raspuns corect!";

    } else {

        document.getElementById("rezultat").textContent =
            "Raspuns gresit!";

    }

    // Dezactivam variantele pentru intrebarea curenta
    document.querySelectorAll("#varianteRaspuns button")
        .forEach(function(buton) {

            buton.disabled = true;

        });

    // Permitem trecerea la urmatoarea intrebare
    document.getElementById("butonUrmator").hidden = false;
}

let astazi = new Date();
document.getElementById("dataAstazi").textContent =
    astazi.toLocaleDateString("ro-RO");
let clasament = [{
        nume: "Eu",
        punctaj: 0
    },
    {
        nume: "Ana",
        punctaj: 5
    },
    {
        nume: "Alex",
        punctaj: 3
    }
];

function afiseazaClasament() {
    let lista = document.getElementById("listaClasament");

    lista.innerHTML = "";

    clasament.sort((a, b) => b.punctaj - a.punctaj);

    clasament.forEach(function(utilizator, index) {
        let rand = document.createElement("tr");

        rand.innerHTML = `
            <td>${index + 1}</td>
            <td>${utilizator.nume}</td>
            <td>${utilizator.punctaj}</td>
        `;

        lista.appendChild(rand);
    });
}

afiseazaClasament();

// AUTENTIFICARE
document.getElementById("formularLogin")
    .addEventListener("submit", async function(event) {

        event.preventDefault();

        const email = document.getElementById("emailLogin").value.trim();
        const parola = document.getElementById("parolaLogin").value;

        const mesaj = document.getElementById("mesajLogin");

        if (email === "" || parola === "") {
            mesaj.textContent = "Completeaza toate campurile!";
            return;
        }

        mesaj.textContent = "Se verifica datele...";

        try {

            const raspuns = await fetch(`${API_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({
                    email: email,
                    parola: parola
                })
            });

            const date = await raspuns.json();

            if (!raspuns.ok) {
                mesaj.textContent =
                    date.error || "Autentificarea a esuat.";
                return;
            }

            utilizatorCurent = date.user;

            actualizeazaInterfataUtilizator();

            await incarcaRezultateUtilizator();

            document.getElementById("formularLogin").reset();

            actualizeazaInterfataUtilizator();

            mesaj.textContent = "Autentificare reusita!";

            afiseaza("acasa");

        } catch (eroare) {

            mesaj.textContent =
                "Serverul nu raspunde. Verifica backend-ul.";

            console.error(eroare);
        }
    });


// ACTUALIZARE INTERFATA UTILIZATOR
function actualizeazaInterfataUtilizator() {

    const autentificat = utilizatorCurent !== null;

    const mesaj = document.getElementById("mesajUtilizator");

    const butonLogin = document.getElementById("butonLoginNav");

    const butonRegister = document.getElementById("butonRegisterNav");

    const butonLogout = document.getElementById("butonLogout");

    // Afisare nume utilizator
    if (autentificat) {

        mesaj.textContent =
            "Bine ai venit, " + utilizatorCurent.nume + "!";

    } else {

        mesaj.textContent = "Nu esti autentificat.";

    }

    // Ascundere / afisare butoane
    butonLogin.hidden = autentificat;

    butonRegister.hidden = autentificat;

    butonLogout.hidden = !autentificat;
}

// RESTAURARE SESIUNE
async function restaureazaSesiunea() {

    try {

        const raspuns = await fetch(`${API_URL}/me`, {
            method: "GET",
            credentials: "include"
        });

        const date = await raspuns.json();

        if (raspuns.ok && date.user) {

            utilizatorCurent = date.user;

            actualizeazaInterfataUtilizator();

            await incarcaRezultateUtilizator();

        } else {

            utilizatorCurent = null;

            reseteazaDateUtilizator();

            actualizeazaInterfataUtilizator();

        }

    } catch (eroare) {

        console.error("Eroare la restaurarea sesiunii:", eroare);

        utilizatorCurent = null;

        reseteazaDateUtilizator();

        actualizeazaInterfataUtilizator();

    }
}

// REINITIALIZARE PROGRES
function reseteazaDateUtilizator() {

    rezolvate = 0;
    punctaj = 0;
    istoric = [];

    document.getElementById("rezolvate").textContent = 0;

    document.getElementById("punctaj").textContent = 0;

    afiseazaIstoric([]);
}


// INCARCARE REZULTATE DIN SQLITE
async function incarcaRezultateUtilizator() {

    try {

        const raspuns = await fetch(`${API_URL}/results`, {
            method: "GET",
            credentials: "include"
        });

        const date = await raspuns.json();

        if (!raspuns.ok) {

            if (raspuns.status === 401) {

                utilizatorCurent = null;

                reseteazaDateUtilizator();

                actualizeazaInterfataUtilizator();

            }

            console.error(date.error);

            return;
        }

        // Preluare rezultate din baza de date
        istoric = date.results || [];

        // Calcul automat al progresului
        rezolvate = istoric.length;

        punctaj = istoric.reduce(function(total, rezultat) {

            return total + Number(rezultat.punctaj);

        }, 0);

        // Actualizare pagina principala
        document.getElementById("rezolvate").textContent =
            rezolvate;

        document.getElementById("punctaj").textContent =
            punctaj;

        // Actualizare istoric
        afiseazaIstoric();

    } catch (eroare) {

        console.error("Eroare la incarcarea rezultatelor:", eroare);

    }
}


// DECONECTARE UTILIZATOR
async function delogheaza() {

    try {

        const raspuns = await fetch(`${API_URL}/logout`, {

            method: "POST",

            credentials: "include"

        });

        const date = await raspuns.json();

        if (!raspuns.ok) {

            throw new Error(
                date.error || "Deconectarea a esuat."
            );

        }

        // Oprire cronometru daca este activ
        clearInterval(cronometru);

        testpornit = false;

        // Stergere utilizator curent
        utilizatorCurent = null;

        // Resetare progres vizibil
        reseteazaDateUtilizator();

        // Actualizare meniu
        actualizeazaInterfataUtilizator();

        // Revenire la pagina principala
        afiseaza("acasa");

        document.getElementById("mesajLogin").textContent =
            "Te-ai deconectat cu succes!";

    } catch (eroare) {

        console.error(eroare);

        alert("Nu s-a putut realiza deconectarea.");

    }
}

// INREGISTRARE UTILIZATOR
document.getElementById("formularRegister")
    .addEventListener("submit", async function(event) {

        event.preventDefault();

        const nume = document.getElementById("numeRegister").value.trim();
        const email = document.getElementById("emailRegister").value.trim();
        const parola = document.getElementById("parolaRegister").value;
        const confirmare = document.getElementById("confirmareParola").value;

        const mesaj = document.getElementById("mesajRegister");

        if (!nume || !email || !parola || !confirmare) {
            mesaj.textContent = "Completeaza toate campurile!";
            return;
        }

        if (parola.length < 8) {
            mesaj.textContent = "Parola trebuie sa aiba minimum 8 caractere!";
            return;
        }

        if (parola !== confirmare) {
            mesaj.textContent = "Parolele nu coincid!";
            return;
        }

        mesaj.textContent = "Se creeaza contul...";

        try {

            // PASUL 1: CREAREA CONTULUI
            const raspunsRegister = await fetch(`${API_URL}/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    nume: nume,
                    email: email,
                    parola: parola
                })
            });

            const dateRegister = await raspunsRegister.json();

            if (!raspunsRegister.ok) {
                mesaj.textContent = dateRegister.error ||
                    "Inregistrarea a esuat.";
                return;
            }

            // PASUL 2: AUTENTIFICAREA AUTOMATA
            mesaj.textContent = "Cont creat! Te autentificam...";

            const raspunsLogin = await fetch(`${API_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({
                    email: email,
                    parola: parola
                })
            });

            const dateLogin = await raspunsLogin.json();

            if (!raspunsLogin.ok) {
                mesaj.textContent =
                    "Contul a fost creat. Te poti autentifica manual.";
                document.getElementById("formularRegister").reset();
                return;
            }

            // PASUL 3: SALVAREA UTILIZATORULUI CURENT
            utilizatorCurent = dateLogin.user;

            actualizeazaInterfataUtilizator();

            await incarcaRezultateUtilizator();

            // PASUL 4: ACTUALIZAREA INTERFETEI
            document.getElementById("formularRegister").reset();

            actualizeazaInterfataUtilizator();

            // PASUL 5: REDIRECTIONARE CATRE PAGINA PRINCIPALA
            afiseaza("acasa");

            mesaj.textContent = "Contul a fost creat cu succes!";

        } catch (eroare) {

            console.error("Eroare inregistrare:", eroare);

            mesaj.textContent =
                "Serverul nu raspunde. Verifica backend-ul.";

        }
    });


// SALVARE REZULTAT IN BAZA DE DATE
async function salveazaRezultat() {

    if (!utilizatorCurent) {
        throw new Error("Trebuie sa fii autentificat pentru a salva rezultatul.");
    }

    const totalIntrebari =
        chestionare[chestionarCurent].length;

    const raspuns = await fetch(`${API_URL}/results`, {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        credentials: "include",

        body: JSON.stringify({

            chestionar: chestionarCurent,

            punctaj: scorTest,

            total_intrebari: totalIntrebari

        })

    });

    const textRaspuns = await raspuns.text();

    let date;

    try {
        date = JSON.parse(textRaspuns);
    } catch (eroare) {

        console.error("Raspuns primit de la server:", {
            status: raspuns.status,
            url: raspuns.url,
            continut: textRaspuns.substring(0, 500)
        });

        throw new Error(
            "Serverul a returnat HTML in loc de JSON. Verifica adresa API si ruta /results."
        );
    }

    if (!raspuns.ok) {

        throw new Error(
            date.error || "Rezultatul nu a putut fi salvat."
        );

    }

    // Reincarcam istoricul actualizat din SQLite
    await incarcaRezultateUtilizator();

    return date.result;
}


// FORMATARE DATA SI ORA
function formateazaTimestamp(timestamp) {

    const data = new Date(timestamp);

    if (isNaN(data.getTime())) {
        return "Data indisponibila";
    }

    return data.toLocaleString("ro-RO", {

        day: "2-digit",
        month: "2-digit",
        year: "numeric",

        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"

    });
}


// DENUMIRE CATEGORIE
function denumireChestionar(categorie) {

    const denumiri = {

        contabilitate: "Contabilitate",
        fiscalitate: "Fiscalitate",
        finante: "Finante"

    };

    return denumiri[categorie] || categorie;
}

// AFISARE ISTORIC
function afiseazaIstoric(rezultate = istoric) {

    const lista = document.getElementById("listaIstoric");

    lista.innerHTML = "";

    document.getElementById("mesajIstoric").textContent =
        rezultate.length === 0 ?
        "Nu exista rezultate pentru acest utilizator." :
        "";

    rezultate.forEach(function(element) {

        const rand = document.createElement("tr");

        const celulaData = document.createElement("td");
        celulaData.textContent =
            formateazaTimestamp(element.completed_at);

        const celulaChestionar = document.createElement("td");
        celulaChestionar.textContent =
            denumireChestionar(element.chestionar);

        const celulaPunctaj = document.createElement("td");
        celulaPunctaj.textContent =
            element.punctaj + "/" + element.total_intrebari;

        const celulaRezultat = document.createElement("td");
        celulaRezultat.textContent = "Finalizat";

        rand.appendChild(celulaData);
        rand.appendChild(celulaChestionar);
        rand.appendChild(celulaPunctaj);
        rand.appendChild(celulaRezultat);

        lista.appendChild(rand);

    });
}

// FILTRARE ISTORIC DUPA DATA
function filtreazaIstoric() {

    const dataSelectata =
        document.getElementById("dataSelectata").value;

    if (!dataSelectata) {

        alert("Selecteaza o data!");

        return;
    }

    const rezultateFiltrate = istoric.filter(function(element) {

        const data = new Date(element.completed_at);

        if (isNaN(data.getTime())) {
            return false;
        }

        const an = data.getFullYear();

        const luna = String(data.getMonth() + 1).padStart(2, "0");

        const zi = String(data.getDate()).padStart(2, "0");

        const dataLocala = an + "-" + luna + "-" + zi;

        return dataLocala === dataSelectata;

    });

    afiseazaIstoric(rezultateFiltrate);
}


function alegeChestionar(categorie) {

    if (!utilizatorCurent) {

        alert("Trebuie sa te autentifici pentru a rezolva chestionare.");

        afiseaza("login");

        return;
    }

    // Oprim eventualul cronometru anterior
    clearInterval(cronometru);

    cronometru = null;

    // Initializam noul chestionar
    chestionarCurent = categorie;

    intrebareCurenta = 0;

    scorTest = 0;

    timp = 30;

    testpornit = false;

    testFinalizat = false;

    raspunsuriUtilizator =
        new Array(chestionare[categorie].length).fill(null);

    // Afisare zona chestionar
    document.getElementById("zonaTest").hidden = false;

    document.getElementById("zonaRevizuire").hidden = true;

    document.getElementById("titluChestionar").textContent =
        "Chestionar de " + categorie;

    // Resetare elemente interfata
    document.getElementById("numarIntrebare").parentElement.hidden = false;

    document.getElementById("timp").parentElement.hidden = false;

    document.getElementById("butonStart").hidden = false;

    document.getElementById("butonStart").disabled = false;

    document.getElementById("butonStart").textContent =
        "Porneste cronometrul";

    document.getElementById("intrebare").hidden = false;

    document.getElementById("varianteRaspuns").hidden = false;

    document.getElementById("rezultat").hidden = false;

    document.getElementById("butonUrmator").hidden = true;

    document.getElementById("butonUrmator").disabled = false;

    document.getElementById("timp").textContent = timp;

    afiseazaIntrebare();
}

function afiseazaIntrebare() {

    const intrebare =
        chestionare[chestionarCurent][intrebareCurenta];

    document.getElementById("numarIntrebare").textContent =
        intrebareCurenta + 1;

    document.getElementById("intrebare").textContent =
        intrebare.intrebare;

    const variante = document.getElementById("varianteRaspuns");

    variante.innerHTML = "";

    // Generarea variantelor de raspuns
    intrebare.variante.forEach(function(raspuns, index) {

        const buton = document.createElement("button");

        buton.textContent = raspuns;

        buton.onclick = function() {

            verifica(index);

        };

        variante.appendChild(buton);

    });

    // Pastram timpul ramas, fara resetare
    document.getElementById("timp").textContent = timp;

    document.getElementById("rezultat").textContent = "";

    // Ascundem butonul pana la selectarea raspunsului
    document.getElementById("butonUrmator").hidden = true;

    // Actualizam textul butonului
    document.getElementById("butonUrmator").textContent =
        intrebareCurenta === chestionare[chestionarCurent].length - 1 ?
        "Finalizeaza chestionarul" :
        "Urmatoarea intrebare";

}

function urmatoareaIntrebare() {

    if (testFinalizat) {
        return;
    }

    // Utilizatorul trebuie sa raspunda inainte sa continue
    if (
        raspunsuriUtilizator[intrebareCurenta] === null ||
        raspunsuriUtilizator[intrebareCurenta] === undefined
    ) {
        return;
    }

    intrebareCurenta++;

    const totalIntrebari =
        chestionare[chestionarCurent].length;

    if (intrebareCurenta < totalIntrebari) {

        afiseazaIntrebare();

    } else {

        finalizeazaTest(false);

    }
}

// AFISAREA ANALIZEI FINALE
function afiseazaRevizuire() {

    const lista = document.getElementById("listaRevizuire");

    lista.innerHTML = "";

    const intrebari = chestionare[chestionarCurent];

    intrebari.forEach(function(intrebare, index) {

        const raspuns =
            raspunsuriUtilizator[index];

        const card = document.createElement("div");

        card.className = "card-revizuire";

        // Titlul intrebarii
        const titlu = document.createElement("h4");

        titlu.textContent =
            "Intrebarea " + (index + 1) + ": " +
            intrebare.intrebare;

        card.appendChild(titlu);

        // Raspunsul ales de utilizator
        const raspunsAles = document.createElement("p");

        if (raspuns !== null && raspuns !== undefined) {

            const textRaspuns =
                intrebare.variante[raspuns.raspunsAles];

            raspunsAles.textContent =
                "Raspunsul tau: " + textRaspuns;

            raspunsAles.className =
                "indicator " +
                (raspuns.esteCorect ?
                    "indicator-corect" :
                    "indicator-gresit");

        } else {

            raspunsAles.textContent =
                "Nu ai raspuns la aceasta intrebare.";

            raspunsAles.className =
                "indicator indicator-necompletat";

        }

        card.appendChild(raspunsAles);

        // Raspunsul corect
        const raspunsCorect = document.createElement("p");

        raspunsCorect.textContent =
            "Raspuns corect: " +
            intrebare.variante[intrebare.corect];

        raspunsCorect.className =
            "indicator indicator-corect";

        card.appendChild(raspunsCorect);

        lista.appendChild(card);

    });

    // Rezumatul scorului
    document.getElementById("rezumatScor").textContent =
        "Ai obtinut " + scorTest + " puncte din " +
        intrebari.length + " intrebari. " +
        "Timp ramas: " + timp + " secunde.";

    document.getElementById("zonaRevizuire").hidden = false;

}



async function finalizeazaTest(timpExpirat = false) {

    if (testFinalizat) {
        return;
    }

    testFinalizat = true;

    clearInterval(cronometru);
    cronometru = null;
    testpornit = false;

    // Pastram explicit sectiunea Chestionare vizibila
    const sectiuneChestionare =
        document.getElementById("chestionare");

    document.querySelectorAll("section").forEach(function(sectiune) {
        sectiune.hidden = sectiune !== sectiuneChestionare;
    });

    const zonaTest = document.getElementById("zonaTest");
    const zonaRevizuire = document.getElementById("zonaRevizuire");

    zonaTest.hidden = false;

    // Ascundem interfata intrebarilor
    document.getElementById("butonStart").hidden = true;
    document.getElementById("butonUrmator").hidden = true;
    document.getElementById("intrebare").hidden = true;
    document.getElementById("varianteRaspuns").hidden = true;

    document.getElementById("numarIntrebare").parentElement.hidden = true;
    document.getElementById("timp").parentElement.hidden = true;

    // Afisam analiza
    afiseazaRevizuire();

    zonaRevizuire.hidden = false;

    document.getElementById("rezultat").textContent =
        timpExpirat ?
        "Timpul a expirat! Analiza raspunsurilor este mai jos." :
        "Chestionar finalizat! Analiza raspunsurilor este mai jos.";

    // Salvam punctajul in SQLite
    try {

        await salveazaRezultat();

        document.getElementById("rezultat").textContent =
            "Rezultatul a fost salvat cu succes!";

    } catch (eroare) {

        console.error("Eroare la salvarea rezultatului:", eroare);

        document.getElementById("rezultat").textContent =
            "Analiza este disponibila, dar salvarea a esuat: " +
            eroare.message;

    }

    // Verificam din nou vizibilitatea analizei
    sectiuneChestionare.hidden = false;
    zonaTest.hidden = false;
    zonaRevizuire.hidden = false;
}

function actualizeazaClasament() {

    let utilizator = clasament.find(function(element) {
        return element.nume === "Eu";
    });

    utilizator.punctaj = punctaj;

    afiseazaClasament();
}

function alegeAltChestionar() {

    clearInterval(cronometru);

    cronometru = null;

    chestionarCurent = "";

    document.getElementById("zonaTest").hidden = true;

    document.getElementById("zonaRevizuire").hidden = true;

}

actualizeazaInterfataUtilizator();
restaureazaSesiunea();
