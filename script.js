
function afiseaza(pagina) {
    document.getElementById("acasa").hidden = true;
    document.getElementById("chestionare").hidden = true;
    document.getElementById("obiceiuri").hidden = true;
    document.getElementById("calendar").hidden = true;

    document.getElementById(pagina).hidden = false;
}
let timp = 30;
let cronometru;
let testpornit=false;
let rezolvate=0;
let punctaj=0;
function pornesteCronometru() {
    testpornit = true;
    clearInterval(cronometru);
    document.getElementById("rezultat").innerText = "";
    timp = 30;
    document.getElementById("timp").textContent = timp;

    cronometru = setInterval(function () {
        timp--;
        document.getElementById("timp").textContent = timp;

        if (timp <= 0) {
            clearInterval(cronometru);
            alert("Timpul a expirat!");
        }
    }, 1000);
}
function verifica(corect) {
    if (testpornit == false) {
        alert("Nu ai pornit testul!");
        return;
    }

    if (timp <= 0) {
        alert("Timpul a expirat! Nu mai poti raspunde.");
        return;
    }

    clearInterval(cronometru);
    testpornit = false;

    let puncte = 0;

    if (corect == true) {
        puncte = 1;
        document.getElementById("rezultat").innerText = "Raspuns corect!";
    } else {
        document.getElementById("rezultat").innerText = "Raspuns gresit!";
    }

    inregistreazaScor(chestionarCurent, puncte);
}
let indeplinite = 0;
let zileActive = [];
let cheieScoruri = "quiztrack_scoruri";

let chestionarCurent = {
    id: "contabilitate",
    titlu: "Chestionar de contabilitate",
    total: 1
};

function citesteScoruri() {
    let text = localStorage.getItem(cheieScoruri);

    if (!text) {
        return [];
    }

    try {
        let lista = JSON.parse(text);

        if (!Array.isArray(lista)) {
            return [];
        }

        return lista;
    } catch (eroare) {
        return [];
    }
}

function salveazaScoruri(lista) {
    localStorage.setItem(cheieScoruri, JSON.stringify(lista));
}

function inregistreazaScor(chestionar, puncte) {
    let lista = citesteScoruri();

    lista.push({
        id: String(Date.now()),
        chestionarId: chestionar.id,
        titlu: chestionar.titlu,
        scor: puncte,
        total: chestionar.total,
        data: new Date().toISOString()
    });

    salveazaScoruri(lista);
    actualizeazaContoare();
    deseneazaCronologie();
}

function actualizeazaContoare() {
    let lista = citesteScoruri();

    rezolvate = lista.length;
    punctaj = 0;

    for (let item of lista) {
        punctaj = punctaj + item.scor;
    }

    document.getElementById("rezolvate").innerText = rezolvate;
    document.getElementById("punctaj").textContent = punctaj;
}

function ziDinData(iso) {
    let data = new Date(iso);
    let luna = String(data.getMonth() + 1).padStart(2, "0");
    let zi = String(data.getDate()).padStart(2, "0");

    return data.getFullYear() + "-" + luna + "-" + zi;
}

function deseneazaCronologie() {
    let container = document.getElementById("cronologie");
    let filtru = document.getElementById("dataSelectata").value;
    let lista = citesteScoruri();

    lista.sort(function (a, b) {
        return new Date(b.data) - new Date(a.data);
    });

    if (filtru != "") {
        lista = lista.filter(function (item) {
            return ziDinData(item.data) == filtru;
        });
    }

    container.innerHTML = "";

    if (lista.length == 0) {
        let gol = document.createElement("p");
        gol.className = "cronologie-gol";

        if (filtru != "") {
            gol.textContent = "Niciun scor in aceasta zi";
        } else {
            gol.textContent = "Niciun scor inregistrat";
        }

        container.appendChild(gol);
        return;
    }

    let linie = document.createElement("ol");
    linie.className = "cronologie-lista";

    for (let item of lista) {
        let rand = document.createElement("li");
        rand.className = "cronologie-item";

        let cand = document.createElement("p");
        cand.className = "cronologie-data";
        cand.textContent = new Date(item.data).toLocaleString("ro-RO");

        let titlu = document.createElement("p");
        titlu.className = "cronologie-titlu";
        titlu.textContent = item.titlu;

        let scor = document.createElement("p");
        scor.className = "cronologie-scor";
        scor.textContent = "Scor: " + item.scor + " / " + item.total;

        rand.appendChild(cand);
        rand.appendChild(titlu);
        rand.appendChild(scor);
        linie.appendChild(rand);
    }

    container.appendChild(linie);
}

function filtreazaCronologie() {
    deseneazaCronologie();
}

function arataToateScorurile() {
    document.getElementById("dataSelectata").value = "";
    deseneazaCronologie();
}

function adaugaObicei() {
    let obicei = document.getElementById("obiceiNou").value;

    if (obicei.trim() == "") {
        alert("Scrie un obicei!");
        return;
    }

    let element = document.createElement("li");

    let bifa = document.createElement("input");
    bifa.type = "checkbox";

    bifa.onchange = function () {
        if (bifa.checked == true) {
            indeplinite++;
        } else {
            indeplinite--;
        }

        document.getElementById("indeplinite").textContent = indeplinite;

        let data = new Date().toLocaleDateString("ro-RO");

        if (indeplinite > 0) {
            if (!zileActive.includes(data)) {
                zileActive.push(data);
            }
        } else {
            zileActive = zileActive.filter(zi => zi !== data);
        }

        document.getElementById("zileActive").textContent =
            zileActive.join(", ");

        calculeazaSerie();
        calculeazaSerieLunga();
    };

    element.appendChild(bifa);
    element.appendChild(document.createTextNode(" " + obicei));

    document.getElementById("listaObiceiuri").appendChild(element);
    document.getElementById("obiceiNou").value = "";
}

let astazi = new Date();

document.getElementById("dataAstazi").textContent =
    astazi.toLocaleDateString("ro-RO");

actualizeazaContoare();
deseneazaCronologie();

function calculeazaSerie() {
    let serie = 0;
    let data = new Date();

    if (!zileActive.includes(data.toLocaleDateString("ro-RO"))) {
        data.setDate(data.getDate() - 1);
    }

    while (zileActive.includes(data.toLocaleDateString("ro-RO"))) {
        serie++;
        data.setDate(data.getDate() - 1);
    }

    document.getElementById("serieCurenta").textContent = serie;
}

function calculeazaSerieLunga() {
    let maxim = 0;

    for (let zi of zileActive) {
        let parti = zi.split(".");
        let data = new Date(parti[2], parti[1] - 1, parti[0]);
        let serie = 0;

        while (zileActive.includes(data.toLocaleDateString("ro-RO"))) {
            serie++;
            data.setDate(data.getDate() - 1);
        }

        if (serie > maxim) {
            maxim = serie;
        }
    }

    document.getElementById("serieLunga").textContent = maxim;
}

