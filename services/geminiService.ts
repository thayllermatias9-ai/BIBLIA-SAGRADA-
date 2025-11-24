import { GoogleGenAI, Type } from "@google/genai";

// Helper to get AI instance securely
const getAI = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API Key is missing");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateVerseExplanation = async (verse: string): Promise<string> => {
  const ai = getAI();
  if (!ai) return "Conecte-se à sabedoria divina configurando sua chave API.";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Explique o seguinte versículo bíblico de forma breve, espiritual e inspiradora, em português: "${verse}"`,
      config: {
        systemInstruction: "Você é um assistente bíblico sábio e gentil. Use uma linguagem elegante e reconfortante."
      }
    });
    return response.text || "Não foi possível obter a revelação no momento.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "O silêncio é uma resposta. Tente novamente mais tarde.";
  }
};

export const generateBibleContent = async (book: string, chapter: number): Promise<string> => {
  const ai = getAI();
  if (!ai) return `Texto de ${book} ${chapter} não disponível offline.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `TAREFA: Transcrever o texto sagrado completo.
LIVRO: ${book}
CAPÍTULO: ${chapter}
VERSÃO: Almeida (Domínio Público) - Texto fiel e histórico.

INSTRUÇÕES RIGOROSAS:
1. O texto deve ser COMPLETO, contendo TODOS os versículos do capítulo ${chapter} de ${book}.
2. NÃO faça resumos. NÃO pule versículos. NÃO use reticências (...).
3. Se o capítulo for longo (como Salmo 119 ou Números 7), use todo o espaço necessário para escrever todas as palavras.
4. Formatação Obrigatória:
   [Número do Versículo] [Texto Completo]
   
   Exemplo:
   1 No princípio criou Deus o céu e a terra.
   2 E a terra era sem forma e vazia; e havia trevas sobre a face do abismo...

5. VERIFICAÇÃO FINAL: Antes de responder, verifique se o último versículo do capítulo está presente.`,
      config: {
        // Maximum token limit to ensure no text is cut off even for the longest chapters
        maxOutputTokens: 8192, 
        temperature: 0.1, // Low temperature for high fidelity/reproducibility
      }
    });
    return response.text || "Texto indisponível no momento. Tente recarregar.";
  } catch (error) {
    console.error("Bible Fetch Error", error);
    return "Erro de conexão sagrada. Por favor, verifique sua internet e tente novamente.";
  }
};

export const generateDailyQuiz = async (difficulty: 'easy' | 'medium' | 'hard'): Promise<any[]> => {
  const ai = getAI();
  if (!ai) return [];

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Gere 3 perguntas de quiz bíblico nível ${difficulty} em português.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctIndex: { type: Type.INTEGER },
              explanation: { type: Type.STRING }
            },
            required: ["question", "options", "correctIndex", "explanation"]
          }
        }
      }
    });
    
    if (response.text) {
      return JSON.parse(response.text);
    }
    return [];
  } catch (error) {
    console.error("Quiz Gen Error:", error);
    return [];
  }
};