import { ExamData, TaskType } from "../types";

export const SPANISH_FINAL_B: ExamData = {
    id: "static_spanish_final_B",
    language: "es",
    variant: "B",
    // Listening text added as placeholder since it was missing in JSON input
    listeningText: "Hola, me llamo Sofía. Soy estudiante de medicina en Barcelona. Me gusta mucho leer libros y pasear por la playa los fines de semana. Mi color favorito es el azul.",
    isAudioUrl: false, 
    listeningQuestions: [
      { id: "l_b_1", statement: "Sofía estudia medicina. (True/False)", isTrue: true },
      { id: "l_b_2", statement: "Ella vive en Madrid. (True/False)", isTrue: false },
      { id: "l_b_3", statement: "Su color favorito es el azul. (True/False)", isTrue: true }
    ],
    essayPrompt: "Escribe sobre 'Mi mejor amigo' o 'Mi día favorito'.",
    tasks: [
      {
        id: "sec_1_b",
        type: TaskType.SER_ESTAR,
        title: "1. Ser vs Estar - Status & Location",
        description: "Gapning ma'nosiga qarab SER yoki ESTAR fe'llarini qo'ying.",
        questions: [
            { id: "qb_1", instruction: "Complete:", sentenceParts: ["Mi tío (SER)", "una persona muy amable."], correctAnswer: "es", infinitive: "ser" },
            { id: "qb_2", instruction: "Complete:", sentenceParts: ["El mercado (ESTAR)", "cerca de nuestra casa."], correctAnswer: "está", infinitive: "estar" },
            { id: "qb_3", instruction: "Complete:", sentenceParts: ["Hoy (SER)", "un día de mucho sol."], correctAnswer: "es", infinitive: "ser" },
            { id: "qb_4", instruction: "Complete:", sentenceParts: ["Tú", "muy inteligente."], correctAnswer: "eres", infinitive: "ser" },
            { id: "qb_5", instruction: "Complete:", sentenceParts: ["Nosotros", "en la universidad ahora."], correctAnswer: "estamos", infinitive: "estar" },
            { id: "qb_6", instruction: "Complete:", sentenceParts: ["La ventana", "abierta."], correctAnswer: "está", infinitive: "estar" },
            { id: "qb_7", instruction: "Complete:", sentenceParts: ["Mis primos", "de España."], correctAnswer: "son", infinitive: "ser" },
            { id: "qb_8", instruction: "Complete:", sentenceParts: ["Yo", "profesor de inglés."], correctAnswer: "soy", infinitive: "ser" },
            { id: "qb_9", instruction: "Complete:", sentenceParts: ["La cena", "lista en la mesa."], correctAnswer: "está", infinitive: "estar" },
            { id: "qb_10", instruction: "Complete:", sentenceParts: ["Valencia", "en el este de España."], correctAnswer: "está", infinitive: "estar" },
            { id: "qb_11", instruction: "Complete:", sentenceParts: ["Esta manzana", "roja."], correctAnswer: "es", infinitive: "ser" },
            { id: "qb_12", instruction: "Complete:", sentenceParts: ["¿Dónde", "tus padres?"], correctAnswer: "están", infinitive: "estar" },
            { id: "qb_13", instruction: "Complete:", sentenceParts: ["Vosotros", "cansados del viaje."], correctAnswer: "estáis", infinitive: "estar" },
            { id: "qb_14", instruction: "Complete:", sentenceParts: ["La película", "a las ocho."], correctAnswer: "es", infinitive: "ser" },
            { id: "qb_15", instruction: "Complete:", sentenceParts: ["Usted", "muy generoso."], correctAnswer: "es", infinitive: "ser" },
            { id: "qb_16", instruction: "Complete:", sentenceParts: ["El cielo", "nublado hoy."], correctAnswer: "está", infinitive: "estar" },
            { id: "qb_17", instruction: "Complete:", sentenceParts: ["Mis hermanos", "médicos."], correctAnswer: "son", infinitive: "ser" },
            { id: "qb_18", instruction: "Complete:", sentenceParts: ["Yo", "en mi habitación."], correctAnswer: "estoy", infinitive: "estar" },
            { id: "qb_19", instruction: "Complete:", sentenceParts: ["El coche", "de color azul."], correctAnswer: "es", infinitive: "ser" },
            { id: "qb_20", instruction: "Complete:", sentenceParts: ["Las llaves", "en mi bolso."], correctAnswer: "están", infinitive: "estar" }
        ]
      },
      {
        id: "sec_2_b",
        type: TaskType.REFLEXIVE,
        title: "2. Verbos Reflexivos - Daily Routine",
        description: "O'zlik fellarini (Reflexive) hozirgi zamonda tuslang.",
        questions: [
            { id: "qb_21", instruction: "maquillarse", sentenceParts: ["Mi madre", "cada mañana."], correctAnswer: "se maquilla" },
            { id: "qb_22", instruction: "peinarse", sentenceParts: ["Yo siempre", "antes de dormir."], correctAnswer: "me peino" },
            { id: "qb_23", instruction: "cortarse", sentenceParts: ["Mi hermana", "el pelo."], correctAnswer: "se corta" },
            { id: "qb_24", instruction: "quitarse", sentenceParts: ["Ellos", "los zapatos."], correctAnswer: "se quitan" },
            { id: "qb_25", instruction: "levantarse", sentenceParts: ["Tengo que", "temprano."], correctAnswer: "levantarme" },
            { id: "qb_26", instruction: "prepararse", sentenceParts: ["Nosotros", "para la fiesta."], correctAnswer: "nos preparamos" },
            { id: "qb_27", instruction: "ducharse", sentenceParts: ["Ella", "todas las noches."], correctAnswer: "se ducha" },
            { id: "qb_28", instruction: "sentarse", sentenceParts: ["Tú nunca", "conmigo."], correctAnswer: "te sientas" },
            { id: "qb_29", instruction: "acostarse", sentenceParts: ["¿A qué hora", "?"], correctAnswer: "os acostáis" },
            { id: "qb_30", instruction: "llamarse", sentenceParts: ["El perro", "Rufo."], correctAnswer: "se llama" },
            { id: "qb_31", instruction: "despertarse", sentenceParts: ["Yo", "a las seis."], correctAnswer: "me despierto" },
            { id: "qb_32", instruction: "lavarse", sentenceParts: ["Nosotros", "las manos."], correctAnswer: "nos lavamos" },
            { id: "qb_33", instruction: "ponerse", sentenceParts: ["Él", "la camisa."], correctAnswer: "se pone" },
            { id: "qb_34", instruction: "mirarse", sentenceParts: ["Ellos", "en el espejo."], correctAnswer: "se miran" },
            { id: "qb_35", instruction: "lavarse", sentenceParts: ["¿Tú", "los dientes?"], correctAnswer: "te lavas" },
            { id: "qb_36", instruction: "acostarse", sentenceParts: ["Mi padre", "a las once."], correctAnswer: "se acuesta" },
            { id: "qb_37", instruction: "sentarse", sentenceParts: ["Ustedes", "en la sala."], correctAnswer: "se sientan" },
            { id: "qb_38", instruction: "vestirse", sentenceParts: ["Yo", "rápido."], correctAnswer: "me visto" },
            { id: "qb_39", instruction: "ducharse", sentenceParts: ["Nosotros", "tarde."], correctAnswer: "nos duchamos" },
            { id: "qb_40", instruction: "despedirse", sentenceParts: ["Ella", "de su mamá."], correctAnswer: "se despide" }
        ]
      },
      {
        id: "sec_3_b",
        type: TaskType.VERB_BOX,
        title: "3. Verb Conjugation - Tense Mastery",
        description: "Fellarni Presente yoki Pretérito Perfecto zamonida tuslang.",
        questions: [
            { id: "qb_41", instruction: "cocinar", sentenceParts: ["Hoy mi marido y yo", "la cena."], correctAnswer: "hemos cocinado" },
            { id: "qb_42", instruction: "terminar", sentenceParts: ["Esta tarde yo", "el libro."], correctAnswer: "he terminado" },
            { id: "qb_43", instruction: "ir", sentenceParts: ["Esta semana ellos", "a la playa."], correctAnswer: "han ido" },
            { id: "qb_44", instruction: "escribir", sentenceParts: ["Hace poco nosotros", "una prueba."], correctAnswer: "hemos escrito" },
            { id: "qb_45", instruction: "llamar", sentenceParts: ["Mi jefe me", "hace segundos."], correctAnswer: "ha llamado" },
            { id: "qb_46", instruction: "recibir", sentenceParts: ["¿Ya", "el sueldo, vosotros?"], correctAnswer: "habéis recibido" },
            { id: "qb_47", instruction: "ver", sentenceParts: ["Nunca", "un elefante tan grande."], correctAnswer: "has visto" },
            { id: "qb_48", instruction: "estar", sentenceParts: ["¿", "alguna vez en China, tú?"], correctAnswer: "Has estado" },
            { id: "qb_49", instruction: "estar", sentenceParts: ["Todavía no", "en Asia, nosotros."], correctAnswer: "hemos estado" },
            { id: "qb_50", instruction: "tener", sentenceParts: ["Pepe", "un perro agresivo."], correctAnswer: "tiene" },
            { id: "qb_51", instruction: "hablar", sentenceParts: ["Siempre", "de política."], correctAnswer: "habla" },
            { id: "qb_52", instruction: "comer", sentenceParts: ["Mientras", "ellos, ven la tele."], correctAnswer: "comen" },
            { id: "qb_53", instruction: "brillar", sentenceParts: ["Las estrellas", "en el cielo."], correctAnswer: "brillan" },
            { id: "qb_54", instruction: "ver", sentenceParts: ["Antes", "programas interesantes."], correctAnswer: "veías" },
            { id: "qb_55", instruction: "fumar", sentenceParts: ["Ahora no fumo, pero antes", "mucho."], correctAnswer: "fumaba" },
            { id: "qb_56", instruction: "ir", sentenceParts: ["Con mis amigos", "al cine."], correctAnswer: "voy" },
            { id: "qb_57", instruction: "ir", sentenceParts: ["Vosotros", "a la escuela."], correctAnswer: "vais" },
            { id: "qb_58", instruction: "estudiar", sentenceParts: ["Ustedes", "mucho hoy."], correctAnswer: "estudian" },
            { id: "qb_59", instruction: "trabajar", sentenceParts: ["Mi padre", "en el centro."], correctAnswer: "trabaja" },
            { id: "qb_60", instruction: "beber", sentenceParts: ["Nosotros", "agua fría."], correctAnswer: "bebemos" }
        ]
      },
      {
        id: "sec_4_b",
        type: TaskType.RECONSTRUCTION,
        title: "4. Ordering - Sentence Construction",
        description: "Aralashgan so'zlardan to'g'ri gap tuzing.",
        questions: [
            { id: "qb_61", instruction: "Build sentence", shuffledWords: ["agresivo", "un", "Pepe", "tiene", "perro"], correctAnswer: "Pepe tiene un perro agresivo." },
            { id: "qb_62", instruction: "Build sentence", shuffledWords: ["estrellas", "cielo", "las", "brillan", "en", "el"], correctAnswer: "Las estrellas brillan en el cielo." },
            { id: "qb_63", instruction: "Build sentence", shuffledWords: ["tío", "muy", "mi", "serio", "es", "persona"], correctAnswer: "Mi tío es una persona muy seria." },
            { id: "qb_64", instruction: "Build sentence", shuffledWords: ["cena", "la", "cocinado", "hemos", "nosotros"], correctAnswer: "Nosotros hemos cocinado la cena." },
            { id: "qb_65", instruction: "Build sentence", shuffledWords: ["escuela", "voy", "a", "la", "lunes", "los"], correctAnswer: "Voy a la escuela los lunes." },
            { id: "qb_66", instruction: "Build sentence", shuffledWords: ["español", "libro", "un", "leo", "yo"], correctAnswer: "Yo leo un libro español." },
            { id: "qb_67", instruction: "Build sentence", shuffledWords: ["casa", "está", "mercado", "del", "cerca"], correctAnswer: "La casa está cerca del mercado." },
            { id: "qb_68", instruction: "Build sentence", shuffledWords: ["amigos", "con", "mis", "voy", "cine", "al"], correctAnswer: "Voy al cine con mis amigos." },
            { id: "qb_69", instruction: "Build sentence", shuffledWords: ["grande", "muy", "universidad", "mi", "es"], correctAnswer: "Mi universidad es muy grande." },
            { id: "qb_70", instruction: "Build sentence", shuffledWords: ["tele", "la", "ven", "ellos", "siempre"], correctAnswer: "Ellos siempre ven la tele." },
            { id: "qb_71", instruction: "Build sentence", shuffledWords: ["mañana", "me", "temprano", "levanto"], correctAnswer: "Me levanto temprano mañana." },
            { id: "qb_72", instruction: "Build sentence", shuffledWords: ["clase", "en", "la", "estamos", "nosotros"], correctAnswer: "Nosotros estamos en la clase." },
            { id: "qb_73", instruction: "Build sentence", shuffledWords: ["padre", "mi", "trabaja", "hospital", "un", "en"], correctAnswer: "Mi padre trabaja en un hospital." },
            { id: "qb_74", instruction: "Build sentence", shuffledWords: ["música", "escucha", "ella", "favorita", "su"], correctAnswer: "Ella escucha su música favorita." },
            { id: "qb_75", instruction: "Build sentence", shuffledWords: ["café", "tomo", "caliente", "yo"], correctAnswer: "Yo tomo café caliente." },
            { id: "qb_76", instruction: "Build sentence", shuffledWords: ["estudiantes", "los", "leen", "biblioteca", "en", "la"], correctAnswer: "Los estudiantes leen en la biblioteca." },
            { id: "qb_77", instruction: "Build sentence", shuffledWords: ["coche", "nuevo", "un", "tiene", "Juan"], correctAnswer: "Juan tiene un coche nuevo." },
            { id: "qb_78", instruction: "Build sentence", shuffledWords: ["manzana", "como", "una", "roja", "yo"], correctAnswer: "Yo como una manzana roja." },
            { id: "qb_79", instruction: "Build sentence", shuffledWords: ["idiomas", "estudio", "muchos", "yo"], correctAnswer: "Yo estudio muchos idiomas." },
            { id: "qb_80", instruction: "Build sentence", shuffledWords: ["puerta", "está", "abierta", "la"], correctAnswer: "La puerta está abierta." }
        ]
      }
    ]
};