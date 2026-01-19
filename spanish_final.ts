import { ExamData, TaskType } from "../types";

export const SPANISH_FINAL_A: ExamData = {
    id: "static_spanish_final_A",
    language: "es",
    variant: "A",
    // Agar audio URL bo'lsa, pastdagi 'listeningText' ga linkni qo'ying va 'isAudioUrl: true' qiling.
    listeningText: "Hola, soy Carlos. Vivo en Madrid con mi familia. En mi familia somos cuatro personas: mi padre, mi madre, mi hermana y yo. Me levanto todos los días a las siete de la mañana.",
    isAudioUrl: false, 
    listeningQuestions: [
      { id: "l_81", statement: "El locutor vive en Madrid. (True/False)", isTrue: true },
      { id: "l_82", statement: "Hay cinco personas en su familia. (True/False)", isTrue: false },
      { id: "l_83", statement: "Él se levanta a las siete. (True/False)", isTrue: true }
    ],
    essayPrompt: "Escribe sobre 'La amistad' o 'Mi universidad'. (Write about Friendship or Your University)",
    tasks: [
      {
        id: "section_1_ser_estar",
        type: TaskType.SER_ESTAR,
        title: "1. Ser vs Estar",
        description: "Elija la forma correcta de SER o ESTAR según el contexto.",
        questions: [
          { id: "q1", instruction: "Complete:", sentenceParts: ["Mi tío (SER)", "una persona muy seria."], correctAnswer: "es", infinitive: "ser" },
          { id: "q2", instruction: "Complete:", sentenceParts: ["Nuestra casa (ESTAR)", "al lado del mercado."], correctAnswer: "está", infinitive: "estar" },
          { id: "q3", instruction: "Complete:", sentenceParts: ["(SER)", "un día frío de invierno."], correctAnswer: "Era", infinitive: "ser" },
          { id: "q4", instruction: "Complete:", sentenceParts: ["Madrid", "en España."], correctAnswer: "está", infinitive: "estar" },
          { id: "q5", instruction: "Complete:", sentenceParts: ["Nosotros", "estudiantes de filología."], correctAnswer: "somos", infinitive: "ser" },
          { id: "q6", instruction: "Complete:", sentenceParts: ["La sopa", "deliciosa hoy."], correctAnswer: "está", infinitive: "estar" },
          { id: "q7", instruction: "Complete:", sentenceParts: ["Yo", "muy cansado por el trabajo."], correctAnswer: "estoy", infinitive: "estar" },
          { id: "q8", instruction: "Complete:", sentenceParts: ["Mis amigos", "de México."], correctAnswer: "son", infinitive: "ser" },
          { id: "q9", instruction: "Complete:", sentenceParts: ["¿Qué hora", "?"], correctAnswer: "es", infinitive: "ser" },
          { id: "q10", instruction: "Complete:", sentenceParts: ["El libro", "sobre la mesa."], correctAnswer: "está", infinitive: "estar" },
          { id: "q11", instruction: "Complete:", sentenceParts: ["Vosotros", "muy simpáticos."], correctAnswer: "sois", infinitive: "ser" },
          { id: "q12", instruction: "Complete:", sentenceParts: ["La puerta", "cerrada."], correctAnswer: "está", infinitive: "estar" },
          { id: "q13", instruction: "Complete:", sentenceParts: ["Hoy", "lunes."], correctAnswer: "es", infinitive: "ser" },
          { id: "q14", instruction: "Complete:", sentenceParts: ["Ella", "doctora en este hospital."], correctAnswer: "es", infinitive: "ser" },
          { id: "q15", instruction: "Complete:", sentenceParts: ["Tú", "en la clase de español."], correctAnswer: "estás", infinitive: "estar" },
          { id: "q16", instruction: "Complete:", sentenceParts: ["El coche", "de mi padre."], correctAnswer: "es", infinitive: "ser" },
          { id: "q17", instruction: "Complete:", sentenceParts: ["Las flores", "muy bonitas."], correctAnswer: "son", infinitive: "ser" },
          { id: "q18", instruction: "Complete:", sentenceParts: ["Usted", "muy amable."], correctAnswer: "es", infinitive: "ser" },
          { id: "q19", instruction: "Complete:", sentenceParts: ["Los niños", "en el parque."], correctAnswer: "están", infinitive: "estar" },
          { id: "q20", instruction: "Complete:", sentenceParts: ["¿Cómo", "tú hoy?"], correctAnswer: "estás", infinitive: "estar" }
        ]
      },
      {
        id: "section_2_reflexive",
        type: TaskType.REFLEXIVE,
        title: "2. Verbos Reflexivos",
        description: "Conjuga los verbos reflexivos en el tiempo correcto.",
        questions: [
          { id: "q21", instruction: "ducharse", sentenceParts: ["Ella", "todas las noches."], correctAnswer: "se ducha" },
          { id: "q22", instruction: "cortarse", sentenceParts: ["Mi hermana", "el pelo cada mes."], correctAnswer: "se corta" },
          { id: "q23", instruction: "acostarse", sentenceParts: ["¿A qué hora", "esta noche?"], correctAnswer: "nos acostamos" },
          { id: "q24", instruction: "maquillarse", sentenceParts: ["Mi madre", "cada mañana."], correctAnswer: "se maquilla" },
          { id: "q25", instruction: "peinarse", sentenceParts: ["Yo siempre", "antes de dormir."], correctAnswer: "me peino" },
          { id: "q26", instruction: "quitarse", sentenceParts: ["Ellos", "los zapatos al entrar."], correctAnswer: "se quitan" },
          { id: "q27", instruction: "prepararse", sentenceParts: ["Mi hermana y su amiga", "para la fiesta."], correctAnswer: "se preparan" },
          { id: "q28", instruction: "levantarse", sentenceParts: ["Tengo que", "muy temprano."], correctAnswer: "levantarme" },
          { id: "q29", instruction: "despedirse", sentenceParts: ["Mi padre", "de mí en el colegio."], correctAnswer: "se despide" },
          { id: "q30", instruction: "sentarse", sentenceParts: ["Tú nunca", "conmigo."], correctAnswer: "te sientas" },
          { id: "q31", instruction: "despertarse", sentenceParts: ["Nosotros", "a las ocho."], correctAnswer: "nos despertamos" },
          { id: "q32", instruction: "lavarse", sentenceParts: ["Los niños", "la cara."], correctAnswer: "se lavan" },
          { id: "q33", instruction: "ponerse", sentenceParts: ["Yo", "la chaqueta."], correctAnswer: "me pongo" },
          { id: "q34", instruction: "llamarse", sentenceParts: ["Él", "Rufo."], correctAnswer: "se llama" },
          { id: "q35", instruction: "lavarse", sentenceParts: ["¿Tú", "los dientes?"], correctAnswer: "te lavas" },
          { id: "q36", instruction: "vestirse", sentenceParts: ["Ellos", "rápido."], correctAnswer: "se visten" },
          { id: "q37", instruction: "sentarse", sentenceParts: ["Nosotros", "en la silla."], correctAnswer: "nos sentamos" },
          { id: "q38", instruction: "mirarse", sentenceParts: ["Ella", "frente al espejo."], correctAnswer: "se mira" },
          { id: "q39", instruction: "levantarse", sentenceParts: ["Yo", "muy tarde los domingos."], correctAnswer: "me levanto" },
          { id: "q40", instruction: "preocuparse", sentenceParts: ["Ustedes", "mucho."], correctAnswer: "se preocupan" }
        ]
      },
      {
        id: "section_3_conjugation",
        type: TaskType.VERB_BOX,
        title: "3. Verb Conjugation",
        description: "Conjuga el verbo en Presente o Pretérito Perfecto según el contexto.",
        questions: [
          { id: "q41", instruction: "cocinar", sentenceParts: ["Hoy mi marido y yo", "la cena juntos."], correctAnswer: "hemos cocinado" },
          { id: "q42", instruction: "ir", sentenceParts: ["Esta semana ellos", "a la playa."], correctAnswer: "han ido" },
          { id: "q43", instruction: "escribir", sentenceParts: ["Hace poco nosotros", "una prueba fácil."], correctAnswer: "hemos escrito" },
          { id: "q44", instruction: "terminar", sentenceParts: ["Esta tarde yo", "el libro."], correctAnswer: "he terminado" },
          { id: "q45", instruction: "recibir", sentenceParts: ["¿Ya", "el sueldo?"], correctAnswer: "habéis recibido" },
          { id: "q46", instruction: "llamar", sentenceParts: ["Mi jefe me", "hace segundos."], correctAnswer: "ha llamado" },
          { id: "q47", instruction: "estar", sentenceParts: ["¿", "alguna vez en China?"], correctAnswer: "Has estado" },
          { id: "q48", instruction: "estar", sentenceParts: ["Todavía no", "en Asia."], correctAnswer: "hemos estado" },
          { id: "q49", instruction: "ver", sentenceParts: ["Nunca", "un elefante tan grande."], correctAnswer: "has visto" },
          { id: "q50", instruction: "escribir", sentenceParts: ["Mis primos", "un cuento."], correctAnswer: "han escrito" },
          { id: "q51", instruction: "hablar", sentenceParts: ["Siempre", "de política."], correctAnswer: "habla" },
          { id: "q52", instruction: "comer", sentenceParts: ["Mientras", ", ven la tele."], correctAnswer: "comen" },
          { id: "q53", instruction: "tener", sentenceParts: ["Pepe", "un perro agresivo."], correctAnswer: "tiene" },
          { id: "q54", instruction: "ver", sentenceParts: ["Antes", "programas interesantes."], correctAnswer: "veías" },
          { id: "q55", instruction: "fumar", sentenceParts: ["Ahora no fumo, pero antes", "mucho."], correctAnswer: "fumaba" },
          { id: "q56", instruction: "brillar", sentenceParts: ["Las estrellas", "en el cielo."], correctAnswer: "brillan" },
          { id: "q57", instruction: "ir", sentenceParts: ["Con mis amigos", "al cine si tengo dinero."], correctAnswer: "voy" },
          { id: "q58", instruction: "ir", sentenceParts: ["Vosotros", "a la escuela siempre."], correctAnswer: "vais" },
          { id: "q59", instruction: "hacer", sentenceParts: ["¿Qué", "hoy?"], correctAnswer: "haces" },
          { id: "q60", instruction: "estudiar", sentenceParts: ["Nosotros", "mucho español."], correctAnswer: "estudiamos" }
        ]
      },
      {
        id: "section_4_ordering",
        type: TaskType.RECONSTRUCTION,
        title: "4. Sentence Ordering",
        description: "Ordena las palabras para formar una frase lógica.",
        questions: [
            { id: "q61", instruction: "Build sentence", shuffledWords: ["universidad", "mi", "muy", "es", "grande"], correctAnswer: "Mi universidad es muy grande." },
            { id: "q62", instruction: "Build sentence", shuffledWords: ["amigos", "mis", "con", "voy", "cine", "al"], correctAnswer: "Voy al cine con mis amigos." },
            { id: "q63", instruction: "Build sentence", shuffledWords: ["perro", "un", "Pepe", "tiene", "agresivo"], correctAnswer: "Pepe tiene un perro agresivo." },
            { id: "q64", instruction: "Build sentence", shuffledWords: ["estrellas", "las", "cielo", "brillan", "en", "el"], correctAnswer: "Las estrellas brillan en el cielo." },
            { id: "q65", instruction: "Build sentence", shuffledWords: ["libro", "el", "lee", "María"], correctAnswer: "María lee el libro." },
            { id: "q66", instruction: "Build sentence", shuffledWords: ["comida", "la", "cocina", "mamá", "mi"], correctAnswer: "Mi mamá cocina la comida." },
            { id: "q67", instruction: "Build sentence", shuffledWords: ["español", "estudiamos", "nosotros", "hoy"], correctAnswer: "Nosotros estudiamos español hoy." },
            { id: "q68", instruction: "Build sentence", shuffledWords: ["casa", "la", "grande", "es", "muy"], correctAnswer: "La casa es muy grande." },
            { id: "q69", instruction: "Build sentence", shuffledWords: ["manzana", "la", "como", "yo"], correctAnswer: "Yo como la manzana." },
            { id: "q70", instruction: "Build sentence", shuffledWords: ["estudiantes", "los", "leen", "libros"], correctAnswer: "Los estudiantes leen libros." },
            { id: "q71", instruction: "Build sentence", shuffledWords: ["mañana", "temprano", "me", "levanto"], correctAnswer: "Me levanto temprano mañana." },
            { id: "q72", instruction: "Build sentence", shuffledWords: ["clase", "la", "en", "estamos", "nosotros"], correctAnswer: "Nosotros estamos en la clase." },
            { id: "q73", instruction: "Build sentence", shuffledWords: ["coche", "mi", "azul", "es"], correctAnswer: "Mi coche es azul." },
            { id: "q74", instruction: "Build sentence", shuffledWords: ["música", "escucha", "Juan", "siempre"], correctAnswer: "Juan escucha música siempre." },
            { id: "q75", instruction: "Build sentence", shuffledWords: ["café", "tomo", "yo", "con", "leche"], correctAnswer: "Yo tomo café con leche." },
            { id: "q76", instruction: "Build sentence", shuffledWords: ["padres", "mis", "viajan", "España", "a"], correctAnswer: "Mis padres viajan a España." },
            { id: "q77", instruction: "Build sentence", shuffledWords: ["puerta", "la", "abre", "tú"], correctAnswer: "Tú abre la puerta." },
            { id: "q78", instruction: "Build sentence", shuffledWords: ["sol", "el", "mucho", "brilla"], correctAnswer: "El sol brilla mucho." },
            { id: "q79", instruction: "Build sentence", shuffledWords: ["tarea", "la", "hacemos", "nosotros"], correctAnswer: "Nosotros hacemos la tarea." },
            { id: "q80", instruction: "Build sentence", shuffledWords: ["película", "la", "vemos", "televisión", "por"], correctAnswer: "Vemos la película por televisión." }
        ]
      }
    ]
};