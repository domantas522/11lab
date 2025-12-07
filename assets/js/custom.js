document.addEventListener("DOMContentLoaded", function() {
    const form = document.querySelector(".contact-form");
    if (!form) return;

    const submitBtn = form.querySelector("button[type='submit']");
    const telInput = document.getElementById("telefonas");

    // Užrakinti mygtuką iš karto
    if (submitBtn) submitBtn.disabled = true;

    // VALIDACIJOS FUNKCIJOS (tik su boolean grąžinimu)
    function validateVardas() {
        const el = document.getElementById("vardas");
        const value = el.value.trim();
        const ok = value !== "" && /^[a-zA-ZĄČĘĖĮŠŲŪŽąčęėįšųūž]+$/.test(value);
        el.style.borderColor = ok ? "green" : "red";
        return ok;
    }

    function validatePavarde() {
        const el = document.getElementById("pavarde");
        const value = el.value.trim();
        const ok = value !== "" && /^[a-zA-ZĄČĘĖĮŠŲŪŽąčęėįšųūž]+$/.test(value);
        el.style.borderColor = ok ? "green" : "red";
        return ok;
    }

    function validateEmail() {
        const el = document.getElementById("email");
        const value = el.value.trim();
        const ok = value !== "" && value.includes("@") && value.includes(".") && value.length > 5;
        el.style.borderColor = ok ? "green" : "red";
        return ok;
    }

    // Telefono validacija (370 + 8 skaitmenų = 11 skaitmenų)
    function validateTelefonas() {
        const digits = telInput.value.replace(/\D/g, '');
        const ok = digits.length === 11 && digits.startsWith("370");
        telInput.style.borderColor = ok ? "green" : "red";
        return ok;
    }

    // Adreso validacija (neprivaloma, bet jei įvesta - turi būti ne tuščia)
    function validateAdresas() {
        const el = document.getElementById("adresas");
        const value = el.value.trim();
        const ok = value === "" || value.length > 0; // visada true, nes neprivalomas
        el.style.borderColor = value ? "green" : "";
        return ok;
    }

    // TELEFONO FORMATAVIMAS
    telInput.addEventListener("input", function() {
        let digits = this.value.replace(/\D/g, '');

        // Tik 11 skaitmenų (370 + 8)
        if (digits.length > 11) digits = digits.slice(0, 11);

        // Visada prasidėti 370
        if (!digits.startsWith("370")) {
            digits = "370" + digits.replace(/^370/, '');
        }

        // Vietiniai 8 skaitmenys
        const local = digits.slice(3, 11);
        let formatted = "+370";
        if (local.length > 0) formatted += " " + local[0];
        if (local.length > 1) formatted += local.slice(1, 3);
        if (local.length > 3) formatted += " " + local.slice(3, 8);

        this.value = formatted;
        updateSubmitButton();
    });

    // Neleisti raidžių telefono lauke
    telInput.addEventListener("keydown", function(e) {
        const allowed = ['Backspace','Delete','ArrowLeft','ArrowRight','Tab'];
        if (!((e.key >= '0' && e.key <= '9') || allowed.includes(e.key))) {
            e.preventDefault();
        }
    });

    // MYGTUKO AKTYVAVIMAS/DEAKTYVAVIMAS
    function updateSubmitButton() {
        if (!submitBtn) return;
        
        // Tikrinti VISUS privalomus laukus
        const allValid = validateVardas() && 
                        validatePavarde() && 
                        validateEmail() && 
                        validateTelefonas();
        
        // Įjungti/išjungti mygtuką
        submitBtn.disabled = !allValid;
        
        // Pakeisti stilių (neprivaloma)
        if (allValid) {
            submitBtn.style.backgroundColor = "#4CAF50";
            submitBtn.style.color = "white";
            submitBtn.style.cursor = "pointer";
            submitBtn.style.opacity = "1";
        } else {
            submitBtn.style.backgroundColor = "#cccccc";
            submitBtn.style.color = "#666666";
            submitBtn.style.cursor = "not-allowed";
            submitBtn.style.opacity = "0.7";
        }
    }

    // Pridėti event listenerius visiems laukams
    const inputs = form.querySelectorAll("input");
    inputs.forEach(input => {
        input.addEventListener("input", () => {
            validateVardas();
            validatePavarde();
            validateEmail();
            validateTelefonas();
            validateAdresas();
            updateSubmitButton();
        });
        
        // Pradinė validacija kai laukas praranda fokusą (blur)
        input.addEventListener("blur", () => {
            validateVardas();
            validatePavarde();
            validateEmail();
            validateTelefonas();
            validateAdresas();
            updateSubmitButton();
        });
    });

    // FORMOS PATEIKIMAS
    form.addEventListener("submit", function(e) {
        e.preventDefault();

        // Dar kartą patikrinti prieš siunčiant
        if (!validateVardas() || !validatePavarde() || !validateEmail() || !validateTelefonas()) {
            alert("Formoje yra klaidų! Patikrinkite visus laukus.");
            return;
        }

        // Tavo esamas kodas...
        const duomenys = {
            vardas: document.getElementById("vardas").value,
            pavarde: document.getElementById("pavarde").value,
            email: document.getElementById("email").value,
            telefonas: document.getElementById("telefonas").value,
            adresas: document.getElementById("adresas").value,
            klausimas1: document.getElementById("klausimas1").value,
            klausimas2: document.getElementById("klausimas2").value,
            klausimas3: document.getElementById("klausimas3").value
        };

        const vidurkis = (Number(duomenys.klausimas1) + Number(duomenys.klausimas2) + Number(duomenys.klausimas3)) / 3;

        document.getElementById("rezultatai").innerHTML = `
            <h3>Duomenys:</h3>
            <p>Vardas: ${duomenys.vardas}</p>
            <p>Pavardė: ${duomenys.pavarde}</p>
            <p>El. paštas: ${duomenys.email}</p>
            <p>Telefonas: ${duomenys.telefonas}</p>
            <p>Adresas: ${duomenys.adresas || "-"}</p>
            <p>Klausimas 1: ${duomenys.klausimas1}/10</p>
            <p>Klausimas 2: ${duomenys.klausimas2}/10</p>
            <p>Klausimas 3: ${duomenys.klausimas3}/10</p>
            <p><b>${duomenys.vardas} ${duomenys.pavarde}: ${vidurkis.toFixed(1)}</b></p>
        `;
        showSuccessMessage("Duomenys pateikti sėkmingai!");
        
        // Išvalyti formą po sėkmingo pateikimo (neprivaloma)
        form.reset();
        updateSubmitButton(); // išjungti mygtuką iš naujo
    });

    // Iškviesti iš karto puslapio įkėlimo metu
    updateSubmitButton();
});

// Sėkmės pranešimo funkcija (lieka tokia pati)
function showSuccessMessage(message) {
    const popup = document.createElement("div");
    popup.textContent = message;
    popup.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: green;
        color: white;
        padding: 15px;
        border-radius: 5px;
    `;
    document.body.appendChild(popup);
    setTimeout(() => popup.remove(), 3000);
}