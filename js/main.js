const botonTema = document.getElementById("boton-tema");
const documento = document.documentElement;
const textoBoton = botonTema.querySelector("span:last-child");

botonTema.addEventListener("click", () => {
    if (documento.getAttribute("data-tema") === "oscuro") {
        documento.setAttribute("data-tema", "claro");
        textoBoton.textContent = "Modo Oscuro";
        botonTema.setAttribute("aria-pressed", "false");
    } else {
        documento.setAttribute("data-tema", "oscuro");
        textoBoton.textContent = "Modo Claro";
        botonTema.setAttribute("aria-pressed", "true");
    }
});