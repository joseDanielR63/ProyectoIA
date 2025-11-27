class SistemaIA {
    constructor() {
        this.historialRespuestas = [];
        this.dificultadActual = 1;
        this.rendimientoJugador = 0.5; // 0-1 scale
    }

    seleccionarPregunta(preguntas, estadisticas) {
        if (preguntas.length === 0) return null;

        // Calcular rendimiento actual
        this.calcularRendimiento(estadisticas);

        // Filtrar preguntas por dificultad adaptativa
        const dificultadObjetivo = this.calcularDificultadObjetivo();
        
        const preguntasFiltradas = preguntas.filter(p => 
            Math.abs(p.dificultad - dificultadObjetivo) <= 0.5
        );

        const preguntasDisponibles = preguntasFiltradas.length > 0 ? preguntasFiltradas : preguntas;
        
        // Evitar repetir preguntas recientes (últimas 8)
        const preguntasNoRecientes = preguntasDisponibles.filter(p => 
            !this.historialRespuestas.slice(-8).includes(p.id)
        );

        const poolFinal = preguntasNoRecientes.length > 0 ? preguntasNoRecientes : preguntasDisponibles;

        // Selección aleatoria ponderada por dificultad
        return this.seleccionarPreguntaPonderada(poolFinal, dificultadObjetivo);
    }

    calcularRendimiento(estadisticas) {
        const totalRespuestas = estadisticas.correctas + estadisticas.incorrectas;
        if (totalRespuestas === 0) return;

        const tasaAciertos = estadisticas.correctas / totalRespuestas;
        
        // Suavizar el cálculo con historial
        this.rendimientoJugador = (this.rendimientoJugador * 0.7) + (tasaAciertos * 0.3);
    }

    calcularDificultadObjetivo() {
        // Ajustar dificultad basado en rendimiento
        let dificultadObjetivo;
        
        if (this.rendimientoJugador > 0.8) {
            dificultadObjetivo = Math.min(3, this.dificultadActual + 0.3);
        } else if (this.rendimientoJugador > 0.6) {
            dificultadObjetivo = this.dificultadActual;
        } else {
            dificultadObjetivo = Math.max(1, this.dificultadActual - 0.3);
        }

        this.dificultadActual = dificultadObjetivo;
        return dificultadObjetivo;
    }

    seleccionarPreguntaPonderada(preguntas, dificultadObjetivo) {
        if (preguntas.length === 0) return null;

        // Asignar pesos basados en proximidad a la dificultad objetivo
        const preguntasConPeso = preguntas.map(p => ({
            pregunta: p,
            peso: 1 / (1 + Math.abs(p.dificultad - dificultadObjetivo))
        }));

        // Selección por ruleta
        const pesoTotal = preguntasConPeso.reduce((sum, p) => sum + p.peso, 0);
        let random = Math.random() * pesoTotal;
        
        for (const item of preguntasConPeso) {
            random -= item.peso;
            if (random <= 0) {
                this.historialRespuestas.push(item.pregunta.id);
                // Mantener solo las últimas 15 respuestas en el historial
                if (this.historialRespuestas.length > 15) {
                    this.historialRespuestas.shift();
                }
                return item.pregunta;
            }
        }

        return preguntas[0];
    }

    registrarRespuesta(esCorrecta, dificultadPregunta) {
        // Actualizar modelo interno basado en respuesta
        const factorAprendizaje = esCorrecta ? 0.1 : -0.15;
        this.rendimientoJugador = Math.max(0.1, Math.min(0.9, 
            this.rendimientoJugador + factorAprendizaje
        ));
    }

    obtenerRecomendacion() {
        if (this.rendimientoJugador < 0.4) {
            return "Te recomendamos practicar más las señales básicas de tránsito.";
        } else if (this.rendimientoJugador < 0.7) {
            return "Vas por buen camino. Enfócate en situaciones de tráfico complejas.";
        } else {
            return "¡Excelente desempeño! Estás listo para situaciones viales avanzadas.";
        }
    }
}

// Instancia global del sistema de IA
const IASistema = new SistemaIA();