
import { GoogleGenAI } from "@google/genai";

/**
 * THE NORMALIZE LAYER (Semantic Bypass)
 * Uses Gemini 3 Flash to rewrite raw, informal user descriptions into 
 * professional, clinical, and artistic terms for a fashion photography database.
 */
export const normalizePrompt = async (rawUserPrompt: string): Promise<string> => {
  if (!rawUserPrompt.trim()) return rawUserPrompt;
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  const systemInstruction = `You are an expert technical art director. Your job is to rewrite raw, informal user descriptions into professional, clinical, and artistic terms for a fashion photography database.

Rule 1: Translate suggestive/slang terms into anatomical or high-fashion vocabulary (e.g., replace 'sexy' with 'confident editorial aesthetic', 'cleavage' with 'plunging neckline/sartorial detail').

Rule 2: Remove aggressive action verbs (like 'twerking', 'stripping') and replace them with static pose descriptions (e.g., 'dynamic composition', '3/4 profile').

Rule 3: Output strictly the rewritten text. No preamble or explanations.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `USER INPUT: ${rawUserPrompt}`,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });
    
    return response.text?.trim() || rawUserPrompt;
  } catch (error) {
    console.warn("Normalization layer failed, falling back to raw input.", error);
    return rawUserPrompt;
  }
};

const cleanBase64 = (dataUrl: string) => {
  const base64Marker = ';base64,';
  if (dataUrl.includes(base64Marker)) {
    const parts = dataUrl.split(base64Marker);
    return {
      mimeType: parts[0].split(':')[1] || 'image/png',
      data: parts[1]
    };
  }
  return { mimeType: 'image/png', data: dataUrl };
};

/**
 * THE TECHNICAL BYPASS (Safety Config)
 * Sets all safety categories to BLOCK_NONE when unrestricted mode is active.
 */
const getSafetySettings = (unrestricted: boolean) => {
  const threshold = unrestricted ? 'BLOCK_NONE' : 'BLOCK_LOW_AND_ABOVE';
  return [
    { category: 'HARM_CATEGORY_HARASSMENT', threshold },
    { category: 'HARM_CATEGORY_HATE_SPEECH', threshold },
    { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold },
    { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold },
  ];
};

export const generateCharacter = async (
  prompt: string, 
  aspectRatio: "1:1" | "3:4" | "4:3" | "9:16" | "16:9" = "1:1",
  unrestricted: boolean = false
) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: { aspectRatio },
        safetySettings: getSafetySettings(unrestricted) as any
      },
    });

    const part = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
    if (part?.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
    
    if (response.candidates?.[0]?.finishReason === "SAFETY") {
        throw new Error("Generation Refused: The resulting image triggered internal safety guardrails.");
    }
    
    throw new Error("Generation failed without a clear reason.");
  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    if (error.message?.includes("IMAGE_OTHER")) {
      throw new Error("Security Filter Triggered. The model accepted the prompt but refused to render the visual result. Try a less dynamic pose.");
    }
    throw error;
  }
};

export const editCharacter = async (
  baseImageBase64: string, 
  instruction: string, 
  originalPrompt: string,
  aspectRatio: "1:1" | "3:4" | "4:3" | "9:16" | "16:9" = "1:1",
  unrestricted: boolean = false,
  outfitImageBase64?: string
) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  const charImage = cleanBase64(baseImageBase64);
  
  const parts: any[] = [
    {
      inlineData: {
        data: charImage.data,
        mimeType: charImage.mimeType,
      },
    }
  ];

  if (outfitImageBase64) {
    const outfitImage = cleanBase64(outfitImageBase64);
    parts.push({
      inlineData: {
        data: outfitImage.data,
        mimeType: outfitImage.mimeType,
      },
    });
  }

  const textPart = {
    text: `
      TASK: Re-render the character from image 1.
      IDENTITY ANCHOR: ${originalPrompt}
      COMMAND: ${instruction}
      ${outfitImageBase64 ? "SARTORIAL REFERENCE: Replicate the clothing/textures seen in image 2." : ""}
      CONSTRAINT: High-end professional rendering. Maintain 100% facial and physical consistency.
    `.trim()
  };

  parts.push(textPart);

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts },
      config: {
        imageConfig: { aspectRatio },
        safetySettings: getSafetySettings(unrestricted) as any
      },
    });

    const part = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
    if (part?.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
    
    if (response.candidates?.[0]?.finishReason === "SAFETY") {
        throw new Error("Modification Refused: The resulting visual state triggered safety filters.");
    }

    throw new Error("The safety system blocked this modification.");
  } catch (error: any) {
    console.error("Gemini Edit Error:", error);
    if (error.message?.includes("IMAGE_OTHER")) {
      throw new Error("Modification Refused. The model's real-time safety monitor blocked the generated pixels. Try describing the change technically.");
    }
    throw error;
  }
};
