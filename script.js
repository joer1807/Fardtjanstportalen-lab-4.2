"use strict";

// så sidan inte laddar upp förrän HTML klart
document.addEventListener("DOMContentLoaded", function () {

    // Det lättlästa läget först 

    // leta upp knappen för lättläst läge i HTML koden. 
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

    });

//ska kunna växla mellan vyerna boka en resa och mina bokade resor

// Hämta de två flikknapparna från HTML
const tabBook = document.getElementById("tab-book");
const tabManage = document.getElementById("tab-manage");

// Hämta de två innehållsrutorna (vyerna) från HTML
const viewBook = document.getElementById("view-book");
const viewManage = document.getElementById("view-manage");

// Skapa en återanvändbar funktion som byter aktiv flik och synlig ruta
function switchView(activeTab, inactiveTab, showPanel, hidePanel) {
    //  Gör den valda fliken aktiv (både visuellt och för skärmläsare)
    activeTab.classList.add("active");
    activeTab.setAttribute("aria-selected", "true");

    //  Gör den andra fliken inaktiv
    inactiveTab.classList.remove("active");
    inactiveTab.setAttribute("aria-selected", "false");

    //  Visa rätt innehållsruta och göm den andra
    showPanel.hidden = false;
    hidePanel.hidden = true;
}

// Kontrollera att båda flikknapparna finns på sidan
if (tabBook && tabManage) {

    // När man klickar på "Boka ny resa": visa bokningsvyn, göm mina resor
    tabBook.addEventListener("click", function () {
        switchView(tabBook, tabManage, viewBook, viewManage);
    });

    // När man klickar på "Mina bokade resor": visa mina resor, göm bokningsvyn, switchView är tomma först innan vi klickar. 
    tabManage.addEventListener("click", function () {
        switchView(tabManage, tabBook, viewManage, viewBook);
    });
}

// här kommer bokningsformuläret med återkommande resa/hantera sin resa 
//hämta först ID:na 

const bookingForm = document.getElementById("booking-form");  //bokningsformuläret
const bookingFeedback = document.getElementById("booking-feedback");  //rutan för feedback
const recurringCheckbox = document.getElementById("recurring-trip"); //lyssnar på knappen sen fälls rutan för återkommande resa
const recurringOptions = document.getElementById("recurring-options"); //veckodagar och slutdatum, fälls ut. 
const tripsList = document.getElementById("trips-list"); //alla resor man bokat fältet
const noTripsMsg = document.getElementById("no-trips-msg");//texten visar att inga resor är bokade. 
const manageFeedback = document.getElementById("manage-feedback"); // Rutan som visar meddelande när man ändrar eller avbokar en resa
let tripCount = 0; //den här håller koll på antalet bokade resor. Börjar på noll då. 


//IF- kontollerar att både kryssrutan och panelen finns i HTML-koden

if (recurringCheckbox && recuringOptions) {

    //lyssnar på om rutan kryssas i eller ur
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

        // Skapa en function, Lägg alla fält i en lista och gå igenom dem ett efter ett för att nollställa gamla felmarkeringar
        [fromInput, toInput, dateInput, timeInput, endDateInput].forEach(function (input) {
            // Om fältet finns på sidan, ta bort eventuellt tidigare felattribut (aria-invalid)
            if (input) input.removeAttribute("aria-invalid");
        });

        // Hämta värdena som användaren har skrivit in eller valt i formuläret. Trim =tar bort ev mellanslag. 
        const from = fromInput.value.trim(); // Hämtar upphämtningsadressen och tar bort onödiga mellanslag (.trim())
        const to = toInput.value.trim(); // Hämtar destinationsadressen och tar bort onödiga mellanslag
        const date = dateInput.value; // Hämtar det valda datumet
        const time = timeInput.value; // Hämtar den valda tiden
        const hasCompanion = document.getElementById("companion").checked; // Kollar om kryssrutan för medresenär är ikryssad (true/false)
        const isRecurring = recurringCheckbox && recurringCheckbox.checked; // Kollar om kryssrutan för återkommande resa finns och är ikryssad (true/false)

        // Skapa en lista (array) med alla obligatoriska fält och det värde användaren har fyllt i
        const requiredFields = [
            { input: fromInput, value: from }, // Upphämtningsadress (själva fältet + texten)
            { input: toInput, value: to }, // Destinationsadress (själva fältet + texten)
            { input: dateInput, value: date }, // Datum (själva fältet + värdet)
            { input: timeInput, value: time } // Tid (själva fältet + värdet)
        ];

        // Leta upp det FÖRSTA fältet i listan som saknar värde (!field.value betyder "inte har ett värde")
        const firstMissing = requiredFields.find(function (field) {
            return !field.value; // Returnerar true om fältet är tomt, så .find() stannar på första felet
        });  //om first missing hittar ett tom fält kommer booking feedback. 

        // Om minst ett obligatoriskt fält saknas (firstMissing innehåller det första tomma fältet)
        if (firstMissing) {

            // Gå igenom alla fyra fält och markera samtliga tomma fält som ogiltiga
            requiredFields.forEach(function (field) {
                // Om fältet saknar värde (!field.value), sätt aria-invalid="true" för skärmläsaren
                if (!field.value) field.input.setAttribute("aria-invalid", "true");
            });

            bookingFeedback.hidden = false; // Gör meddelanderutan synlig på skärmen
            bookingFeedback.classList.add("error"); // Lägger till klassen "error" så rutan blir röd
            bookingFeedback.textContent =
                "Vänligen fyll i upphämtningsadress, destinationsadress, datum och tid."; // Skriver ut felmeddelandet
            firstMissing.input.focus(); // Flyttar markören (fokus) direkt till det första tomma fältet
            return; // Avbryter funktionen direkt så att ingen ogiltig resa bokas
        }

        //lyssnar av och skapar plats för ev återkommande resan här. Ingen eventlistener. 
        // Skapa två tomma textvariabler för återkommande resa (används i kvittot och på reskortet)
        let recurringText = "";
        let recurringCardHtml = "";  //om detta ska fyllas i kortet med bokade resan. 

        // Kontrollera om kryssrutan för återkommande resa är ikryssad
        if (isRecurring) {

            // Hämta alla ikryssade veckodagar och spara namnen (t.ex. "Måndag") i en lista
            const selectedDays = Array.from(  //skapar en array här. 
                document.querySelectorAll('input[name="weekdays"]:checked')
            ).map(function (cb) {
                return cb.value; // Hämtar veckodagens namn från varje ikryssad ruta
            });

            // Hämta det valda slutdatumet från datumfältet, ID endDate kommer från input i HTML. 
            const endDate = endDateInput.value;

            // Kontrollera om listan med valda veckodagar är tom (0 stycken) ELLER (||) om slutdatum saknas (!endDate)
            if (selectedDays.length === 0 || !endDate) {

                bookingFeedback.hidden = false; // Gör meddelanderutan synlig på skärmen
                bookingFeedback.classList.add("error"); // Lägger till klassen "error" så rutan blir röd, kopplar till CSS feedback box error 
                bookingFeedback.textContent =
                    "Välj minst en veckodag och ett slutdatum för din återkommande resa."; // Skriver ut felmeddelandet

                // Om användaren glömt att välja veckodag, inget hämtas i arrayen då:
                if (selectedDays.length === 0) {   //selectedDays är en array. 
                    const firstWeekday = document.querySelector('input[name="weekdays"]'); // Hämta första kryssrutan (Måndag)
                    if (firstWeekday) firstWeekday.focus(); // Flytta markören direkt till Måndag så man kan kryssa i
                } else {
                    // Annars var veckodag vald men slutdatum saknades:
                    endDateInput.setAttribute("aria-invalid", "true"); // Markera slutdatumet som ogiltigt (ger röd ram + info till skärmläsare)
                    endDateInput.focus(); // Flytta markören direkt till datumfältet
                }

                return; // Avbryt bokningen direkt så att ingenting sparas förrän felet är rättat
            }
            // Om både veckodag och slutdatum är ifyllda: klistra ihop texten till kvittot med +
            recurringText = "<br><strong>Återkommande:</strong> Varje " + selectedDays.join(", ") + " t.o.m. " + endDate + ".";

            // Klistra även ihop ett eget stycke (<p>) för återkommande resa till kortet under "Mina bokade resor"
            recurringCardHtml = "<p><strong>Återkommande:</strong> Varje " + selectedDays.join(", ") + " t.o.m. " + endDate + "</p>";
        } // <-- Stänger if (isRecurring)-blocket

        // Hämta alla ikryssade rutor för hjälpmedel/sällskap (Rollator, Rullstol, Medresenär) och spara deras värden i en lista
        const aids = Array.from(   //kommer från HTML aid-rollator/aids. 
            document.querySelectorAll('input[name="aids"]:checked')
        ).map(function (cb) {
            return cb.value; // Plockar ut namnet (t.ex. "Rollator") från varje ikryssad ruta
        });

        // Standardtext för hjälpmedel om inget är ikryssat
        let aidsText = "Inga angivna";

        // Om minst ett val är ikryssat (fler än 0 i listan), slå ihop dem med kommatecken
        if (aids.length > 0) {
            aidsText = aids.join(", ");
        }

        // Standardpris för resan är 45 kr
        let totalPrice = 45;

        // Om medresenär är ikryssad (hasCompanion är true), ändra priset till 90 kr
        if (hasCompanion) {
            totalPrice = 90;
        }

        // Öka räknaren för antal bokade resor med 1 (t.ex. från 0 till 1)
        tripCount++;

        // Uppdatera texten på fliken "Mina bokade resor" så den visar nya antalet inom parentes
        tabManage.textContent = "Mina bokade resor (" + tripCount + ")";

        // Dölj texten "Du har inga bokade resor just nu" eftersom vi nu har minst en resa
        if (noTripsMsg) noTripsMsg.hidden = true;

        // Dölj eventuella gamla meddelanden under fliken "Mina bokade resor"
        if (manageFeedback) manageFeedback.hidden = true;

        // Spara resans uppgifter i nya variabler med "let" så att de kan uppdateras om användaren ändrar resan senare
        let currentFrom = from; // Aktuell upphämtningsadress
        let currentTo = to; // Aktuell destinationsadress
        let currentDate = date; // Aktuellt datum
        let currentTime = time; // Aktuell hämtningstid

        // Skapa en ny <div> i minnet som ska bli själva kortet för den bokade resan
        const tripCard = document.createElement("div");

        // Ge kortet CSS-klassen "trip-card" så det får rätt ram, bakgrund och luft
        tripCard.className = "trip-card";

        // Fyll kortet med HTML-innehåll (resans uppgifter, knappar och den dolda panelen för att ändra resan)
        tripCard.innerHTML =
            '<p class="trip-datetime"><strong>Datum:</strong> ' + currentDate + ', kl. ' + currentTime + '</p>' +
            '<p class="trip-from"><strong>Från:</strong> ' + currentFrom + '</p>' +
            '<p class="trip-to"><strong>Till:</strong> ' + currentTo + '</p>' +
            '<p><strong>Tillval:</strong> ' + aidsText + '</p>' +
            recurringCardHtml + // Lägger in raden om återkommande resa (om vald, annars tom sträng)
            '<div class="cta-group">' +
            // Knapp för att öppna/stänga ändringspanelen (med tydlig aria-label för Leos skärmläsare)
            '<button type="button" class="btn btn-secondary edit-time-btn" aria-expanded="false" aria-label="Ändra resa till ' + currentTo + ' den ' + currentDate + '">Ändra resa</button>' +
            // Knapp för att avboka resan (med tydlig aria-label för Leos skärmläsare)
            '<button type="button" class="btn btn-danger cancel-btn" aria-label="Avboka resa till ' + currentTo + ' den ' + currentDate + '">Avboka resa</button>' +
            '</div>' +
            // Dold panel som fälls ut när man klickar på "Ändra resa"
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
            // Knapp för att spara de nya uppgifterna
            '<button type="button" class="btn btn-primary save-time-btn">Spara ändringar</button>' +
            '</div>' +
            '</div>';

        // Hämta knappar, fält och texter INUTI just detta reskort DIVVEN! (därför används tripCard.querySelector i stället för document)
        const editBtn = tripCard.querySelector(".edit-time-btn"); // Knappen "Ändra resa"
        const cancelBtn = tripCard.querySelector(".cancel-btn"); // Knappen "Avboka resa"
        const editPanel = tripCard.querySelector(".edit-panel"); // Den dolda panelen med ändringsfälten
        const saveBtn = tripCard.querySelector(".save-time-btn"); // Knappen "Spara ändringar"

        // Hämta inmatningsfälten inuti ändringspanelen
        const newFromInput = tripCard.querySelector(".new-from-input"); // Fältet för ny upphämtningsadress
        const newToInput = tripCard.querySelector(".new-to-input"); // Fältet för ny destinationsadress
        const newDateInput = tripCard.querySelector(".new-date-input"); // Fältet för nytt datum
        const newTimeInput = tripCard.querySelector(".new-time-input"); // Fältet för ny hämtningstid

        // Hämta textstyckena (<p>) på kortet som ska uppdateras när man sparar en ändring
        const dateTimeText = tripCard.querySelector(".trip-datetime"); // Stycket som visar datum och tid
        const fromText = tripCard.querySelector(".trip-from"); // Stycket som visar "Från"-adressen
        const toText = tripCard.querySelector(".trip-to"); // Stycket som visar "Till"-adressen

        // Lyssna på klick på knappen "Ändra resa"
        editBtn.addEventListener("click", function () {

            // Kolla om ändringspanelen redan är öppen (true) eller stängd (false)
            const isExpanded = editBtn.getAttribute("aria-expanded") === "true"; //läses upp här alt stängs med knapp. 

            // Växla aria-expanded till motsatsen (!isExpanded) så skärmläsaren vet om panelen öppnas eller stängs
            editBtn.setAttribute("aria-expanded", String(!isExpanded));

            // Om panelen var öppen (true) blir hidden = true (stängs); om den var stängd (false) blir hidden = false (öppnas)
            editPanel.hidden = isExpanded;

            // Om panelen precis öppnades (!isExpanded), flytta markören direkt till första fältet ("Ny upphämtningsadress")
            if (!isExpanded) newFromInput.focus();
        });

        // Lyssna på klick på knappen "Spara ändringar" inuti ändringspanelen
        saveBtn.addEventListener("click", function () {

            // Hämta de nya värdena som användaren har skrivit in i ändringsfälten
            const updatedFrom = newFromInput.value.trim(); // Ny upphämtningsadress (städad från onödiga mellanslag)
            const updatedTo = newToInput.value.trim(); // Ny destinationsadress (städad från onödiga mellanslag)
            const updatedDate = newDateInput.value; // Nytt datum
            const updatedTime = newTimeInput.value; // Ny hämtningstid

            // Kontrollera om NÅGOT (|| = ELLER) av de fyra fälten råkade lämnas tomt
            if (!updatedFrom || !updatedTo || !updatedDate || !updatedTime) {
                manageFeedback.hidden = false; // Gör meddelanderutan under "Mina bokade resor" synlig
                manageFeedback.classList.add("error"); // Lägg till CSS-klassen "error" så rutan blir röd
                manageFeedback.textContent =
                    "Fyll i både upphämtningsadress, destinationsadress, datum och tid."; // Skriv ut felmeddelandet
                return; // Avbryt funktionen så att inga tomma uppgifter sparas
            }

            // Spara de nya uppgifterna i resans variabler (så att de gäller om man ändrar eller avbokar igen senare)
            currentFrom = updatedFrom; // Uppdatera aktuell upphämtningsadress
            currentTo = updatedTo; // Uppdatera aktuell destinationsadress
            currentDate = updatedDate; // Uppdatera aktuellt datum
            currentTime = updatedTime; // Uppdatera aktuell tid

            // Skriv över texten på reskortet med de nya uppgifterna
            dateTimeText.innerHTML = "<strong>Datum:</strong> " + currentDate + ", kl. " + currentTime;
            fromText.innerHTML = "<strong>Från:</strong> " + currentFrom;
            toText.innerHTML = "<strong>Till:</strong> " + currentTo;

            // Uppdatera ARIA-etiketterna på knapparna så att Leos skärmläsare läser upp det nya resmålet och datumet
            editBtn.setAttribute("aria-label", "Ändra resa till " + currentTo + " den " + currentDate);
            cancelBtn.setAttribute("aria-label", "Avboka resa till " + currentTo + " den " + currentDate);

            editPanel.hidden = true; // Dölj ändringspanelen igen nu när ändringen är sparad
            editBtn.setAttribute("aria-expanded", "false"); // Tala om för skärmläsaren att panelen nu är stängd
            manageFeedback.hidden = false; // Visa bekräftelserutan under "Mina bokade resor"
            manageFeedback.classList.remove("error"); // Ta bort eventuell röd felmarkering så rutan blir grön igen
            manageFeedback.textContent = "Din resa är nu ändrad: från " + currentFrom + " till " + currentTo + " den " + currentDate + " kl. " + currentTime + "."; // Skriv ut bekräftelsen (läses upp av skärmläsare)
            editBtn.focus(); // Flytta tillbaka markören tryggt till "Ändra resa"-knappen
        }); // <-- Stänger saveBtn.addEventListener

        // Lyssna på klick på knappen "Avboka resa"
        cancelBtn.addEventListener("click", function () {

            tripCard.remove(); // Tar bort hela reskortet (<div>) från sidan
            tripCount--; // Minskar räknaren för antal bokade resor med 1 (t.ex. från 1 till 0)

            // Uppdatera siffran på fliken "Mina bokade resor"
            tabManage.textContent = "Mina bokade resor (" + tripCount + ")";

            // Om inga resor finns kvar (tripCount === 0), visa texten "Du har inga bokade resor just nu" igen
            if (tripCount === 0 && noTripsMsg) noTripsMsg.hidden = false;

            manageFeedback.hidden = false; // Gör bekräftelserutan synlig under "Mina bokade resor"
            manageFeedback.classList.remove("error"); // Ta bort eventuell röd felklass så rutan blir grön
            manageFeedback.textContent = "Din resa till " + currentTo + " den " + currentDate + " har avbokats."; // Skriv ut bekräftelsen (läses upp av Leos skärmläsare)
            tabManage.focus(); // Flytta markören tryggt till flikknappen "Mina bokade resor" eftersom kortet med avbokningsknappen är borta
        }); // <-- Stänger cancelBtn.addEventListener, Utan tabManage.focus() skulle fokus hamna i tomma intet längst upp på sidan, vilket gör det svårt för skärmläsaranvändare att veta var de befinner sig.

            // Lägg in det färdiga reskortet i behållaren under fliken "Mina bokade resor"
    tripsList.appendChild(tripCard);

    // Dölj bokningsformuläret så att användaren inte råkar klicka på "Bekräfta bokning" två gånger av misstag
    bookingForm.hidden = true;   //ska form vara gömt- true isåfall. 

    // Gör bekräftelserutan (kvittot) synlig
    bookingFeedback.hidden = false;

    // Ta bort eventuell röd felklass så att rutan blir grön
    bookingFeedback.classList.remove("error");

    // DOM manipulation! Fyll bekräftelserutan med kvittotexten och knappen "Boka en till resa"
    bookingFeedback.innerHTML =
      "<strong>Din resa är bokad!</strong><br>" +
      "Från " + from + " till " + to + " den " + date + " kl. " + time + "." + recurringText + "<br>" +
      "Beräknad egenavgift per resa: " + totalPrice + " kr. Du hittar resan under \"Mina bokade resor\".<br><br>" +
      '<button type="button" id="book-another-btn" class="btn btn-secondary">Boka en till resa</button>';

