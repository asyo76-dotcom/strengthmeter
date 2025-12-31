"use client";

import { useState } from "react";

interface Strength {
  rank: number;
  nameEn: string;
  nameHe: string;
  domain: string;
  domainHe: string;
  description: string;
  developmentIdeas: string[];
}

interface AnalysisResult {
  strengths: Strength[];
  rawExtraction?: string;
}

const DOMAIN_COLORS: Record<string, string> = {
  Executing: "bg-purple-500",
  Influencing: "bg-orange-500",
  "Relationship Building": "bg-blue-500",
  "Strategic Thinking": "bg-green-500",
};

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expandedStrength, setExpandedStrength] = useState<number | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.type === "application/pdf") {
      setFile(selectedFile);
      setError(null);
      setResult(null);
    } else {
      setError("אנא בחר קובץ PDF בלבד");
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;

    setIsLoading(true);
    setError(null);

    try {
      const base64 = await fileToBase64(file);

      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pdf: base64 }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "שגיאה בניתוח הקובץ");
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "שגיאה לא צפויה");
    } finally {
      setIsLoading(false);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64 = reader.result as string;
        resolve(base64.split(",")[1]);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-6 py-6">
          <h1 className="text-3xl font-bold text-slate-800">מד-כוחה</h1>
          <p className="text-slate-600 mt-1">גלה את החוזקות שלך ופתח אותן</p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        {/* Upload Section */}
        <section className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <h2 className="text-xl font-semibold text-slate-800 mb-4">
            העלאת דוח CliftonStrengths
          </h2>
          <p className="text-slate-600 mb-6">
            העלה את קובץ ה-PDF של תוצאות Gallup StrengthsFinder שלך ונזהה את 5
            החוזקות המובילות
          </p>

          <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:border-blue-400 transition-colors">
            <input
              type="file"
              accept=".pdf"
              onChange={handleFileChange}
              className="hidden"
              id="pdf-upload"
            />
            <label
              htmlFor="pdf-upload"
              className="cursor-pointer flex flex-col items-center"
            >
              <svg
                className="w-12 h-12 text-slate-400 mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
              <span className="text-slate-600">
                {file ? file.name : "לחץ לבחירת קובץ PDF"}
              </span>
            </label>
          </div>

          {file && (
            <button
              onClick={handleAnalyze}
              disabled={isLoading}
              className="mt-6 w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-3 px-6 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <svg
                    className="animate-spin h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  מנתח את החוזקות...
                </>
              ) : (
                "נתח את החוזקות שלי"
              )}
            </button>
          )}

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
              {error}
            </div>
          )}
        </section>

        {/* Results Section */}
        {result && (
          <section className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800">
              5 החוזקות המובילות שלך
            </h2>

            {result.strengths.map((strength, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl shadow-lg overflow-hidden"
              >
                {/* Strength Header */}
                <div
                  className="p-6 cursor-pointer hover:bg-slate-50 transition-colors"
                  onClick={() =>
                    setExpandedStrength(
                      expandedStrength === index ? null : index
                    )
                  }
                >
                  <div className="flex items-center gap-4">
                    <div className="flex-shrink-0 w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-2xl font-bold text-slate-600">
                      {strength.rank}
                    </div>
                    <div className="flex-grow">
                      <h3 className="text-xl font-bold text-slate-800">
                        {strength.nameHe}
                      </h3>
                      <p className="text-slate-500 text-sm">{strength.nameEn}</p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-white text-sm ${
                        DOMAIN_COLORS[strength.domain] || "bg-gray-500"
                      }`}
                    >
                      {strength.domainHe}
                    </span>
                    <svg
                      className={`w-6 h-6 text-slate-400 transition-transform ${
                        expandedStrength === index ? "rotate-180" : ""
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                </div>

                {/* Expanded Content */}
                {expandedStrength === index && (
                  <div className="px-6 pb-6 border-t border-slate-100">
                    <div className="pt-6">
                      <h4 className="font-semibold text-slate-700 mb-2">
                        הסבר על החוזקה
                      </h4>
                      <p className="text-slate-600 leading-relaxed">
                        {strength.description}
                      </p>
                    </div>

                    {strength.developmentIdeas &&
                      strength.developmentIdeas.length > 0 && (
                        <div className="mt-6">
                          <h4 className="font-semibold text-slate-700 mb-3">
                            רעיונות לפיתוח החוזקה
                          </h4>
                          <ul className="space-y-2">
                            {strength.developmentIdeas.map((idea, i) => (
                              <li
                                key={i}
                                className="flex items-start gap-2 text-slate-600"
                              >
                                <span className="text-green-500 mt-1">✓</span>
                                <span>{idea}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                  </div>
                )}
              </div>
            ))}
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 py-6 text-center text-slate-500 text-sm">
        <p>מד-כוחה - כלי לפיתוח חוזקות למורים בבית</p>
      </footer>
    </div>
  );
}
