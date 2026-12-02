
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


const urlApi = "https://search.owid.io/indicators?q=UNAIDS%20number%20of%20people%20living%20with%20HIV%20all%20ages&limit=10";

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
                ruta: registro.catalog_path
            };

            console.table(enfermedad);
        });

    } catch (errorObteniendoDatosApi) {
        console.error(errorObteniendoDatosApi);
    }
}
console.log("Iniciando consulta de datos del VIH");

// catalogoEnfermedadesAPI();



async function datosEnfermedadesAPI(codigo) {

    const urlDatos = `https://api.ourworldindata.org/v1/indicators/${codigo}.data.json`;

    const urlMetadatos = `https://api.ourworldindata.org/v1/indicators/${codigo}.metadata.json`;

    try {
        const respuestaMetadatos = await fetch(urlMetadatos);

        if (respuestaMetadatos.ok === false) {
            const miError = new Error("Error obteniendo metadatos");
            throw miError;
        }

        const metadatos = await respuestaMetadatos.json();

        if (metadatos.nonRedistributable === true) {
            const miError = new Error("Datos no redistribuibles");
            throw miError;
        }

        const respuesta = await fetch(urlDatos);

        if (respuesta.ok === false) {
            const miError = new Error(`Error HTTP: ${respuesta.status}`);
            throw miError;
        }

        const datos = await respuesta.json();

        const territorios = metadatos.dimensions.entities.values;



        const registros = [];

        datos.entities.forEach((territorio, indice) => {

            const paisEncontrado = territorios.find((pais) => {
                return pais.id === territorio;
            });

            const registro = {
                codigoIndicador: codigo,
                enfermedad: metadatos.name,
                territorio: paisEncontrado?.name,
                codigoPais: paisEncontrado?.code,
                valor: datos.values[indice],
                anio: datos.years[indice],
                unidad: metadatos.unit
            };

            registros.push(registro);
        });


        // Comprobar los resultados

        console.table(registros.slice(0, 10));
        console.log("Total de registros:", registros.length);
        console.log("Territorios:", territorios);
        console.log("Años disponibles:", metadatos.timespan);
        console.log("Nombre del indicador:", metadatos.name);
        console.log("Unidad:", metadatos.unit);
        console.log("No redistribuible:", metadatos.nonRedistributable);
        console.log("Código del indicador:", codigo);

        return registros;

    } catch (errorObteniendoDatosApi) {
        console.error(errorObteniendoDatosApi);
        return [];
    }
}

function rellenarSelector(idSelector, valores) {

    const selector = document.getElementById(idSelector);

    valores.forEach((valor) => {

        const opcion = document.createElement("option");

        opcion.value = valor;
        opcion.textContent = valor;

        selector.appendChild(opcion);
    });
}
function mostrarResultados(resultados) {

    const cuerpoTabla = document.getElementById("cuerpo-resultados");

    cuerpoTabla.innerHTML = "";

    if (resultados.length === 0) {

        estadoConsulta.textContent = "No hay datos disponibles para esta selección.";

        return;
    }
    resultados.forEach((registro) => {

        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td></td>
            <td></td>
            <td></td>
            <td></td>
        `;

        fila.cells[0].textContent = registro.enfermedad;
        fila.cells[1].textContent = registro.valor.toLocaleString("es-ES");
        fila.cells[2].textContent = registro.anio;
        fila.cells[3].textContent = registro.territorio;

        cuerpoTabla.appendChild(fila);
    });
}

async function iniciarAplicacion() {

    const enfermedades = await datosEnfermedadesAPI(1242325);

    const territoriosDisponibles = new Set();
    const aniosDisponibles = new Set();
    const enfermedadesDisponibles = new Set();

    enfermedades.forEach((registro) => {

        territoriosDisponibles.add(registro.territorio);
        aniosDisponibles.add(registro.anio);
        enfermedadesDisponibles.add(registro.enfermedad);
    });

    const aniosOrdenados = Array.from(aniosDisponibles);

    aniosOrdenados.sort((a, b) => b - a);

    rellenarSelector("selector-pais", territoriosDisponibles);
    rellenarSelector("selector-anio", aniosOrdenados);
    rellenarSelector("selector-enfermedad", enfermedadesDisponibles);

    const formulario = document.getElementById("formulario-filtros");

    formulario.addEventListener("submit", (evento) => {

        evento.preventDefault();

        const enfermedadSeleccionada = document.getElementById("selector-enfermedad").value;

        const territorioSeleccionado = document.getElementById("selector-pais").value;

        const anioSeleccionado = document.getElementById("selector-anio").value;

        console.log(enfermedadSeleccionada);
        console.log(territorioSeleccionado);
        console.log(anioSeleccionado);
        const resultados = enfermedades.filter((registro) => {

            return registro.enfermedad === enfermedadSeleccionada
                && registro.territorio === territorioSeleccionado
                && registro.anio === Number(anioSeleccionado);
        });


        console.table(resultados);

        resultados.sort((a, b) => b.valor - a.valor);

        mostrarResultados(resultados);
        const estadoConsulta = document.getElementById("estado-consulta");

        estadoConsulta.textContent = `Resultados encontrados: ${resultados.length}`;
    });
}



iniciarAplicacion();

