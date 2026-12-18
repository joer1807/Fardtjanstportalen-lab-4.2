"use strict";

// så sidan inte laddar upp förrän HTML klart
document.addEventListener("DOMContentLoaded", function () {

    // Det lättlästa läget först 

    // leta upp knappen för lättläst läge i HTML koden. blir grid column om aktiverat. 
    const easyReadBtn = document.getElementById("easy-read-btn");

    // kollar om knappen finns på html
    if (easyReadBtn) {

        // lyssnar om användaren trycker på knappen
        easyReadBtn.addEventListener("click", function () {

            // kolla om knappen är påslagen eller inte, med true 
            const isPressed = easyReadBtn.getAttribute("aria-pressed") === "true";
            // om den är på blir värdet sant/falsk tvärtom med utropstecknet
            const nextState = !isPressed;

            // om den är på så ska css ändra sidan till större, nextstate. 
            document.body.classList.toggle("easy-read", nextState);

            // aria attributet slås på när läsläget är på. 
            easyReadBtn.setAttribute("aria-pressed", String(nextState));
            // den här koden byter texten på knappen på/av
            easyReadBtn.textContent = nextState ? "Lättläst läge: På" : "Lättläst läge: Av";
        });
    } // <-- Stänger if (easyReadBtn)

    // ska kunna växla mellan vyerna boka en resa och mina bokade resor

    // Hämta de två flikknapparna från HTML
    const tabBook = document.getElementById("tab-book");
    const tabManage = document.getElementById("tab-manage");

    // Hämta de två innehållsrutorna (vyerna) från HTML
    const viewBook = document.getElementById("view-book");
    const viewManage = document.getElementById("view-manage");

    // Skapa en återanvändbar funktion som byter aktiv flik och synlig ruta
    function switchView(activeTab, inactiveTab, showPanel, hidePanel) {
        // Gör den valda fliken aktiv (både visuellt och för skärmläsare)
        activeTab.classList.add("active");
        activeTab.setAttribute("aria-selected", "true");

        // Gör den andra fliken inaktiv
        inactiveTab.classList.remove("active");
        inactiveTab.setAttribute("aria-selected", "false");

        // Visa rätt innehållsruta och göm den andra
        showPanel.hidden = false;
        hidePanel.hidden = true;
    }

    // Kontrollera att båda flikknapparna finns på sidan
    if (tabBook && tabManage) {

        // När man klickar på "Boka ny resa": visa bokningsvyn, göm mina resor
        tabBook.addEventListener("click", function () {
            switchView(tabBook, tabManage, viewBook, viewManage);
        });

        // När man klickar på "Mina bokade resor": visa mina resor, göm bokningsvyn
        tabManage.addEventListener("click", function () {
            switchView(tabManage, tabBook, viewManage, viewBook);
        });
    }

    // här kommer bokningsformuläret med återkommande resa/hantera sin resa 
    // hämta först ID:na 

    const bookingForm = document.getElementById("booking-form"); // bokningsformuläret
    const bookingFeedback = document.getElementById("booking-feedback"); // rutan för feedback
    const recurringCheckbox = document.getElementById("recurring-trip"); // lyssnar på knappen sen fälls rutan för återkommande resa
    const recurringOptions = document.getElementById("recurring-options"); // veckodagar och slutdatum, fälls ut. 
    const tripsList = document.getElementById("trips-list"); // alla resor man bokat fältet
    const noTripsMsg = document.getElementById("no-trips-msg"); // texten visar att inga resor är bokade. 
    const manageFeedback = document.getElementById("manage-feedback"); // Rutan som visar meddelande när man ändrar eller avbokar en resa
    let tripCount = 0; // den här håller koll på antalet bokade resor. Börjar på noll då. 

    // IF - kontrollerar att både kryssrutan och panelen finns i HTML-koden
    if (recurringCheckbox && recurringOptions) {

        // lyssnar på om rutan kryssas i eller ur
        recurringCheckbox.addEventListener("change", function () {
            // Spara om rutan är ikryssad (true) eller inte (false)
            const isChecked = recurringCheckbox.checked;
            // Visa panelen om rutan är ikryssad (hidden = false), annars dölj den (hidden = true)
            recurringOptions.hidden = !isChecked;
            // Tala om för skärmläsaren om panelen under kryssrutan nu är öppen ("true") eller stängd ("false")
            recurringCheckbox.setAttribute("aria-expanded", String(isChecked));
        });
    }


    // Kontrollera att bokningsformuläret finns i HTML-koden
    if (bookingForm) {

        // Lyssna på när formuläret skickas (när man klickar på "Bekräfta bokning")
        bookingForm.addEventListener("submit", function (event) {

            // Hindra webbläsaren från att ladda om hela sidan (annars tappas bokningen)
            event.preventDefault();

            // Hämta alla text- och datumfält från formuläret
            const fromInput = document.getElementById("from-address"); // Fältet för upphämtningsadress
            const toInput = document.getElementById("to-address"); // Fältet för destinationsadress
            const dateInput = document.getElementById("travel-date"); // Fältet för resdatum
            const timeInput = document.getElementById("travel-time"); // Fältet för önskad avresetid
            const endDateInput = document.getElementById("end-date"); // Fältet för slutdatum (vid återkommande resa)

            // Lägg alla fält i en lista och gå igenom dem ett efter ett för att nollställa gamla felmarkeringar
            [fromInput, toInput, dateInput, timeInput, endDateInput].forEach(function (input) {
                if (input) input.removeAttribute("aria-invalid");
            });

            // Hämta värdena som användaren har skrivit in eller valt i formuläret
            const from = fromInput.value.trim(); // Hämtar upphämtningsadressen och tar bort onödiga mellanslag
            const to = toInput.value.trim(); // Hämtar destinationsadressen och tar bort onödiga mellanslag
            const date = dateInput.value; // Hämtar det valda datumet
            const time = timeInput.value; // Hämtar den valda tiden

            // Hämta fälten för ledsagare, antal medresenärer och meddelande till föraren
            const escortCheckbox = document.getElementById("escort"); // Kryssruta för beviljad ledsagare (0 kr)
            const companionSelect = document.getElementById("companion-count"); // Rullgardinslista för antal medresenärer
            const driverNoteInput = document.getElementById("driver-note"); // Textfält för valfritt meddelande till föraren

            const hasEscort = escortCheckbox ? escortCheckbox.checked : false; // True om beviljad ledsagare är ikryssad
            const companionCount = companionSelect ? Number(companionSelect.value) : 0; // Gör om valt antal medresenärer till siffra (0, 1 eller 2)
            const driverNote = driverNoteInput ? driverNoteInput.value.trim() : ""; // Hämtar meddelandet utan onödiga mellanslag
            const isRecurring = recurringCheckbox && recurringCheckbox.checked; // Kollar om återkommande resa är ikryssad

            // Skapa en lista (array) med alla obligatoriska fält och det värde användaren har fyllt i
            const requiredFields = [
                { input: fromInput, value: from },
                { input: toInput, value: to },
                { input: dateInput, value: date },
                { input: timeInput, value: time }
            ];

            // Leta upp det FÖRSTA fältet i listan som saknar värde
            const firstMissing = requiredFields.find(function (field) {
                return !field.value;
            });

            // Om minst ett obligatoriskt fält saknas
            if (firstMissing) {
                requiredFields.forEach(function (field) {
                    if (!field.value) field.input.setAttribute("aria-invalid", "true");
                });

                bookingFeedback.hidden = false;
                bookingFeedback.classList.add("error");
                bookingFeedback.textContent =
                    "Vänligen fyll i upphämtningsadress, destinationsadress, datum och tid.";
                firstMissing.input.focus();
                return;
            }

            // Skapa två tomma textvariabler för återkommande resa
            let recurringText = "";
            let recurringCardHtml = "";

            // Kontrollera om kryssrutan för återkommande resa är ikryssad
            if (isRecurring) {
                const selectedDays = Array.from(
                    document.querySelectorAll('input[name="weekdays"]:checked')
                ).map(function (cb) {
                    return cb.value;
                });

                const endDate = endDateInput.value;

                // Kontrollera om veckodagar eller slutdatum saknas
                if (selectedDays.length === 0 || !endDate) {
                    bookingFeedback.hidden = false;
                    bookingFeedback.classList.add("error");
                    bookingFeedback.textContent =
                        "Välj minst en veckodag och ett slutdatum för din återkommande resa.";

                    if (selectedDays.length === 0) {
                        const firstWeekday = document.querySelector('input[name="weekdays"]');
                        if (firstWeekday) firstWeekday.focus();
                    } else {
                        endDateInput.setAttribute("aria-invalid", "true");
                        endDateInput.focus();
                    }
                    return;
                }

                recurringText = "<br><strong>Återkommande:</strong> Varje " + selectedDays.join(", ") + " t.o.m. " + endDate + ".";
                recurringCardHtml = "<p><strong>Återkommande:</strong> Varje " + selectedDays.join(", ") + " t.o.m. " + endDate + "</p>";
            }


         // Hämta alla ikryssade rutor för hjälpmedel (rollator, rullstol, elrullstol, ledarhund)
            const aids = Array.from(
                document.querySelectorAll('input[name="aids"]:checked')
            ).map(function (cb) {
                return cb.value;
            });

            // Skapa en lista för sällskap under resan (beviljad ledsagare och/eller medresenärer)
            const companyList = [];
            if (hasEscort) {
                companyList.push("Beviljad ledsagare"); // Kostnadsfri ledsagare (0 kr)
            }
            if (companionCount === 1) {
                companyList.push("1 medresenär"); // Singular vid 1 medresenär
            } else if (companionCount > 1) {
                companyList.push(companionCount + " medresenärer"); // Plural vid 2 eller fler
            }

            // Formatera texterna som ska visas på reskortet (eller standardtext om inget valts)
            const aidsText = aids.length > 0 ? aids.join(", ") : "Inga hjälpmedel";
            const companyText = companyList.length > 0 ? companyList.join(", ") : "Reser ensam";
            const noteCardHtml = driverNote ? "<p><strong>Info till förare:</strong> " + driverNote + "</p>" : "";

            // Räkna ut total egenavgift: 45 kr grundavgift + 45 kr per medresenär (ledsagare är 0 kr)
            const totalPrice = 45 + (companionCount * 45);

            // Öka räknaren för antal bokade resor med 1
            tripCount++;
            tabManage.textContent = "Mina bokade resor (" + tripCount + ")";
            if (noTripsMsg) noTripsMsg.hidden = true;
            if (manageFeedback) manageFeedback.hidden = true;

            // Spara resans uppgifter i nya variabler så att de kan ändras senare
            let currentFrom = from;
            let currentTo = to;
            let currentDate = date;
            let currentTime = time;

            // Skapa en ny div för reskortet i minnet för en bokning 
            const tripCard = document.createElement("div");
            tripCard.className = "trip-card";

            tripCard.innerHTML =  //fyller i rutan med all bokningsdata
                '<p class="trip-datetime"><strong>Datum:</strong> ' + currentDate + ', kl. ' + currentTime + '</p>' +
                '<p class="trip-from"><strong>Från:</strong> ' + currentFrom + '</p>' +
                '<p class="trip-to"><strong>Till:</strong> ' + currentTo + '</p>' +
                '<p><strong>Hjälpmedel:</strong> ' + aidsText + '</p>' +
                '<p><strong>Sällskap:</strong> ' + companyText + '</p>' +
                noteCardHtml +
                recurringCardHtml +
                '<div class="cta-group">' +
                    '<button type="button" class="btn btn-secondary edit-time-btn" aria-expanded="false" aria-label="Ändra resa till ' + currentTo + ' den ' + currentDate + '">Ändra resa</button>' +
                    '<button type="button" class="btn btn-danger cancel-btn" aria-label="Avboka resa till ' + currentTo + ' den ' + currentDate + '">Avboka resa</button>' +
                '</div>' +
                '<div class="edit-panel" hidden>' +
                    '<div class="form-group">' +
                        '<label>Ny upphämtningsadress:' +
                            '<input type="text" class="new-from-input" value="' + currentFrom + '">' +
                        '</label>' +
                        '<label>Ny destinationsadress:' +
                            '<input type="text" class="new-to-input" value="' + currentTo + '">' +
                        '</label>' +
                        '<div class="form-row">' +
                            '<label>Nytt datum:' +
                                '<input type="date" class="new-date-input" value="' + currentDate + '">' +
                            '</label>' +
                            '<label>Ny hämtningstid:' +
                                '<input type="time" class="new-time-input" value="' + currentTime + '">' +
                            '</label>' +
                        '</div>' +
                        '<button type="button" class="btn btn-primary save-time-btn">Spara ändringar</button>' +
                    '</div>' +
                '</div>';


            // Hämta knappar, fält och texter INUTI just detta reskort
            const editBtn = tripCard.querySelector(".edit-time-btn");
            const cancelBtn = tripCard.querySelector(".cancel-btn");
            const editPanel = tripCard.querySelector(".edit-panel");
            const saveBtn = tripCard.querySelector(".save-time-btn");

            const newFromInput = tripCard.querySelector(".new-from-input");
            const newToInput = tripCard.querySelector(".new-to-input");
            const newDateInput = tripCard.querySelector(".new-date-input");
            const newTimeInput = tripCard.querySelector(".new-time-input");

            const dateTimeText = tripCard.querySelector(".trip-datetime");
            const fromText = tripCard.querySelector(".trip-from");
            const toText = tripCard.querySelector(".trip-to");

            // Lyssna på klick på knappen "Ändra resa"
            editBtn.addEventListener("click", function () {
                const isExpanded = editBtn.getAttribute("aria-expanded") === "true";
                editBtn.setAttribute("aria-expanded", String(!isExpanded));
                editPanel.hidden = isExpanded;
                if (!isExpanded) newFromInput.focus();
            });

            // Lyssna på klick på knappen "Spara ändringar"
            saveBtn.addEventListener("click", function () {
                const updatedFrom = newFromInput.value.trim();
                const updatedTo = newToInput.value.trim();
                const updatedDate = newDateInput.value;
                const updatedTime = newTimeInput.value;

                if (!updatedFrom || !updatedTo || !updatedDate || !updatedTime) {
                    manageFeedback.hidden = false;
                    manageFeedback.classList.add("error");
                    manageFeedback.textContent =
                        "Fyll i både upphämtningsadress, destinationsadress, datum och tid.";
                    return;
                }

                currentFrom = updatedFrom;
                currentTo = updatedTo;
                currentDate = updatedDate;
                currentTime = updatedTime;

                dateTimeText.innerHTML = "<strong>Datum:</strong> " + currentDate + ", kl. " + currentTime;
                fromText.innerHTML = "<strong>Från:</strong> " + currentFrom;
                toText.innerHTML = "<strong>Till:</strong> " + currentTo;

                editBtn.setAttribute("aria-label", "Ändra resa till " + currentTo + " den " + currentDate);
                cancelBtn.setAttribute("aria-label", "Avboka resa till " + currentTo + " den " + currentDate);

                editPanel.hidden = true;
                editBtn.setAttribute("aria-expanded", "false");
                manageFeedback.hidden = false;
                manageFeedback.classList.remove("error");
                manageFeedback.textContent = "Din resa är nu ändrad: från " + currentFrom + " till " + currentTo + " den " + currentDate + " kl. " + currentTime + ".";
                editBtn.focus();
            });

            // Lyssna på klick på knappen "Avboka resa"
            cancelBtn.addEventListener("click", function () {
                tripCard.remove();
                tripCount--;
                tabManage.textContent = "Mina bokade resor (" + tripCount + ")";
                if (tripCount === 0 && noTripsMsg) noTripsMsg.hidden = false;
                manageFeedback.hidden = false;
                manageFeedback.classList.remove("error");
                manageFeedback.textContent = "Din resa till " + currentTo + " den " + currentDate + " har avbokats.";
                tabManage.focus();
            });
 
            // Lägg in det färdiga reskortet i listan under "Mina bokade resor"
            tripsList.appendChild(tripCard);   //blir då mina bokade resor

            // Dölj formuläret och visa kvittot
            bookingForm.hidden = true;
            bookingFeedback.hidden = false;
            bookingFeedback.classList.remove("error");
            bookingFeedback.innerHTML =
                "<strong>Din resa är bokad!</strong><br>" +
                "Från " + from + " till " + to + " den " + date + " kl. " + time + "." + recurringText + "<br>" +
                "Beräknad egenavgift per resa: " + totalPrice + " kr. Du hittar resan under \"Mina bokade resor\".<br><br>" +
                '<button type="button" id="book-another-btn" class="btn btn-secondary">Boka en till resa</button>';

            // Flytta fokus till bekräftelsen
            bookingFeedback.setAttribute("tabindex", "-1");
            bookingFeedback.focus();

            // Återställ och visa formuläret igen vid klick på "Boka en till resa"
            const bookAnotherBtn = document.getElementById("book-another-btn");
            if (bookAnotherBtn) {
                bookAnotherBtn.addEventListener("click", function () {
                    bookingForm.reset();
                    if (recurringOptions) {
                        recurringOptions.hidden = true;
                        recurringCheckbox.setAttribute("aria-expanded", "false");
                    }
                    bookingFeedback.hidden = true;
                    bookingForm.hidden = false;
                    fromInput.focus();
                });
            }

        }); // <-- Stänger bookingForm.addEventListener("submit")
    } // <-- Stänger if (bookingForm)

}); // <-- Stänger document.addEventListener("DOMContentLoaded")
