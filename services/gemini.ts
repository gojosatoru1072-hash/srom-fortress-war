import { GoogleGenAI, HarmCategory, HarmBlockThreshold } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY environment variable is not set");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateEditedImage = async (
  imageBase64: string,
  mimeType: string,
  prompt: string
): Promise<string> => {
  const ai = getClient();
  
  // Clean base64 string if it contains the data URL prefix
  const cleanBase64 = imageBase64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: cleanBase64,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        safetySettings: [
          { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
          { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
          { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
          { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
        ],
      },
    });

    const candidates = response.candidates;
    if (!candidates || candidates.length === 0) {
      // Attempt to inspect promptFeedback if available to give a better error
      const feedback = (response as any).promptFeedback;
      if (feedback && feedback.blockReason) {
         if (feedback.blockReason === 'PROHIBITED_CONTENT') {
             throw new Error(`Request blocked: The model detected prohibited content. This can happen with realistic human faces or sensitive topics. Try modifying the prompt to be less specific about "exact face" preservation.`);
         }
         throw new Error(`Request blocked by safety filters. Reason: ${feedback.blockReason}`);
      }
      throw new Error("The request was blocked by safety filters or the model failed to generate a response. Please try a different prompt or image.");
    }

    const candidate = candidates[0];

    // Check if generation stopped due to safety
    if (candidate.finishReason === 'SAFETY') {
      throw new Error("Image generation was blocked due to safety concerns. Try relaxing the prompt or using a different image.");
    }

    // Check if the content is empty or blocked
    if (!candidate.content || !candidate.content.parts || candidate.content.parts.length === 0) {
      if (candidate.finishReason) {
         throw new Error(`Generation stopped. Reason: ${candidate.finishReason}`);
      }
      throw new Error("No content generated.");
    }

    const parts = candidate.content.parts;

    // 1. Look for the image part first
    for (const part of parts) {
      if (part.inlineData && part.inlineData.data) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }

    // 2. If no image, looks for a text part (often contains refusal/explanation)
    const textParts = parts
      .filter(p => p.text)
      .map(p => p.text)
      .join(' ')
      .trim();
      
    if (textParts) {
      throw new Error(`Model Refusal: ${textParts}`);
    }

    throw new Error(`No image data found in the response (Finish Reason: ${candidate.finishReason || 'Unknown'}).`);
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to generate image.");
  }
};