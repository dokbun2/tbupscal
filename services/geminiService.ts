import { GoogleGenAI, Modality } from "@google/genai";

export const enhanceImage = async (
  base64ImageData: string,
  mimeType: string,
  scaleRatio: string,
  apiKey: string
): Promise<string> => {
  if (!apiKey) {
    throw new Error("API 키가 제공되지 않았습니다.");
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    const model = 'gemini-2.5-flash-image';
    const prompt = `이 이미지를 ${scaleRatio} 비율로 업스케일링 해주세요. 선명도, 해상도 및 전반적인 품질을 향상시켜주세요. 노이즈, 블러 또는 압축 아티팩트를 수정해주세요. 최종 이미지가 고해상도 사진처럼 보이게 만들어주세요.`;

    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64ImageData,
              mimeType: mimeType,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const candidate = response.candidates?.[0];

    // Check if a candidate was returned and has content
    if (candidate && candidate.content && candidate.content.parts) {
      // Find the part that contains image data
      for (const part of candidate.content.parts) {
        if (part.inlineData) {
          return part.inlineData.data;
        }
      }
    }
    
    // If no image data is found, provide a more detailed error based on API feedback
    let errorMessage = "API 응답에서 이미지 데이터를 찾을 수 없습니다.";
    if (candidate?.finishReason && candidate.finishReason !== 'STOP') {
      errorMessage = `이미지 생성이 중단되었습니다. 이유: ${candidate.finishReason}. 안전 설정 또는 부적절한 콘텐츠 때문일 수 있습니다.`;
    } else if (response.promptFeedback?.blockReason) {
       errorMessage = `요청이 차단되었습니다. 이유: ${response.promptFeedback.blockReason}.`;
    } else if (!candidate) {
       errorMessage = "API에서 응답이 없거나 유효한 결과 후보를 반환하지 않았습니다.";
    }
    
    throw new Error(errorMessage);

  } catch (error) {
    console.error("Gemini API로 이미지 향상 중 오류 발생:", error);
    if (error instanceof Error) {
      if (error.message.includes('API key not valid')) {
         throw new Error("유효하지 않은 API 키입니다. 키를 확인하고 다시 시도해주세요.");
      }
      // Pass the original error message for more context
      throw new Error(`이미지 향상에 실패했습니다: ${error.message}`);
    }
    // Fallback for non-Error objects
    throw new Error("알 수 없는 오류로 이미지 향상에 실패했습니다.");
  }
};