"use strict";

// så sidan inte laddar upp förrän HTML klart
document.addEventListener("DOMContentLoaded", function() {

  // Det lättlästa läget först 

  // leta upp knappen för lättläst läge i HTML koden. 
  const easyReadBtn = document.getElementById("easy-read-btn");

  // kollar om knappen finns på html
  if (easyReadBtn) {

    // lyssnar om användaren trycker på knappen
    easyReadBtn.addEventListener("click", function() {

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
  }
});

//ska kunna växla mellan vyerna boka en resa och mina bokade resor


