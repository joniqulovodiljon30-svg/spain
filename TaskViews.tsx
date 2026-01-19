import React, { useState } from 'react';
import { Question, TaskType } from '../types';
import { GlassCard } from './GlassCard';

interface TaskRendererProps {
  question: Question;
  type: TaskType;
  answer: string | undefined;
  onAnswer: (value: string) => void;
  isReview?: boolean;
}

export const GapFillTask: React.FC<TaskRendererProps> = ({ question, answer, onAnswer, isReview }) => {
  const isCorrect = answer && question.correctAnswer && answer.trim().toLowerCase() === question.correctAnswer.toLowerCase();
  
  return (
    <div className="flex flex-col gap-3">
      <div className="text-white/60 text-sm font-sans mb-1">{question.instruction}</div>
      <div className="flex flex-wrap items-center gap-2 text-lg md:text-xl font-heading leading-relaxed">
        {question.sentenceParts && question.sentenceParts.length > 1 ? (
          <>
            <span>{question.sentenceParts[0]}</span>
            <div className="flex flex-col relative">
                <input 
                  type="text" 
                  value={answer || ''} 
                  onChange={(e) => !isReview && onAnswer(e.target.value)}
                  readOnly={isReview}
                  className={`border-b-2 outline-none px-2 py-1 min-w-[100px] text-center rounded-t-md transition-colors 
                    ${isReview 
                        ? (isCorrect 
                            ? 'bg-green-500/20 border-green-400 text-green-200' 
                            : 'bg-red-500/20 border-red-400 text-red-200 line-through') 
                        : 'bg-white/10 border-white/30 focus:border-cyan-400 text-cyan-200 placeholder-white/20'}`}
                  placeholder={question.infinitive || "answer"}
                  autoComplete="off"
                />
                {isReview && !isCorrect && (
                    <span className="text-sm text-green-400 font-bold mt-1 text-center animate-in fade-in">
                        {question.correctAnswer}
                    </span>
                )}
            </div>
            <span>{question.sentenceParts[1]}</span>
          </>
        ) : (
           <div className="w-full flex flex-col gap-2">
              <div className="flex items-center gap-4">
                  <span className="flex-1">{question.instruction}</span>
                  <input 
                    type="text" 
                    value={answer || ''} 
                    onChange={(e) => !isReview && onAnswer(e.target.value)}
                    readOnly={isReview}
                    className={`border border-white/20 outline-none px-4 py-2 rounded-lg w-1/3 transition-colors
                         ${isReview 
                            ? (isCorrect 
                                ? 'bg-green-500/20 border-green-400 text-green-200' 
                                : 'bg-red-500/20 border-red-400 text-red-200') 
                            : 'bg-white/10 focus:border-cyan-400 text-cyan-200'}`}
                    placeholder="Respuesta..."
                  />
              </div>
              {isReview && !isCorrect && (
                   <div className="self-end w-1/3 text-green-400 font-bold text-sm px-4">
                       Answer: {question.correctAnswer}
                   </div>
              )}
           </div>
        )}
      </div>
    </div>
  );
};

export const ReconstructionTask: React.FC<TaskRendererProps> = ({ question, answer, onAnswer, isReview }) => {
  const [selectedWords, setSelectedWords] = useState<string[]>(answer ? answer.split(' ') : []);
  const allWords = question.shuffledWords || [];
  
  const [wordPool, setWordPool] = useState<{val: string, id: number}[]>(() => 
     allWords.map((w, i) => ({ val: w, id: i }))
  );
  const [constructed, setConstructed] = useState<{val: string, id: number}[]>([]);

  // If we are in review mode, we just want to show the result
  if (isReview) {
      const isCorrect = answer && question.correctAnswer && answer.trim().toLowerCase() === question.correctAnswer.toLowerCase();
      return (
          <div className="space-y-4">
              <div className={`p-4 rounded-xl border-2 ${isCorrect ? 'border-green-500/50 bg-green-500/10' : 'border-red-500/50 bg-red-500/10'}`}>
                  <p className="text-white/60 text-sm mb-1">Your Answer:</p>
                  <p className="text-xl font-heading">{answer || "(No answer)"}</p>
              </div>
              {!isCorrect && (
                  <div className="p-4 rounded-xl border-2 border-green-500/50 bg-green-500/10">
                      <p className="text-white/60 text-sm mb-1">Correct Answer:</p>
                      <p className="text-xl font-heading text-green-300">{question.correctAnswer}</p>
                  </div>
              )}
          </div>
      );
  }

  const handleWordClick = (word: {val: string, id: number}, from: 'pool' | 'constructed') => {
    if (from === 'pool') {
      const newPool = wordPool.filter(w => w.id !== word.id);
      const newConstructed = [...constructed, word];
      setWordPool(newPool);
      setConstructed(newConstructed);
      onAnswer(newConstructed.map(w => w.val).join(' '));
    } else {
      const newConstructed = constructed.filter(w => w.id !== word.id);
      const newPool = [...wordPool, word]; 
      setConstructed(newConstructed);
      setWordPool(newPool);
      onAnswer(newConstructed.map(w => w.val).join(' '));
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="min-h-[60px] bg-white/5 border-2 border-dashed border-white/20 rounded-xl p-4 flex flex-wrap gap-2 items-center transition-colors hover:border-white/40">
        {constructed.length === 0 && <span className="text-white/30 italic">Click words below to build the sentence...</span>}
        {constructed.map((w) => (
          <button
            key={w.id}
            onClick={() => handleWordClick(w, 'constructed')}
            className="bg-cyan-500/20 text-cyan-100 border border-cyan-500/50 px-3 py-1 rounded-lg hover:bg-red-500/20 hover:border-red-500 hover:text-red-200 transition-all animate-in fade-in zoom-in duration-200"
          >
            {w.val}
          </button>
        ))}
      </div>
      
      <div className="flex flex-wrap gap-3 justify-center">
        {wordPool.map((w) => (
          <button
            key={w.id}
            onClick={() => handleWordClick(w, 'pool')}
            className="bg-white/10 hover:bg-white/20 text-white border border-white/20 px-4 py-2 rounded-lg shadow-sm transition-all active:scale-95"
          >
            {w.val}
          </button>
        ))}
      </div>
    </div>
  );
};

export const TaskContainer: React.FC<{ 
  questions: Question[], 
  type: TaskType, 
  answers: Record<string, string>, 
  setAnswer: (qid: string, val: string) => void,
  isReview?: boolean
}> = ({ questions, type, answers, setAnswer, isReview }) => {
  return (
    <div className="space-y-6">
      {(questions || []).map((q, idx) => (
        <GlassCard key={q.id} className="relative overflow-hidden group">
            {/* Number Badge */}
            <div className={`absolute -left-3 -top-3 w-12 h-12 rounded-br-2xl flex items-center justify-center font-bold text-xl transition-all
                ${isReview 
                    ? (answers[q.id] && q.correctAnswer && (answers[q.id] as string).toLowerCase().trim() === q.correctAnswer.toLowerCase() 
                        ? 'bg-green-500/20 text-green-400' 
                        : 'bg-red-500/20 text-red-400') 
                    : 'bg-white/5 text-white/20 group-hover:text-white/40 group-hover:bg-white/10'}`}>
                {idx + 1}
            </div>
            
            <div className="pl-6">
                {type === TaskType.RECONSTRUCTION ? (
                    <ReconstructionTask 
                        question={q} 
                        type={type} 
                        answer={answers[q.id]} 
                        onAnswer={(val) => setAnswer(q.id, val)} 
                        isReview={isReview}
                    />
                ) : (
                    <GapFillTask 
                        question={q} 
                        type={type} 
                        answer={answers[q.id]} 
                        onAnswer={(val) => setAnswer(q.id, val)} 
                        isReview={isReview}
                    />
                )}
            </div>
        </GlassCard>
      ))}
    </div>
  );
};
