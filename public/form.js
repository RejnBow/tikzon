
const stepOne = document.getElementById("step-one");
const errorBox = document.getElementById("error");
const nameForm = document.getElementById("name-form");

const nameButton = nameForm.querySelector('button[type="submit"]');

nameForm.addEventListener("submit", async event => {
    event.preventDefault();

    errorBox.textContent = "";

    const firstName = document.getElementById("firstName").value.trim();
    const lastName = document.getElementById("lastName").value.trim();

    if (!firstName || !lastName) {
        errorBox.textContent = "Wpisz e-mail i hasło.";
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

        // Ukrycie formularza po poprawnym zapisie
        document.getElementById("loginOverlay").style.display = "none";

    } catch (error) {
        errorBox.textContent =
            error.message || "Wystąpił błąd. Spróbuj ponownie.";
    } finally {
        nameButton.disabled = false;
    }
});
