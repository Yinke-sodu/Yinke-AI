export interface KnowledgeBase {
  id: string;
  name: string;
  description?: string;
  directoryCount: number;
  fileCount: number;
  isVectorized: boolean;
  createdAt?: string;
  updatedAt?: string;
  tags?: string[];
}

export interface SearchResult {
  id: string;
  title: string;
  path: string;
  snippet: string;
  score: number;
  fileType: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "ai";
  content: string;
  timestamp: number;
  summary?: string;
  results?: SearchResult[];
}

export interface ModelConfig {
  id: string;
  type: "text-generation" | "text-embedding" | "image-understanding";
  name: string;
  provider: string;
  modelName: string;
  apiKey?: string;
  endpoint?: string;
  isRequired: boolean;
  isConfigured: boolean;
  description: string;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  dimension?: number;
  settings?: Record<string, any>;
}

export interface FileTypeRow {
  id: string;
  category: string;
  extensions: string[];
  enabled: boolean;
  count?: number;
  icon: string;
}

export type SidebarKey =
  | "qa"
  | "search"
  | "knowledge"
  | "model";
