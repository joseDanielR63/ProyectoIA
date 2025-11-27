class JuegoEducacionVial {
    constructor() {
        this.preguntas = [];
        this.preguntasCargadas = false;
        this.nivelActual = 1;
        this.puntaje = 0;
        this.vidas = 3;
        this.preguntaActual = null;
        this.preguntasRespondidas = 0;
        this.totalPreguntasPorJuego = 10; // Solo 10 preguntas por juego
        this.tiempoInicio = null;
        this.preguntasUtilizadas = []; // Para evitar repeticiones
        this.estadisticas = {
            correctas: 0,
            incorrectas: 0,
            tiempoTotal: 0,
            nivelMaximo: 1
        };

        this.inicializarElementos();
        this.cargarPreguntas();
        this.inicializarEventos();
        
        // Verificación de elementos
        console.log('Elementos inicializados:', {
            pantallaInicio: this.pantallaInicio,
            pantallaJuego: this.pantallaJuego,
            pantallaResultados: this.pantallaResultados,
            btnComenzar: this.btnComenzar,
            btnContinuar: this.btnContinuar,
            btnReiniciar: this.btnReiniciar,
            btnMenu: this.btnMenu
        });
    }

    inicializarElementos() {
        // Pantallas
        this.pantallaInicio = document.getElementById('inicio');
        this.pantallaJuego = document.getElementById('juego');
        this.pantallaResultados = document.getElementById('resultados');

        // Botones
        this.btnComenzar = document.getElementById('btnComenzar');
        this.btnContinuar = document.getElementById('btnContinuar');
        this.btnReiniciar = document.getElementById('btnReiniciar');
        this.btnMenu = document.getElementById('btnMenu');
        this.btnMenu2 = document.getElementById('btnMenu2'); // Segundo botón de menú

        // Elementos del juego
        this.nivelElement = document.getElementById('nivelActual');
        this.puntajeElement = document.getElementById('puntajeActual');
        this.vidasElement = document.getElementById('vidas');
        this.barraProgreso = document.getElementById('barraProgreso');
        this.textoPregunta = document.getElementById('textoPregunta');
        this.imagenEscenario = document.getElementById('imagenEscenario');
        this.opcionesContainer = document.getElementById('opciones');
        this.retroalimentacionElement = document.getElementById('retroalimentacion');

        // Audio - con manejo de errores
        this.sonidoCorrecto = document.getElementById('sonidoCorrecto');
        this.sonidoError = document.getElementById('sonidoError');
        this.sonidoVictoria = document.getElementById('sonidoVictoria');
        
        // Inicializar elementos de audio de forma segura
        this.inicializarAudio();
    }

    inicializarAudio() {
        // Configurar audio para manejar errores silenciosamente
        [this.sonidoCorrecto, this.sonidoError, this.sonidoVictoria].forEach(audio => {
            if (audio) {
                audio.volume = 0.9;
                audio.onerror = () => {
                    console.log('Audio no disponible:', audio.id);
                };
            }
        });
    }

    async cargarPreguntas() {
        try {
            const response = await fetch('data/preguntas.json');
            this.preguntas = await response.json();
            this.preguntasCargadas = true;
            console.log('Preguntas cargadas:', this.preguntas.length);
        } catch (error) {
            console.error('Error cargando preguntas:', error);
            this.preguntas = this.obtenerPreguntasRespaldo();
            this.preguntasCargadas = true;
        }
    }

    obtenerPreguntasRespaldo() {
        return [
            {
                "id": 1,
                "nivel": 1,
                "dificultad": 1,
                "pregunta": "¿Qué significa una luz roja en el semáforo?",
                "imagen": "assets/images/semaforo-rojo.jpg",
                "opciones": [
                    {"texto": "Avanzar con precaución", "correcta": false},
                    {"texto": "Detenerse completamente", "correcta": true},
                    {"texto": "Girar a la derecha", "correcta": false},
                    {"texto": "Acelerar para pasar rápido", "correcta": false}
                ],
                "explicacion": "La luz roja indica detención obligatoria antes de la línea de pare."
            },
            {
                "id": 2,
                "nivel": 1,
                "dificultad": 1,
                "pregunta": "¿Cuál es la velocidad máxima en zona escolar?",
                "imagen": "assets/images/zona-escolar.jpg",
                "opciones": [
                    {"texto": "60 km/h", "correcta": false},
                    {"texto": "40 km/h", "correcta": false},
                    {"texto": "20 km/h", "correcta": true},
                    {"texto": "80 km/h", "correcta": false}
                ],
                "explicacion": "En zona escolar la velocidad máxima es 20 km/h para proteger a los niños."
            },
            {
                "id": 3,
                "nivel": 2,
                "dificultad": 2,
                "pregunta": "¿Qué hacer al escuchar una sirena de emergencia?",
                "imagen": "assets/images/vehiculo-emergencia.jpg",
                "opciones": [
                    {"texto": "Acelerar", "correcta": false},
                    {"texto": "Detenerse en el carril", "correcta": false},
                    {"texto": "Ceder el paso y facilitar el paso", "correcta": true},
                    {"texto": "Tocar el claxon", "correcta": false}
                ],
                "explicacion": "Debe ceder el paso a vehículos de emergencia con sirena."
            }
        ];
    }

    inicializarEventos() {
        // Verificar que los elementos existen antes de agregar event listeners
        if (this.btnComenzar) {
            this.btnComenzar.addEventListener('click', () => this.comenzarJuego());
        } else {
            console.error('No se encontró el botón btnComenzar');
        }

        if (this.btnContinuar) {
            this.btnContinuar.addEventListener('click', () => this.continuarJuego());
        }

        if (this.btnReiniciar) {
            this.btnReiniciar.addEventListener('click', () => this.reiniciarJuego());
        }

        if (this.btnMenu) {
            this.btnMenu.addEventListener('click', () => this.mostrarPantallaInicio());
        }

        if (this.btnMenu2) {
            this.btnMenu2.addEventListener('click', () => this.mostrarPantallaInicio());
        }

        this.verificarProgresoGuardado();
    }

    verificarProgresoGuardado() {
        const progreso = localStorage.getItem('progresoConductorResponsable');
        if (this.btnContinuar) {
            this.btnContinuar.style.display = progreso ? 'inline-block' : 'none';
        }
    }

    comenzarJuego() {
        console.log('Comenzando juego...');
        this.reiniciarEstadisticas();
        this.guardarProgreso();
        this.mostrarPantallaJuego();
        this.siguientePregunta();
    }

    continuarJuego() {
        const progreso = JSON.parse(localStorage.getItem('progresoConductorResponsable'));
        if (progreso) {
            this.nivelActual = progreso.nivelActual;
            this.puntaje = progreso.puntaje;
            this.vidas = progreso.vidas;
            this.preguntasRespondidas = progreso.preguntasRespondidas;
            this.preguntasUtilizadas = progreso.preguntasUtilizadas || [];
            this.estadisticas = progreso.estadisticas;
            this.mostrarPantallaJuego();
            this.siguientePregunta();
        }
    }

    reiniciarEstadisticas() {
        this.nivelActual = 1;
        this.puntaje = 0;
        this.vidas = 3;
        this.preguntasRespondidas = 0;
        this.preguntasUtilizadas = [];
        this.estadisticas = {
            correctas: 0,
            incorrectas: 0,
            tiempoTotal: 0,
            nivelMaximo: 1
        };
        this.tiempoInicio = Date.now();
    }

    mostrarPantallaJuego() {
        console.log('Mostrando pantalla de juego');
        this.ocultarTodasPantallas();
        if (this.pantallaJuego) {
            this.pantallaJuego.classList.add('activa');
            this.actualizarUI();
        } else {
            console.error('No se encontró la pantalla de juego');
        }
    }

    mostrarPantallaInicio() {
        this.ocultarTodasPantallas();
        if (this.pantallaInicio) {
            this.pantallaInicio.classList.add('activa');
            this.verificarProgresoGuardado();
        }
    }

    mostrarPantallaResultados() {
        this.ocultarTodasPantallas();
        if (this.pantallaResultados) {
            this.pantallaResultados.classList.add('activa');
            this.mostrarEstadisticasFinales();
        }
    }

    ocultarTodasPantallas() {
        document.querySelectorAll('.pantalla').forEach(pantalla => {
            pantalla.classList.remove('activa');
        });
    }

    actualizarUI() {
        // Actualizar elementos solo si existen
        if (this.nivelElement) this.nivelElement.textContent = this.nivelActual;
        if (this.puntajeElement) this.puntajeElement.textContent = this.puntaje;
        if (this.vidasElement) this.vidasElement.textContent = this.vidas;
        
        const progreso = (this.preguntasRespondidas / this.totalPreguntasPorJuego) * 100;
        if (this.barraProgreso) {
            this.barraProgreso.style.width = `${progreso}%`;
        }
        
        // Actualizar contador de preguntas
        const contadorPreguntas = document.getElementById('contadorPreguntas');
        if (contadorPreguntas) {
            contadorPreguntas.textContent = `${this.preguntasRespondidas}/${this.totalPreguntasPorJuego}`;
        }
    }

    async siguientePregunta() {
        // Verificar si se alcanzaron 100 puntos o 10 preguntas
        if (this.puntaje >= 100 || this.preguntasRespondidas >= this.totalPreguntasPorJuego) {
            this.finalizarJuego();
            return;
        }

        if (!this.preguntasCargadas) {
            setTimeout(() => this.siguientePregunta(), 100);
            return;
        }

        // Seleccionar pregunta usando IA, evitando repeticiones
        const preguntasDisponibles = this.preguntas.filter(p => 
            !this.preguntasUtilizadas.includes(p.id)
        );

        if (preguntasDisponibles.length === 0) {
            // Si no hay más preguntas disponibles, reiniciar el pool
            this.preguntasUtilizadas = [];
        }

        const preguntasNivel = this.preguntas.filter(p => 
            p.nivel === this.nivelActual && !this.preguntasUtilizadas.includes(p.id)
        );

        // Si no hay preguntas del nivel actual, usar cualquier pregunta disponible
        const poolPreguntas = preguntasNivel.length > 0 ? preguntasNivel : 
                            preguntasDisponibles.length > 0 ? preguntasDisponibles : this.preguntas;

        this.preguntaActual = IASistema.seleccionarPregunta(poolPreguntas, this.estadisticas);
        
        if (this.preguntaActual) {
            this.preguntasUtilizadas.push(this.preguntaActual.id);
            this.mostrarPregunta(this.preguntaActual);
        } else {
            console.log('No se pudo seleccionar una pregunta');
            this.finalizarJuego();
        }
    }

    mostrarPregunta(pregunta) {
        if (!this.textoPregunta || !this.imagenEscenario || !this.opcionesContainer) {
            console.error('Elementos de pregunta no encontrados');
            return;
        }

        this.textoPregunta.textContent = pregunta.pregunta;
        
        // Manejar imagen de forma segura
        if (pregunta.imagen) {
            this.imagenEscenario.src = pregunta.imagen;
            this.imagenEscenario.alt = `Escenario: ${pregunta.pregunta}`;
            this.imagenEscenario.onerror = () => {
                this.imagenEscenario.style.display = 'none';
            };
        }

        // Efecto de carga para la imagen
        this.imagenEscenario.style.opacity = '0';
        setTimeout(() => {
            this.imagenEscenario.style.transition = 'opacity 0.5s ease';
            this.imagenEscenario.style.opacity = '1';
        }, 100);

        this.opcionesContainer.innerHTML = '';
        pregunta.opciones.forEach((opcion, index) => {
            const botonOpcion = document.createElement('button');
            botonOpcion.className = 'opcion';
            botonOpcion.textContent = `${String.fromCharCode(65 + index)}) ${opcion.texto}`;
            botonOpcion.addEventListener('click', () => this.verificarRespuesta(opcion.correcta, pregunta.explicacion));
            
            // Efecto de aparición escalonada
            botonOpcion.style.opacity = '0';
            botonOpcion.style.transform = 'translateX(-20px)';
            this.opcionesContainer.appendChild(botonOpcion);
            
            setTimeout(() => {
                botonOpcion.style.transition = 'all 0.4s ease';
                botonOpcion.style.opacity = '1';
                botonOpcion.style.transform = 'translateX(0)';
            }, index * 100);
        });

        if (this.retroalimentacionElement) {
            this.retroalimentacionElement.textContent = '';
            this.retroalimentacionElement.className = 'retroalimentacion';
        }
    }

    verificarRespuesta(esCorrecta, explicacion) {
        document.querySelectorAll('.opcion').forEach(opcion => {
            opcion.style.pointerEvents = 'none';
        });

        if (esCorrecta) {
            this.manejarRespuestaCorrecta(explicacion);
        } else {
            this.manejarRespuestaIncorrecta(explicacion);
        }

        this.preguntasRespondidas++;
        this.actualizarUI();
        this.guardarProgreso();

        setTimeout(() => {
            if (this.vidas > 0 && this.puntaje < 100 && this.preguntasRespondidas < this.totalPreguntasPorJuego) {
                this.siguientePregunta();
            } else {
                this.finalizarJuego();
            }
        }, 3000);
    }

    manejarRespuestaCorrecta(explicacion) {
        if (this.sonidoCorrecto) {
            this.sonidoCorrecto.play().catch(e => console.log('Error reproduciendo sonido correcto'));
        }
        
        this.puntaje += 10; // 10 puntos por respuesta correcta
        this.estadisticas.correctas++;

        document.querySelectorAll('.opcion').forEach(opcion => {
            opcion.classList.add('correcta');
        });

        if (this.retroalimentacionElement) {
            this.retroalimentacionElement.textContent = `✅ Correcto! ${explicacion}`;
            this.retroalimentacionElement.className = 'retroalimentacion correcta';
        }

        IASistema.registrarRespuesta(true, this.preguntaActual.dificultad);
        
        // Avanzar nivel cada 3 preguntas correctas
        if (this.estadisticas.correctas % 3 === 0 && this.nivelActual < 3) {
            this.nivelActual++;
            this.estadisticas.nivelMaximo = Math.max(this.estadisticas.nivelMaximo, this.nivelActual);
            
            // Efecto visual al subir de nivel
            this.mostrarEfectoNivel();
        }
    }

    manejarRespuestaIncorrecta(explicacion) {
        if (this.sonidoError) {
            this.sonidoError.play().catch(e => console.log('Error reproduciendo sonido error'));
        }
        
        this.vidas--;
        this.estadisticas.incorrectas++;

        document.querySelectorAll('.opcion').forEach((opcion, index) => {
            if (this.preguntaActual.opciones[index].correcta) {
                opcion.classList.add('correcta');
            } else {
                opcion.classList.add('incorrecta');
            }
        });

        if (this.retroalimentacionElement) {
            this.retroalimentacionElement.textContent = `❌ Incorrecto. ${explicacion}`;
            this.retroalimentacionElement.className = 'retroalimentacion incorrecta';
        }

        IASistema.registrarRespuesta(false, this.preguntaActual.dificultad);

        // Efecto visual al perder vida
        if (this.vidas >= 0) {
            this.mostrarEfectoVidaPerdida();
        }
    }

    mostrarEfectoNivel() {
        const efecto = document.createElement('div');
        efecto.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: linear-gradient(135deg, #27ae60, #219a52);
            color: white;
            padding: 20px 40px;
            border-radius: 15px;
            font-size: 1.5em;
            font-weight: bold;
            z-index: 1000;
            box-shadow: 0 10px 30px rgba(39, 174, 96, 0.5);
            animation: nivelUp 1.5s ease-out;
        `;
        
        efecto.textContent = `🎉 ¡Nivel ${this.nivelActual}!`;
        document.body.appendChild(efecto);

        setTimeout(() => {
            efecto.remove();
        }, 1500);
    }

    mostrarEfectoVidaPerdida() {
        const efecto = document.createElement('div');
        efecto.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: linear-gradient(135deg, #e74c3c, #c0392b);
            color: white;
            padding: 15px 30px;
            border-radius: 10px;
            font-size: 1.2em;
            font-weight: bold;
            z-index: 1000;
            box-shadow: 0 10px 25px rgba(231, 76, 60, 0.5);
            animation: vidaPerdida 1s ease-out;
        `;
        
        efecto.textContent = `💔 Vida perdida - ${this.vidas} restantes`;
        document.body.appendChild(efecto);

        setTimeout(() => {
            efecto.remove();
        }, 1000);
    }

    finalizarJuego() {
        this.estadisticas.tiempoTotal = Date.now() - this.tiempoInicio;
        localStorage.removeItem('progresoConductorResponsable');
        this.mostrarPantallaResultados();
        
        if (this.puntaje >= 80 && this.sonidoVictoria) {
            this.sonidoVictoria.play().catch(e => console.log('Error reproduciendo sonido victoria'));
        }
    }

    mostrarEstadisticasFinales() {
        const estadisticasElement = document.getElementById('estadisticas');
        if (!estadisticasElement) {
            console.error('No se encontró el elemento de estadísticas');
            return;
        }

        const estadisticasHTML = `
            <div class="estadistica">
                <span>Puntaje Final:</span>
                <span>${this.puntaje}/100</span>
            </div>
            <div class="estadistica">
                <span>Respuestas Correctas:</span>
                <span>${this.estadisticas.correctas}</span>
            </div>
            <div class="estadistica">
                <span>Respuestas Incorrectas:</span>
                <span>${this.estadisticas.incorrectas}</span>
            </div>
            <div class="estadistica">
                <span>Preguntas Contestadas:</span>
                <span>${this.preguntasRespondidas}</span>
            </div>
            <div class="estadistica">
                <span>Nivel Máximo Alcanzado:</span>
                <span>${this.estadisticas.nivelMaximo}</span>
            </div>
            <div class="estadistica">
                <span>Tiempo Total:</span>
                <span>${Math.round(this.estadisticas.tiempoTotal / 1000)} segundos</span>
            </div>
        `;

        estadisticasElement.innerHTML = estadisticasHTML;

        // Mostrar reconocimiento basado en el puntaje
        this.mostrarReconocimiento();
    }

    mostrarReconocimiento() {
        const reconocimientoElement = document.getElementById('reconocimiento');
        if (!reconocimientoElement) {
            console.error('No se encontró el elemento de reconocimiento');
            return;
        }

        let reconocimientoHTML = '';

        if (this.puntaje >= 90) {
            reconocimientoHTML = `
                <div class="diploma">
                    🏆 DIPLOMA DE CONDUCTOR EXPERTO 🏆<br>
                    <br>
                    ¡Excelente! Demostraste conocimientos excepcionales<br>
                    en educación vial con un puntaje de ${this.puntaje}/100.<br>
                    <br>
                    ¡Felicidades, eres un conductor responsable!
                </div>
            `;
        } else if (this.puntaje >= 70) {
            reconocimientoHTML = `
                <div class="diploma" style="background: linear-gradient(135deg, #c0c0c0, #e0e0e0);">
                    🥈 CERTIFICADO DE CONDUCTOR COMPETENTE 🥈<br>
                    <br>
                    Buen trabajo! Obtuviste ${this.puntaje}/100 puntos.<br>
                    Tienes buenos conocimientos viales.<br>
                    <br>
                    ¡Sigue practicando!
                </div>
            `;
        } else if (this.puntaje >= 50) {
            reconocimientoHTML = `
                <div class="diploma" style="background: linear-gradient(135deg, #cd7f32, #e69c5e);">
                    🥉 RECONOCIMIENTO DE PARTICIPACIÓN 🥉<br>
                    <br>
                    Obtuviste ${this.puntaje}/100 puntos.<br>
                    Sigue aprendiendo sobre educación vial.<br>
                    <br>
                    ¡La práctica hace al maestro!
                </div>
            `;
        } else {
            reconocimientoHTML = `
                <div class="diploma" style="background: linear-gradient(135deg, #95a5a6, #bdc3c7);">
                    📝 NECESITAS MÁS PRÁCTICA<br>
                    <br>
                    Obtuviste ${this.puntaje}/100 puntos.<br>
                    Te recomendamos estudiar más las normas viales.<br>
                    <br>
                    ¡No te rindas!
                </div>
            `;
        }

        reconocimientoElement.innerHTML = reconocimientoHTML;

        // Efecto de aparición para el reconocimiento
        reconocimientoElement.style.opacity = '0';
        reconocimientoElement.style.transform = 'scale(0.8)';
        setTimeout(() => {
            reconocimientoElement.style.transition = 'all 0.6s ease';
            reconocimientoElement.style.opacity = '1';
            reconocimientoElement.style.transform = 'scale(1)';
        }, 300);
    }

    reiniciarJuego() {
        this.reiniciarEstadisticas();
        this.comenzarJuego();
    }

    guardarProgreso() {
        const progreso = {
            nivelActual: this.nivelActual,
            puntaje: this.puntaje,
            vidas: this.vidas,
            preguntasRespondidas: this.preguntasRespondidas,
            preguntasUtilizadas: this.preguntasUtilizadas,
            estadisticas: this.estadisticas,
            timestamp: Date.now()
        };
        localStorage.setItem('progresoConductorResponsable', JSON.stringify(progreso));
    }
}

// Agregar estilos para las animaciones
const estilosAnimaciones = document.createElement('style');
estilosAnimaciones.textContent = `
    @keyframes nivelUp {
        0% {
            transform: translate(-50%, -50%) scale(0.5);
            opacity: 0;
        }
        50% {
            transform: translate(-50%, -50%) scale(1.2);
            opacity: 1;
        }
        100% {
            transform: translate(-50%, -50%) scale(1);
            opacity: 1;
        }
    }
    
    @keyframes vidaPerdida {
        0% {
            transform: translate(-50%, -50%) scale(1);
            opacity: 1;
        }
        50% {
            transform: translate(-50%, -50%) scale(1.1);
            opacity: 1;
        }
        100% {
            transform: translate(-50%, -50%) scale(1);
            opacity: 0;
        }
    }
`;
document.head.appendChild(estilosAnimaciones);

// Inicializar el juego cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM cargado, inicializando juego...');
    try {
        new JuegoEducacionVial();
        console.log('Juego inicializado correctamente');
    } catch (error) {
        console.error('Error al inicializar el juego:', error);
    }
});