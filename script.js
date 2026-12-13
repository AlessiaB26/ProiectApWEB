function afiseaza(pagina) {
    document.querySelectorAll("section").forEach(function (sectiune) {
        sectiune.hidden = true;
    });

    document.getElementById(pagina).hidden = false;
}

let timp = 30;
let cronometru;
let testpornit=false;
let rezolvate=0;
let punctaj=0;
let istoric = [];
let chestionare = {
    contabilitate: [
        {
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

    fiscalitate: [
        {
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

    finante: [
        {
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

    if (testpornit == true) {
        return;
    }

    testpornit = true;

    document.getElementById("butonStart").disabled = true;

    clearInterval(cronometru);

    document.getElementById("rezultat").textContent = "";

    timp = 30;

    document.getElementById("timp").textContent = timp;

    cronometru = setInterval(function () {

        timp--;

        document.getElementById("timp").textContent = timp;

        if (timp <= 0) {

            clearInterval(cronometru);

            testpornit = false;

            document.getElementById("rezultat").textContent =
                "Timpul a expirat!";

            document.querySelectorAll("#varianteRaspuns button")
                .forEach(function(buton) {
                    buton.disabled = true;
                });

            document.getElementById("butonUrmator").hidden = false;
        }

    }, 1000);
}


    function verifica(corect) {

    if (timp <= 0) {
        alert("Timpul a expirat!");
        return;
    }

    if (testpornit == false) {
        alert("Nu ai pornit testul!");
        return;
    }

    clearInterval(cronometru);
    testpornit = false;

    if (corect == true) {
        scorTest++;

        document.getElementById("rezultat").textContent =
            "Raspuns corect!";
    } else {
        document.getElementById("rezultat").textContent =
            "Raspuns gresit!";
    }

    document.querySelectorAll("#varianteRaspuns button")
        .forEach(function(buton) {
            buton.disabled = true;
        });

    document.getElementById("butonUrmator").hidden = false;
}


    
let astazi = new Date();   
document.getElementById("dataAstazi").textContent =
    astazi.toLocaleDateString("ro-RO");
let clasament = [
    { nume: "Eu", punctaj: 0 },
    { nume: "Ana", punctaj: 5 },
    { nume: "Alex", punctaj: 3 }
];

function afiseazaClasament() {
    let lista = document.getElementById("listaClasament");

    lista.innerHTML = "";

    clasament.sort((a, b) => b.punctaj - a.punctaj);

    clasament.forEach(function (utilizator, index) {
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
document.getElementById("formularLogin").addEventListener("submit", function(event) {

    event.preventDefault();

    let email = document.getElementById("emailLogin").value.trim();
    let parola = document.getElementById("parolaLogin").value;

    if (email == "" || parola == "") {
        document.getElementById("mesajLogin").textContent =
            "Completeaza toate campurile!";
        return;
    }

    document.getElementById("mesajLogin").textContent =
        "Datele au fost completate!";
});
document.getElementById("formularRegister").addEventListener("submit", function(event) {

    event.preventDefault();

    let nume = document.getElementById("numeRegister").value.trim();
    let email = document.getElementById("emailRegister").value.trim();
    let parola = document.getElementById("parolaRegister").value;
    let confirmare = document.getElementById("confirmareParola").value;

    let mesaj = document.getElementById("mesajRegister");

    if (nume == "" || email == "" || parola == "" || confirmare == "") {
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

    fetch("http://localhost:3001/register", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            nume: nume,
            email: email,
            parola: parola
        })
    })
        .then(function (raspuns) {
            return raspuns.json().then(function (date) {
                return { ok: raspuns.ok, date: date };
            });
        })
        .then(function (rezultat) {
            if (!rezultat.ok) {
                mesaj.textContent = rezultat.date.error || "Inregistrarea a esuat.";
                return;
            }

            mesaj.textContent = rezultat.date.message || "Utilizator creat";
            document.getElementById("formularRegister").reset();
        })
        .catch(function () {
            mesaj.textContent = "Serverul nu raspunde. Porneste backend-ul cu npm start.";
        });
});
function salveazaRezultat() {

    let astazi = new Date();

    let totalIntrebari = chestionare[chestionarCurent].length;

    let rezultat = {
        data: astazi.toLocaleDateString("ro-RO"),
        chestionar: chestionarCurent,
        punctaj: scorTest,
        total: totalIntrebari,
        rezultat: "Finalizat"
    };

    istoric.push(rezultat);

    afiseazaIstoric();
}

function afiseazaIstoric(rezultate = istoric) {

    let lista = document.getElementById("listaIstoric");

    lista.innerHTML = "";

    document.getElementById("mesajIstoric").textContent =
        rezultate.length === 0 ? "Nu exista rezultate." : "";

    rezultate.forEach(function (element) {

        let rand = document.createElement("tr");

        rand.innerHTML = `
            <td>${element.data}</td>
            <td>${element.chestionar}</td>
            <td>${element.punctaj}/${element.total}</td> 
            <td>${element.rezultat}</td>
        `;

        lista.appendChild(rand);
    });
}
function filtreazaIstoric() {

    let data = document.getElementById("dataSelectata").value;

    if (data == "") {
        alert("Selecteaza o data!");
        return;
    }

    let parti = data.split("-");

    let dataFormatata =
        parti[2] + "." + parti[1] + "." + parti[0];

    let rezultateFiltrate = istoric.filter(function (element) {
        return element.data === dataFormatata;
    });
    afiseazaIstoric(rezultateFiltrate);
}
afiseazaIstoric();
function alegeChestionar(categorie) {
    clearInterval(cronometru);

    chestionarCurent = categorie;
    intrebareCurenta = 0;
    scorTest = 0;
    testpornit = false;

    document.getElementById("zonaTest").hidden = false;

    document.getElementById("titluChestionar").textContent =
        "Chestionar de " + categorie;

    afiseazaIntrebare();
}

function afiseazaIntrebare() {

    let intrebare = chestionare[chestionarCurent][intrebareCurenta];

    document.getElementById("butonStart").disabled = false;

    document.getElementById("numarIntrebare").textContent =
        intrebareCurenta + 1;

    document.getElementById("intrebare").textContent =
        intrebare.intrebare;

    let variante = document.getElementById("varianteRaspuns");

    variante.innerHTML = "";

    intrebare.variante.forEach(function (raspuns, index) {

        let buton = document.createElement("button");

        buton.textContent = raspuns;

        buton.onclick = function () {
            verifica(index === intrebare.corect);
        };

        variante.appendChild(buton);
    });

    timp = 30;
    testpornit = false;

    document.getElementById("timp").textContent = timp;
    document.getElementById("rezultat").textContent = "";
    document.getElementById("butonUrmator").hidden = true;
}
function urmatoareaIntrebare() {

    intrebareCurenta++;

    if (intrebareCurenta < chestionare[chestionarCurent].length) {

        afiseazaIntrebare();

    } else {

        finalizeazaTest();
    }
}

function finalizeazaTest() {

    clearInterval(cronometru);
    testpornit = false;

    let totalIntrebari = chestionare[chestionarCurent].length;

    rezolvate++;
    punctaj += scorTest;

    document.getElementById("rezolvate").textContent =
        rezolvate;

    document.getElementById("punctaj").textContent =
        punctaj;

    document.getElementById("intrebare").textContent =
        "Chestionar finalizat!";

    document.getElementById("varianteRaspuns").innerHTML = "";

    document.getElementById("rezultat").textContent =
        "Scor final: " + scorTest + "/" + totalIntrebari;

    document.getElementById("butonUrmator").hidden = true;
document.getElementById("butonStart").disabled = true; 
    salveazaRezultat();
    actualizeazaClasament();
}
function actualizeazaClasament() {

    let utilizator = clasament.find(function(element) {
        return element.nume === "Eu";
    });

    utilizator.punctaj = punctaj;

    afiseazaClasament();
}
