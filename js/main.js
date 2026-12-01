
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


// CONSULTA DEL CATÁLOGO DE ENFERMEDADES

/*
const urlApi = "https://search.owid.io/indicators?q=disease%20prevalence%20number%20of%20people&limit=30";

async function catalogoEnfermedadesAPI() {
    try {
        const respuesta = await fetch(urlApi);

        if (respuesta.ok === false) {
            const miError = new Error("Error en la consulta");
            throw miError;
        }

        const datos = await respuesta.json();

        console.log(datos);
        console.log(datos.results.length);

        datos.results.forEach((registro) => {
            const enfermedad = {
                codigo: registro.indicator_id,
                nombre: registro.title,
                descripcion: registro.snippet,
                unidad: registro.metadata?.unit
            };

            console.table(enfermedad);
        });

    } catch (errorObteniendoDatosApi) {
        console.error(errorObteniendoDatosApi);
    }
}

catalogoEnfermedadesAPI();
*/



async function datosEnfermedadesAPI(codigo) {

    const urlDatos = `https://api.ourworldindata.org/v1/indicators/${codigo}.data.json`;

    const urlMetadatos = `https://api.ourworldindata.org/v1/indicators/${codigo}.metadata.json`;

    try {



        const respuesta = await fetch(urlDatos);

        if (respuesta.ok === false) {
            const miError = new Error(`Error HTTP: ${respuesta.status}`);
            throw miError;
        }

        const datos = await respuesta.json();




        const respuestaMetadatos = await fetch(urlMetadatos);

        if (respuestaMetadatos.ok === false) {
            const miError = new Error("Error obteniendo metadatos");
            throw miError;
        }

        const metadatos = await respuestaMetadatos.json();




        const territorios = metadatos.dimensions.entities.values;



        const registros = [];

        datos.entities.forEach((territorio, indice) => {

            const paisEncontrado = territorios.find((pais) => {
                return pais.id === territorio;
            });

            const registro = {
                territorio: paisEncontrado?.name,
                codigoPais: paisEncontrado?.code,
                valor: datos.values[indice],
                anio: datos.years[indice]
            };

            registros.push(registro);
        });


        // Comprobar los resultados

        console.table(registros.slice(0, 10));

    } catch (errorObteniendoDatosApi) {
        console.error(errorObteniendoDatosApi);
    }
}



datosEnfermedadesAPI(1118466);