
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

    rezolvate++;
    document.getElementById("rezolvate").innerText = rezolvate;

    if (corect == true) {
        punctaj++;
        document.getElementById("punctaj").textContent = punctaj;
        document.getElementById("rezultat").innerText = "Raspuns corect!";
    } else {
        document.getElementById("rezultat").innerText = "Raspuns gresit!";
    }
}
let indeplinite = 0;
let zileActive = [];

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

