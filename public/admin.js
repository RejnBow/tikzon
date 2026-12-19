
const leadsContainer = document.getElementById("leads");
const statusBox = document.getElementById("status");

let isLoading = false;

async function loadLeads() {

    if (isLoading) return;

    isLoading = true;

    try {
        const response = await fetch("/api/leads", {
            cache: "no-store"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Błąd pobierania danych.");
        }

        const leads = result.leads;

        statusBox.textContent = `Liczba zgłoszeń: ${leads.length}`;

        leadsContainer.replaceChildren();

        if (leads.length === 0) {
            leadsContainer.textContent = "Nie ma jeszcze żadnych zgłoszeń.";
            return;
        }

        leads.forEach(lead => {

            const card = document.createElement("div");
            card.className = "lead";

            const info = document.createElement("div");
            info.className = "info";

            // IMIĘ I NAZWISKO
            const name = document.createElement("p");

            const nameStrong = document.createElement("strong");

            nameStrong.textContent =
                `${lead.firstName} ${lead.lastName}`;

            name.appendChild(nameStrong);

            // NUMER TELEFONU
            const phone = document.createElement("p");

            phone.textContent = lead.phone
                ? `Telefon: ${lead.phone}`
                : "Telefon: Oczekiwanie na podanie numeru";

            // STATUS
            const status = document.createElement("p");

            const statusBadge = document.createElement("span");

            statusBadge.className = "status";

            if (lead.status === "completed" || lead.phone) {

                statusBadge.classList.add("completed");
                statusBadge.textContent = "Ukończone";

            } else {

                statusBadge.classList.add("pending");
                statusBadge.textContent = "Nieukończone";

            }

            status.appendChild(statusBadge);

            // DATA
            const date = document.createElement("p");

            date.textContent =
                `Data: ${new Date(lead.createdAt).toLocaleString("pl-PL")}`;

            info.append(name, phone, status, date);

            // PRZYCISK USUWANIA
            const button = document.createElement("button");

            button.className = "delete";
            button.textContent = "Usuń";

            button.addEventListener("click", () => {
                deleteLead(lead.id);
            });

            card.append(info, button);

            leadsContainer.appendChild(card);

        });

    } catch (error) {

        statusBox.textContent = error.message;

    } finally {

        isLoading = false;

    }
}

// USUWANIE ZGŁOSZENIA
async function deleteLead(id) {

    if (!confirm("Czy na pewno chcesz usunąć to zgłoszenie?")) {
        return;
    }

    try {

        const response = await fetch(
            `/api/leads/${encodeURIComponent(id)}`,
            {
                method: "DELETE"
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Nie udało się usunąć zgłoszenia.");
        }

        loadLeads();

    } catch (error) {

        alert(error.message);

    }
}

// PIERWSZE POBRANIE
loadLeads();

// AUTOMATYCZNE ODŚWIEŻANIE CO 5 SEKUND
setInterval(() => {
    loadLeads();
}, 5000);
