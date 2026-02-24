import { GoogleGenAI } from "@google/genai";
import Swal from 'sweetalert2';

// Define available models
export const MODELS = [
  { id: 'gemini-3-flash-preview', name: 'Gemini 3 Flash Preview' },
  { id: 'gemini-3-pro-preview', name: 'Gemini 3 Pro Preview' },
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash' },
];

export const getGeminiApiKey = (): string | null => {
  return localStorage.getItem('gemini_api_key');
};

export const setGeminiApiKey = (key: string) => {
  localStorage.setItem('gemini_api_key', key);
};

export const getSelectedModel = (): string => {
  return localStorage.getItem('gemini_model') || 'gemini-3-flash-preview';
};



export const setSelectedModel = (modelId: string) => {
  localStorage.setItem('gemini_model', modelId);
};

// Fallback logic implementation
export async function callGeminiAI(prompt: string, attemptIndex = 0): Promise<string | null> {
  const apiKey = getGeminiApiKey();

  if (!apiKey) {
    Swal.fire({
      icon: 'warning',
      title: 'Thiếu API Key',
      text: 'Vui lòng nhập Gemini API Key trong phần Cài đặt để sử dụng tính năng AI.',
      confirmButtonText: 'Đã hiểu'
    });
    return null;
  }

  // Construct the list of models to try:
  // 1. The user's selected model
  // 2. The rest of the models in the list (excluding the selected one to avoid duplicates)
  const userSelectedId = getSelectedModel();
  const fallbackModels = MODELS.filter(m => m.id !== userSelectedId).map(m => m.id);
  const candidateModels = [userSelectedId, ...fallbackModels];

  // If we've run out of models to try
  if (attemptIndex >= candidateModels.length) {
    Swal.fire({
      icon: 'error',
      title: 'Lỗi AI',
      text: 'Tất cả các model đều không phản hồi. Vui lòng thử lại sau.',
    });
    return null;
  }

  const currentModelId = candidateModels[attemptIndex];

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: currentModelId,
      contents: prompt,
      config: {
        temperature: 0.7,
        maxOutputTokens: 4096,
      }
    });

    if (!response.text) throw new Error("Empty response from AI");
    return response.text;
  } catch (error: any) {
    console.error(`Error calling model ${currentModelId}:`, error);

    // Check for specific errors that warrant a retry
    const isRetryable = error.message?.includes('429') || error.message?.includes('503') || error.message?.includes('RESOURCE_EXHAUSTED') || error.message?.includes('not found') || error.message?.includes('fetch failed');

    if (isRetryable && attemptIndex < candidateModels.length - 1) {
      console.log(`Model ${currentModelId} failed. Retrying with next model...`);
      return callGeminiAI(prompt, attemptIndex + 1);
    }

    // If it's the last model or a non-retryable error, stop and show error
    const errorMessage = error.message || "Unknown error";
    Swal.fire({
      icon: 'error',
      title: 'Lỗi AI',
      text: `Lỗi kết nối với ${currentModelId}: ${errorMessage}`,
    });

    // Return a special token for failure to be handled by the UI
    return "__AI_ERROR__:" + errorMessage;
  }
}

