import { ExamData, TaskType, Language } from "../types";
import { GoogleGenAI } from "@google/genai";
import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, setDoc, doc, deleteDoc } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";
import { STATIC_EXAMS } from "../data/staticTests";

// --- ENVIRONMENT HELPER (VERCEL & LOCAL SUPPORT) ---
const getEnv = (key: string, fallback: string = "") => {
  // 1. Vite / Client-side Vercel check
  // @ts-ignore
  if (typeof import.meta !== 'undefined' && import.meta.env) {
      // @ts-ignore
      const val = import.meta.env[key] || import.meta.env[`VITE_${key}`];
      if (val) return val;
  }

  // 2. Process / Server-side check
  if (typeof process !== 'undefined' && process.env) {
      const val = process.env[key] || process.env[`NEXT_PUBLIC_${key}`] || process.env[`VITE_${key}`];
      if (val) return val;
  }
  
  return fallback;
};

// --- FIREBASE CONFIGURATION ---
const firebaseConfig = {
  apiKey: getEnv("FIREBASE_API_KEY"),
  authDomain: getEnv("FIREBASE_AUTH_DOMAIN"),
  projectId: getEnv("FIREBASE_PROJECT_ID"),
  storageBucket: "spain-exam.firebasestorage.app",
  messagingSenderId: "1003807424031",
  appId: "1:1003807424031:web:5cce3ce47b5f7705189f2a",
  measurementId: "G-6R7CVJT70R"
};

let db: any;
try {
    if (firebaseConfig.apiKey) {
        const app = initializeApp(firebaseConfig);
        db = getFirestore(app);
    } else {
        console.warn("Firebase Config missing. Running in offline/local mode.");
    }
} catch (e) {
    console.error("Firebase init error:", e);
}

// --- COLLECTION NAME ---
const EXAMS_COLLECTION = "exam_spain"; 

// Default Template
const DEFAULT_EXAM_TEMPLATE: ExamData = {
  id: "default_001",
  language: 'es',
  variant: "A",
  listeningText: "Hola estudiantes.",
  listeningQuestions: [],
  essayPrompt: "Escribe sobre tu familia.",
  tasks: []
};

// --- HELPER: LOCAL STORAGE FALLBACK ---
const getLocalExams = (): ExamData[] => {
    try {
        const stored = localStorage.getItem('lumina_db_tests_v1');
        return stored ? JSON.parse(stored) : [];
    } catch { return []; }
};

const saveLocalExam = (exam: ExamData) => {
    const current = getLocalExams();
    const idx = current.findIndex((e: any) => e.id === exam.id);
    if (idx >= 0) current[idx] = exam; else current.push(exam);
    localStorage.setItem('lumina_db_tests_v1', JSON.stringify(current));
};

const deleteLocalExam = (id: string) => {
    const current = getLocalExams();
    const filtered = current.filter((e: any) => e.id !== id);
    localStorage.setItem('lumina_db_tests_v1', JSON.stringify(filtered));
};

// --- CORE DATABASE SERVICES ---

export const getSavedExams = async (): Promise<ExamData[]> => {
  let cloudExams: ExamData[] = [];
  
  // 1. Try Cloud First
  if (db) {
      try {
          const querySnapshot = await getDocs(collection(db, EXAMS_COLLECTION));
          querySnapshot.forEach((doc: any) => {
              cloudExams.push(doc.data() as ExamData);
          });
      } catch (e) {
          console.warn("Using local backup due to connection issue.");
      }
  }

  // 2. Merge with Local
  const localExams = getLocalExams();
  const examMap = new Map<string, ExamData>();
  localExams.forEach(e => examMap.set(e.id, e));
  cloudExams.forEach(e => examMap.set(e.id, e)); 

  // 3. Inject Static Exams
  STATIC_EXAMS.forEach(staticExam => {
      if (!examMap.has(staticExam.id)) {
          examMap.set(staticExam.id, staticExam);
          saveLocalExam(staticExam);
      }
  });

  return Array.from(examMap.values());
};

export const saveExamToStorage = async (exam: ExamData): Promise<void> => {
  saveLocalExam(exam); 
  if (db) {
      try {
          await setDoc(doc(db, EXAMS_COLLECTION, exam.id), exam);
      } catch (e: any) {
          console.warn(`Cloud Save Failed: ${e.message}`);
      }
  }
};

export const deleteExamFromStorage = async (id: string): Promise<void> => {
  deleteLocalExam(id);
  if (db) {
      try {
          await deleteDoc(doc(db, EXAMS_COLLECTION, id));
      } catch (e: any) {
          console.error(`Cloud Delete Failed: ${e.message}`);
      }
  }
};

// --- BACKUP/RESTORE ---

export const exportFullDatabase = (): string => {
    const local = getLocalExams();
    return JSON.stringify(local, null, 2);
};

export const importFullDatabase = (jsonString: string): boolean => {
  return false; 
};

// --- MANUAL GENERATION ---

export const generateExam = async (lang: Language): Promise<ExamData> => {
  const exams = await getSavedExams();
  const langExams = exams.filter(e => e.language === lang);
  
  if (langExams.length === 0) {
      let defaultText = "Hola.";
      if (lang === 'ko') defaultText = "안녕하세요.";
      if (lang === 'pt') defaultText = "Olá.";
      if (lang === 'fr') defaultText = "Bonjour.";

      return { 
          ...DEFAULT_EXAM_TEMPLATE, 
          language: lang,
          id: `sys_default_${lang}_${Date.now()}`,
          listeningText: defaultText,
          essayPrompt: "Write about yourself."
      };
  }
  return langExams[Math.floor(Math.random() * langExams.length)];
};

export const getEmptyTemplate = (): ExamData => {
  return {
      ...DEFAULT_EXAM_TEMPLATE,
      id: `manual_${Date.now()}`,
      listeningText: "Matn yoki Audio URL...",
      isAudioUrl: false,
      tasks: [
        { id: "t1", type: TaskType.SER_ESTAR, title: "Task 1", description: "...", questions: [] }
      ]
  };
};

// --- AI GENERATION SERVICES (Robust Vercel Setup) ---

const getAIClient = () => {
  // Try getting key from standard VITE env var for Vercel
  const apiKey = getEnv("API_KEY");

  if (!apiKey) {
      console.error("CRITICAL: API Key is missing. Check Vercel Environment Variables (VITE_API_KEY).");
      throw new Error("API Key configuration error. Please add VITE_API_KEY to Vercel.");
  }
  
  return new GoogleGenAI({ apiKey });
};

// Helper: Clean Markdown from AI Response
const cleanJSON = (text: string): string => {
    let clean = text.trim();
    // Remove markdown code blocks if present
    if (clean.startsWith('```json')) {
        clean = clean.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (clean.startsWith('```')) {
        clean = clean.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }
    return clean;
};

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    if (retries > 0) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      return withRetry(fn, retries - 1);
    }
    throw e;
  }
}

// --- MEGA GENERATOR ---

export const generateNewExamWithAI = async (topicInput: string, language: Language): Promise<ExamData> => {
  const ai = getAIClient();
  // Using gemini-2.5-flash which is very fast and stable for this kind of JSON structure task
  const MODEL_NAME = "gemini-2.5-flash"; 

  let topic = topicInput;
  if (!topic || topic.trim() === '') {
      topic = "Daily Life, Travel, Family, and Food (A1/A2 Level)";
  }

  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  const fetchPart = async (promptText: string, description: string): Promise<any> => {
      const callAI = async () => {
          const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: promptText,
            config: {
                responseMimeType: "application/json",
                // Explicitly guiding the model to avoid chatty responses
                systemInstruction: "You are an educational API. Output strictly valid JSON. No conversational text."
            }
          });
          
          const text = response.text;
          if (!text) throw new Error(`Empty response for ${description}`);
          
          try {
              return JSON.parse(cleanJSON(text));
          } catch (e) {
              console.error(`JSON Parse Error in ${description}:`, text);
              throw new Error(`Invalid JSON from AI for ${description}`);
          }
      };
      
      return withRetry(callAI);
  };

  try {
      // --- SPANISH ---
      if (language === 'es') {
          console.log("Generating Spanish Exam...");
          
          const common = await fetchPart(
                `Create Spanish Exam Metadata about: "${topic}".
                 JSON Format: { "listeningText": "A story about ${topic} (approx 100 words)", "listeningQuestions": [{"id": "l1", "statement": "Statement about story", "isTrue": boolean}, {"id": "l2", "statement": "Statement", "isTrue": boolean}, {"id": "l3", "statement": "Statement", "isTrue": boolean}], "essayPrompt": "Write about ${topic}" }`, 
                "ES Common"
          );
          await delay(1000); 

          const t1 = await fetchPart(
                `Create 15 Spanish questions on 'Ser vs Estar'. Context: "${topic}".
                 JSON Format: { "questions": [{ "id": "q1", "instruction": "Complete sentence", "sentenceParts": ["Part 1", "Part 2"], "correctAnswer": "es/está/somos/etc", "infinitive": "ser/estar" }] }`, 
                "ES Ser/Estar"
          );
          await delay(1000);

          const t2 = await fetchPart(
                `Create 15 Spanish questions on 'Reflexive Verbs'. Context: "${topic}".
                 JSON Format: { "questions": [{ "id": "q1", "instruction": "infinitive verb", "sentenceParts": ["Subject", "Complement"], "correctAnswer": "conjugated reflexive" }] }`, 
                "ES Reflexive"
          );
          await delay(1000);

          const t3 = await fetchPart(
                 `Create 15 Spanish questions on 'Verb Conjugation' (Present/Past). Context: "${topic}".
                 JSON Format: { "questions": [{ "id": "q1", "instruction": "infinitive verb", "sentenceParts": ["Subject", "Complement"], "correctAnswer": "conjugated verb" }] }`, 
                "ES Conjugation"
          );
          await delay(1000);

          const t4 = await fetchPart(
                `Create 15 Spanish questions on 'Sentence Ordering'. Context: "${topic}".
                 JSON Format: { "questions": [{ "id": "q1", "instruction": "Order the words", "shuffledWords": ["word1", "word2", "word3", "word4"], "correctAnswer": "Correct full sentence." }] }`, 
                "ES Ordering"
          );

          return {
              id: `ai_es_${Date.now()}`,
              language: 'es',
              variant: "A",
              listeningText: common.listeningText || "Error loading text",
              listeningQuestions: (common.listeningQuestions || []).map((q: any, i: number) => ({ ...q, id: `lq_${i}` })),
              essayPrompt: common.essayPrompt || "Describe topic",
              isAudioUrl: false,
              tasks: [
                  { id: "task_1", type: TaskType.SER_ESTAR, title: "1. Ser vs Estar", description: "Completa.", questions: t1.questions || [] },
                  { id: "task_2", type: TaskType.REFLEXIVE, title: "2. Reflexivos", description: "Completa.", questions: t2.questions || [] },
                  { id: "task_3", type: TaskType.VERB_BOX, title: "3. Conjugación", description: "Conjuga.", questions: t3.questions || [] },
                  { id: "task_4", type: TaskType.RECONSTRUCTION, title: "4. Ordenar", description: "Ordena.", questions: t4.questions || [] }
              ]
          };
      }

      // --- KOREAN ---
      if (language === 'ko') {
          console.log("Generating Korean Exam...");
          const common = await fetchPart(`Generate Korean A1 Metadata. Topic: ${topic}. Format: { "listeningText": "Korean text", "listeningQuestions": [{"id":"1","statement":"Korean stmt","isTrue":true}], "essayPrompt": "Korean prompt" }`, "KO Common");
          await delay(1000);
          const t1 = await fetchPart(`Generate 10 Korean questions: Particles (이/가, 을/를, 에/에서). Format: { "questions": [{ "id": "q1", "instruction": "Select particle", "sentenceParts": ["Noun", "Verb"], "correctAnswer": "particle" }] }`, "KO Particles");
          await delay(1000);
          const t2 = await fetchPart(`Generate 10 Korean questions: Past Tense (았/었). Format: { "questions": [{ "id": "q1", "instruction": "Past Tense", "sentenceParts": ["Subject", "Object"], "correctAnswer": "Conjugated Verb" }] }`, "KO Past");
          await delay(1000);
          const t3 = await fetchPart(`Generate 10 Korean questions: Sentence Building. Format: { "questions": [{ "id": "q1", "instruction": "Make sentence", "shuffledWords": ["word1", "word2", "word3"], "correctAnswer": "Full Sentence" }] }`, "KO Build");

          return {
              id: `ai_ko_${Date.now()}`,
              language: 'ko',
              variant: "A",
              listeningText: common.listeningText,
              listeningQuestions: common.listeningQuestions,
              essayPrompt: common.essayPrompt,
              isAudioUrl: false,
              tasks: [
                  { id: "t1_ko", type: TaskType.SER_ESTAR, title: "1. Particles", description: "Particles.", questions: t1.questions },
                  { id: "t2_ko", type: TaskType.VERB_BOX, title: "2. Past Tense", description: "Past tense.", questions: t2.questions },
                  { id: "t3_ko", type: TaskType.RECONSTRUCTION, title: "3. Sentence Build", description: "Order words.", questions: t3.questions }
              ]
          };
      }

      // --- OTHER LANGUAGES ---
      // Fallback for PT/FR to keep code short but functional
      console.log(`Generating ${language} Exam...`);
      const common = await fetchPart(`Generate ${language} Exam Metadata. Topic: ${topic}. Format: { "listeningText": "Text...", "listeningQuestions": [{"id":"1","statement":"stmt","isTrue":true}], "essayPrompt": "Prompt..." }`, "Generic Common");
      await delay(1000);
      const t1 = await fetchPart(`Generate 15 ${language} questions on Grammar. Gap Fill JSON format.`, "Generic Grammar");
      await delay(1000);
      const t2 = await fetchPart(`Generate 15 ${language} questions on Ordering. Ordering JSON format.`, "Generic Order");

      return {
          id: `ai_${language}_${Date.now()}`,
          language: language,
          variant: "A",
          listeningText: common.listeningText,
          listeningQuestions: common.listeningQuestions,
          essayPrompt: common.essayPrompt,
          isAudioUrl: false,
          tasks: [
              { id: "t1_gen", type: TaskType.SER_ESTAR, title: "1. Grammar", description: "Grammar.", questions: t1.questions },
              { id: "t2_gen", type: TaskType.RECONSTRUCTION, title: "2. Structure", description: "Order words.", questions: t2.questions }
          ]
      };

  } catch (error) {
    console.error("AI Generation Failed:", error);
    throw error;
  }
};