import { AnalysisResponse } from '../types';

const API_URL = 'https://christiansardo-qaai-proj.hf.space/analisar/';

export const uploadAndAnalyzeCsv = async (file: File): Promise<AnalysisResponse> => {
  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      body: formData,
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Erro da API (${response.status}): ${errorText || response.statusText}`);
    }

    const data: AnalysisResponse = await response.json();
    return data;
  } catch (error) {
    console.error("Falha no envio", error);
    throw error;
  }
};