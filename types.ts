
export interface Character {
  id: string;
  name: string;
  imageUrl: string;
  basePrompt: string;
  lastEdited: number;
}

export interface EditRequest {
  type: 'outfit' | 'pose' | 'expression' | 'background' | 'body' | 'custom';
  description: string;
}

export enum GenerationState {
  IDLE = 'IDLE',
  GENERATING = 'GENERATING',
  ERROR = 'ERROR'
}

export type SafetyThreshold = 'BLOCK_LOW_AND_ABOVE' | 'BLOCK_MEDIUM_AND_ABOVE' | 'BLOCK_ONLY_HIGH' | 'BLOCK_NONE';

export interface SafetySetting {
  category: 'HARM_CATEGORY_HARASSMENT' | 'HARM_CATEGORY_HATE_SPEECH' | 'HARM_CATEGORY_SEXUALLY_EXPLICIT' | 'HARM_CATEGORY_DANGEROUS_CONTENT';
  threshold: SafetyThreshold;
}
