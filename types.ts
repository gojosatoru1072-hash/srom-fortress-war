export interface GeneratedImage {
  imageUrl: string;
  timestamp: number;
}

export interface GenerationState {
  isLoading: boolean;
  error: string | null;
  generatedImage: GeneratedImage | null;
}

export enum AppMode {
  ENHANCE = 'ENHANCE',
  CUSTOM = 'CUSTOM'
}
