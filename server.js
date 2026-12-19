
const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = 3000;

const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "leads.json");

// TWORZENIE FOLDERU I PLIKU
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, "[]", "utf8");
}

app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));

// ODCZYT DANYCH
function readLeads() {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}

// ZAPIS DANYCH
function saveLeads(leads) {
    fs.writeFileSync(
        DATA_FILE,
        JSON.stringify(leads, null, 2),
        "utf8"
    );
}

// ======================================
// ETAP 1 - TWORZENIE NOWEGO ZGŁOSZENIA
// ======================================

app.post("/api/leads", (req, res) => {

    const { firstName, lastName } = req.body || {};

    const first = typeof firstName === "string"
        ? firstName.trim()
        : "";

    const last = typeof lastName === "string"
        ? lastName.trim()
        : "";

    if (
        !first ||
        first.length > 60 ||
        !last ||
        last.length > 60
    ) {
        return res.status(400).json({
            error: "Wpisz poprawne imię i nazwisko."
        });
    }

    try {

        const leads = readLeads();

        const newLead = {
            id: crypto.randomUUID(),
            firstName: first,
            lastName: last,
            phone: "",
            status: "pending",
            createdAt: new Date().toISOString()
        };

        // ZAPIS OD RAZU PO PIERWSZYM ETAPIE
        leads.unshift(newLead);

        saveLeads(leads);

        res.status(201).json({
            ok: true,
            leadId: newLead.id
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "Nie udało się zapisać zgłoszenia."
        });

    }

});

// ======================================
// ETAP 2 - DOPISANIE NUMERU TELEFONU
// ======================================

app.patch("/api/leads/:id", (req, res) => {

    const { phone } = req.body || {};

    const tel = typeof phone === "string"
        ? phone.trim()
        : "";

    if (!/^[0-9]{6}$/.test(tel)) {

        return res.status(400).json({
            error: "Wpisz dokładnie 6 cyfr."
        });

    }

    try {

        const leads = readLeads();

        // SZUKANIE WCZEŚNIEJSZEGO ZGŁOSZENIA
        const lead = leads.find(item => item.id === req.params.id);

        if (!lead) {

            return res.status(404).json({
                error: "Nie znaleziono zgłoszenia."
            });

        }

        // AKTUALIZACJA TEGO SAMEGO ZGŁOSZENIA
        lead.phone = tel;
        lead.status = "completed";
        lead.completedAt = new Date().toISOString();

        saveLeads(leads);

        res.json({
            ok: true,
            message: "Numer telefonu został zapisany."
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "Nie udało się zaktualizować zgłoszenia."
        });

    }

});

// ======================================
// POBIERANIE ZGŁOSZEŃ DO PANELU
// ======================================

app.get("/api/leads", (req, res) => {

    try {

        const leads = readLeads();

        // ZACHOWANIE ZGODNOŚCI ZE STARYMI ZGŁOSZENIAMI
        const normalizedLeads = leads.map(lead => ({
            ...lead,
            phone: lead.phone || "",
            status: lead.status || (lead.phone ? "completed" : "pending")
        }));

        res.set("Cache-Control", "no-store");

        res.json({
            leads: normalizedLeads
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "Błąd odczytu zgłoszeń."
        });

    }

});

// ======================================
// USUWANIE ZGŁOSZENIA
// ======================================

app.delete("/api/leads/:id", (req, res) => {

    try {

        const leads = readLeads();

        const updated = leads.filter(
            lead => lead.id !== req.params.id
        );

        if (updated.length === leads.length) {

            return res.status(404).json({
                error: "Nie znaleziono zgłoszenia."
            });

        }

        saveLeads(updated);

        res.json({
            ok: true
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "Nie udało się usunąć zgłoszenia."
        });

    }

});

// ======================================
// URUCHOMIENIE SERWERA
// ======================================

app.listen(PORT, () => {

    console.log(`Serwer działa: http://localhost:${PORT}`);

    console.log(
        `Panel instalatora: http://localhost:${PORT}/admin`
    );

});
