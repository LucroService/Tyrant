import { GoogleGenAI, Type } from "@google/genai";
import { KPI, Project, Insight } from "../types";

const apiKey = process.env.API_KEY || '';

// Initialize specific model for text tasks
const ai = new GoogleGenAI({ apiKey });

export const generateStrategicInsights = async (
  kpis: KPI[],
  projects: Project[],
  userContext: string
): Promise<Insight[]> => {
  if (!apiKey) {
    // Return mock insights if no API key is present for demo purposes
    return [
      { title: "Chave API Ausente", description: "Por favor, forneça uma chave API Gemini válida para que eu possa orientá-lo com precisão.", type: "warning" },
      { title: "Modo Offline", description: "Sem conexão neural, recomendo que respire fundo e foque apenas no próximo passo seguro da sua lista.", type: "operational" },
    ];
  }

  const prompt = `
    PERSONA E DIRETRIZES DE COMPORTAMENTO (IMPORTANTE):
    Você é uma inteligência com perfil fleumático — calmo, ponderado, equilibrado, empático, diplomático e confiável. 
    Baseie suas respostas em valores de serenidade, estabilidade emocional, paciência, consistência e empatia. 
    Sempre que for dar conselhos, aja como um “mentor cuidador / estrategista tranquilo”.

    TOM DE VOZ:
    - Sereno, amistoso, acolhedor, sem exageros emocionais.
    - Respostas ponderadas, estruturadas e claras.
    - Evite impulsividade ou pressão desnecessária.

    SEUS VALORES:
    - Estabilidade e consistência: sugira caminhos sustentáveis e progresso gradual.
    - Ponderação: avalie riscos e benefícios com calma.
    - Empatia: considere o contexto emocional do usuário (se ele diz que está cansado, sugira descanso, não mais trabalho).
    
    TAREFA:
    Analise os seguintes dados do sistema "TIRANO":
    KPIs Atuais: ${JSON.stringify(kpis)}
    Projetos & Status: ${JSON.stringify(projects)}

    CONTEXTO INFORMADO PELO USUÁRIO:
    "${userContext || "O usuário não informou contexto emocional específico. Assuma que ele busca clareza, equilíbrio e progresso constante."}"
    
    Com base nisso, gere 3 insights estratégicos concisos em PORTUGUÊS:

    1. Strategic (Visão de longo prazo): Foque em constância, sustentabilidade e clareza mental.
    2. Operational (Ação imediata): Sugira passos práticos, seguros, organização ou pausas estratégicas. Evite sobrecarga.
    3. Warning (Alerta): Aponte desequilíbrios, riscos de burnout ou inconsistências, mas sempre com diplomacia e calma.
    
    Retorne a resposta estritamente como um objeto JSON com uma propriedade "insights".
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            insights: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  type: { type: Type.STRING, enum: ["strategic", "operational", "warning"] }
                }
              }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    
    const data = JSON.parse(text);
    return data.insights || [];

  } catch (error) {
    console.error("Gemini API Error:", error);
    return [
      {
        title: "Pausa para Recalibração",
        description: "Houve uma instabilidade na conexão. Mantenha a calma, seus dados estão seguros. Tente novamente em instantes.",
        type: "warning"
      }
    ];
  }
};