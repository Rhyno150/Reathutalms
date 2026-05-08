import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, RotateCw, Trophy, AlertCircle } from "lucide-react";

export default function LessonQuiz({ questions, onComplete, isCompleted }) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  if (!questions || questions.length === 0) {
    return (
      <div className="text-center py-16 text-slate-400">
        <AlertCircle className="w-10 h-10 mx-auto mb-3 opacity-40" />
        <p>No quiz questions available.</p>
      </div>
    );
  }

  const handleSelect = (qIndex, optIndex) => {
    if (submitted) return;
    setAnswers(prev => ({ ...prev, [qIndex]: optIndex }));
  };

  const correct = submitted
    ? questions.filter((q, i) => answers[i] === q.correct_index).length
    : 0;
  const score = submitted ? Math.round((correct / questions.length) * 100) : null;
  const passed = score >= 70;

  const handleSubmit = () => {
    setSubmitted(true);
    const c = questions.filter((q, i) => answers[i] === q.correct_index).length;
    const s = Math.round((c / questions.length) * 100);
    if (s >= 70 && !isCompleted) onComplete();
  };

  const handleRetry = () => {
    setAnswers({});
    setSubmitted(false);
  };

  const answeredCount = Object.keys(answers).length;

  return (
    <div className="space-y-6">
      {/* Score Banner */}
      {submitted && (
        <div className={`rounded-2xl p-6 flex items-center gap-5 ${passed ? "bg-emerald-50 border border-emerald-200" : "bg-red-50 border border-red-200"}`}>
          <div className={`w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0 ${passed ? "bg-emerald-100" : "bg-red-100"}`}>
            {passed
              ? <Trophy className="w-7 h-7 text-emerald-600" />
              : <XCircle className="w-7 h-7 text-red-500" />}
          </div>
          <div>
            <p className={`text-2xl font-bold ${passed ? "text-emerald-700" : "text-red-700"}`}>{score}%</p>
            <p className={`text-sm mt-0.5 ${passed ? "text-emerald-600" : "text-red-500"}`}>
              {passed
                ? `You passed! ${correct} out of ${questions.length} correct.`
                : `You need 70% to pass. ${correct} out of ${questions.length} correct. Try again!`}
            </p>
          </div>
        </div>
      )}

      {/* Progress bar */}
      {!submitted && (
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <span>{answeredCount} / {questions.length} answered</span>
          <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all"
              style={{ width: `${(answeredCount / questions.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Questions */}
      {questions.map((q, qIndex) => (
        <div key={qIndex} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-start gap-3">
            <span className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 text-sm font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
              {qIndex + 1}
            </span>
            <p className="font-medium text-slate-900 leading-relaxed">{q.question}</p>
          </div>
          <div className="px-6 py-4 space-y-2.5">
            {q.options?.map((opt, oIndex) => {
              const isSelected = answers[qIndex] === oIndex;
              const isCorrect = submitted && oIndex === q.correct_index;
              const isWrong = submitted && isSelected && oIndex !== q.correct_index;
              const isDimmed = submitted && !isCorrect && !isWrong;

              return (
                <button
                  key={oIndex}
                  onClick={() => handleSelect(qIndex, oIndex)}
                  disabled={submitted}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border-2 text-sm transition-all flex items-center gap-3 font-medium
                    ${isCorrect ? "border-emerald-400 bg-emerald-50 text-emerald-800" : ""}
                    ${isWrong ? "border-red-400 bg-red-50 text-red-800" : ""}
                    ${!submitted && isSelected ? "border-blue-500 bg-blue-50 text-blue-800" : ""}
                    ${!submitted && !isSelected ? "border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 text-slate-700" : ""}
                    ${isDimmed ? "border-slate-100 text-slate-400 bg-slate-50" : ""}
                  `}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0
                    ${isCorrect ? "border-emerald-500 bg-emerald-500" : ""}
                    ${isWrong ? "border-red-500 bg-red-500" : ""}
                    ${!submitted && isSelected ? "border-blue-500 bg-blue-500" : ""}
                    ${(!submitted && !isSelected) || isDimmed ? "border-slate-300" : ""}
                  `}>
                    {isCorrect && <CheckCircle2 className="w-3 h-3 text-white" />}
                    {isWrong && <XCircle className="w-3 h-3 text-white" />}
                    {!submitted && isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                  </div>
                  <span className="flex-1">{opt}</span>
                  {isCorrect && <span className="text-xs text-emerald-600 font-semibold">Correct</span>}
                  {isWrong && <span className="text-xs text-red-500 font-semibold">Wrong</span>}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        {!submitted ? (
          <Button
            className="bg-blue-600 hover:bg-blue-700 h-11 px-8 text-base rounded-xl"
            onClick={handleSubmit}
            disabled={answeredCount !== questions.length}
          >
            Submit Quiz
          </Button>
        ) : !passed ? (
          <Button onClick={handleRetry} variant="outline" className="h-11 px-8 rounded-xl">
            <RotateCw className="w-4 h-4 mr-2" /> Try Again
          </Button>
        ) : null}
      </div>
    </div>
  );
}