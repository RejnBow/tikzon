
const stepOne = document.getElementById("step-one");
const stepTwo = document.getElementById("step-two");
const stepDone = document.getElementById("step-done");
const errorBox = document.getElementById("error");

const nameForm = document.getElementById("name-form");
const phoneForm = document.getElementById("phone-form");

const nameButton = nameForm.querySelector('button[type="submit"]');
const phoneButton = phoneForm.querySelector('button[type="submit"]');

let leadId = null;

// ETAP 1 - ZAPIS IMIENIA I NAZWISKA
nameForm.addEventListener("submit", async event => {
    event.preventDefault();

    errorBox.textContent = "";

    const firstName = document.getElementById("firstName").value.trim();
    const lastName = document.getElementById("lastName").value.trim();

    if (!firstName || !lastName) {
        errorBox.textContent = "Wpisz imię i nazwisko.";
        return;
    }

    nameButton.disabled = true;

    try {
        const response = await fetch("/api/leads", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                firstName,
                lastName
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Nie udało się zapisać danych.");
        }

        // Zapamiętanie ID utworzonego zgłoszenia
        leadId = result.leadId;

        // Przejście do drugiego etapu dopiero po zapisie
        stepOne.hidden = true;
        stepTwo.hidden = false;

        document.getElementById("phone").focus();

    } catch (error) {
        errorBox.textContent =
            error.message || "Wystąpił błąd. Spróbuj ponownie.";
    } finally {
        nameButton.disabled = false;
    }
});

// POWRÓT DO ETAPU 1
document.getElementById("back-button").addEventListener("click", () => {
    errorBox.textContent = "";

    stepTwo.hidden = true;
    stepOne.hidden = false;
});

// ETAP 2 - DOPISANIE NUMERU TELEFONU
phoneForm.addEventListener("submit", async event => {
    event.preventDefault();

    errorBox.textContent = "";

    const phone = document.getElementById("phone").value.trim();

    if (!leadId) {
        errorBox.textContent = "Nie znaleziono zgłoszenia. Zacznij od początku.";
        return;
    }

    if (!/^[0-9]{6}$/.test(phone)) {
        errorBox.textContent = "Wpisz dokładnie 6 cyfr.";
        return;
    }

    phoneButton.disabled = true;

    try {
        const response = await fetch(
            `/api/leads/${encodeURIComponent(leadId)}`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    phone
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Nie udało się zapisać numeru telefonu.");
        }

        // Wyświetlenie zakończenia
        stepTwo.hidden = true;
        stepDone.hidden = false;

    } catch (error) {
        errorBox.textContent =
            error.message || "Wystąpił błąd. Spróbuj ponownie.";
    } finally {
        phoneButton.disabled = false;
    }
});
