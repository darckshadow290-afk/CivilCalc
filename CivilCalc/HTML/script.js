const elementosPorTipo = {
    vivienda: ["Columnas", "Vigas", "Losa Aligerada", "Zapatas", "Muro de Soga", "Muro de Cabeza"],


    edificio: ["Columnas", "Vigas", "Losa Maciza", "Muros de Corte", "Muro de Soga", "Muro de Cabeza"],

    industrial: ["Columnas Metálicas", "Armadura de Techumbre", "Zapatas"],
    puente: ["Pilotes", "Columnas", "Vigas", "Losa"],
    cisterna: ["Losa de Fondo", "Muros", "Losa de Tapa"],


    muro: ["Muro de Contención", "Zapata Corrida"],
    pavimento: ["Losa de Pavimento"],
    especial: ["Columnas", "Vigas", "Losas", "Pilotes", "Muros", "Armadura de Techumbre"]

};



const configuraciones = {
    "Columnas": { acero: 180, material: "concreto" },
    "Vigas": { acero: 140, material: "concreto" },
    "Viga": { acero: 140, material: "concreto" },
    

    "Losa": { acero: 90, material: "concreto" },
    "Losas": { acero: 90, material: "concreto" },
    "Losa Aligerada": { acero: 75, material: "concreto" },

    "Losa Maciza": { acero: 90, material: "concreto" },
    "Losa de Fondo": { acero: 110, material: "concreto" },

    "Losa de Tapa": { acero: 100, material: "concreto" },

    "Losa de Pavimento": { acero: 35, material: "concreto" },



    "Zapatas": { acero: 80, material: "concreto" },
    "Zapata Corrida": { acero: 60, material: "concreto" },
    "Pilotes": { acero: 160, material: "concreto" },

    "Muros": { acero: 120, material: "concreto" },
    "Muros de Corte": { acero: 120, material: "concreto" },
    "Muro de Soga": { material: "albañileria", L: 0.24, H: 0.09, espesor: 0.13 },

    "Muro de Cabeza": { material: "albañileria", L: 0.13, H: 0.09, espesor: 0.24 },

    "Muro de Contención": { acero: 130, material: "concreto" },
    "Columnas Metálicas": { acero: 7850, material: "acero" },
    "Armadura de Techumbre": { acero: 60, material: "acero" }
};

const dosificaciones = {
    175: { cemento: 6.0, arena: 0.55, piedra: 0.75, agua: 180 },

    210: { cemento: 7.0, arena: 0.50, piedra: 0.70, agua: 175 },

    280: { cemento: 8.5, arena: 0.45, piedra: 0.68, agua: 170 }
};

function actualizarElementos() {
    const tipo = document.getElementById('tipoObra').value;

    const select = document.getElementById('elemento');

    const campos = document.getElementById('campos');

    const resultado = document.getElementById('resultado');

    
    select.innerHTML = '';
    campos.classList.add('hidden');

    resultado.style.display = 'none';

    
    if (!tipo) {
        select.disabled = true;

        select.innerHTML = '<option>Primero seleccione el tipo de obra</option>';

        return;
    }
    
    select.disabled = false;
    select.innerHTML = '<option value="">Seleccione el elemento estructural</option>';
    elementosPorTipo[tipo].forEach(el => {

        const option = document.createElement('option');

        option.value = el;
        option.textContent = el;

        select.appendChild(option);

    });
}

function mostrarCampos() {

    const elemento = document.getElementById('elemento').value;

    const campos = document.getElementById('campos');

    if (!elemento) {

        campos.classList.add('hidden');
        return;

    }
    campos.classList.remove('hidden');
}

function calcular() {
    const elemento = document.getElementById('elemento').value;
    
    if (!elemento) {

        alert('Seleccione un elemento estructural.');

        return;
    }
    const largo = parseFloat(document.getElementById('largo').value);
    const ancho = parseFloat(document.getElementById('ancho').value);


    const alto = parseFloat(document.getElementById('alto').value);
    const cantidad = parseFloat(document.getElementById('cantidad').value);

    const fc = document.getElementById('fc').value;
    
    if (isNaN(largo) || isNaN(ancho) || isNaN(alto) || isNaN(cantidad)) {
        alert('Complete todos los campos.');
        return;
    }
    
    const volumen = largo * ancho * alto * cantidad;

    const config = configuraciones[elemento];
    let html = `

        <h3>Resultados del Cálculo</h3>
        <p><strong>Elemento:</strong> ${elemento}</p>
        <p><strong>Volumen:</strong> ${volumen.toFixed(3)} m³</p>
    `;

    if (config.material === 'concreto') {

        const d = dosificaciones[fc];
        const factor = 1.03;
        const cemento = volumen * d.cemento * factor;

        const arena = volumen * d.arena * factor;
        const piedra = volumen * d.piedra * factor;
        const agua = volumen * d.agua * factor;
        const acero = volumen * config.acero;
        html += `
            <h4>Materiales</h4>

            <p><strong>Cemento:</strong> ${cemento.toFixed(2)} bolsas</p>

            <p><strong>Arena:</strong> ${arena.toFixed(3)} m³</p>


            <p><strong>Piedra chancada:</strong> ${piedra.toFixed(3)} m³</p>
            <p><strong>Agua:</strong> ${agua.toFixed(1)} L</p>

            

            <p><strong>Acero de refuerzo:</strong> ${acero.toFixed(2)} kg</p>

        `;
    }
    else if (config.material === 'acero') {
        const acero = volumen * config.acero;
        html += `
            <h4>Materiales</h4>
            <p><strong>Acero estructural:</strong> ${acero.toFixed(2)} kg</p>
        `;
    }

    else if (config.material === 'albañileria') {

        const areaMuro = volumen / config.espesor; 

        const junta = 0.015; 
        

        const ladrillosPorM2 = 1 / ((config.L + junta) * (config.H + junta));

        const volLadrilloIndividual = 0.24 * 0.13 * 0.09;
        
        const cantidadLadrillosNeto = areaMuro * ladrillosPorM2;

        const volMorteroNeto = volumen - (cantidadLadrillosNeto * volLadrilloIndividual);
        


        const totalLadrillos = Math.ceil(cantidadLadrillosNeto * 1.05);

        const totalMortero = (volMorteroNeto * 1.05).toFixed(3);

        html += `
            <h4>Materiales de Albañilería</h4>
            <p><strong>Área neta del muro:</strong> ${areaMuro.toFixed(2)} m²</p>
            <p><strong>Ladrillos King Kong (9x13x24):</strong> ${totalLadrillos} unidades <small>(Inc. 5% desp.)</small></p>
            <p><strong>Volumen de Mortero:</strong> ${totalMortero} m³ <small>(Inc. 5% desp.)</small></p>
        `;
    }

    html += `
        <h4>Observaciones Técnicas</h4>
        <p>
            Los resultados son referenciales y compatibles con criterios del
            Reglamento Nacional de Edificaciones (RNE) del Perú.
            Verifique siempre con planos estructurales y memoria de cálculo.
        </p>
    `;

    const resultado = document.getElementById('resultado');
    resultado.innerHTML = html;
    resultado.style.display = 'block';
    resultado.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

function limpiarCampos() {

    document.getElementById('largo').value = '';


    document.getElementById('ancho').value = '';
    
    document.getElementById('alto').value = '';
    document.getElementById('cantidad').value = 1;

    document.getElementById('resultado').style.display = 'none';
}

// Inicialización de eventos cuando el archivo carga
document.addEventListener("DOMContentLoaded", () => {
    document.getElementById('elemento').addEventListener('change', limpiarCampos);
});
