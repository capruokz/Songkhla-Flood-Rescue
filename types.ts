export enum PriorityLevel {
  CRITICAL = 'CRITICAL', // Life threatening
  HIGH = 'HIGH',         // Trapped, need food/water
  MEDIUM = 'MEDIUM',     // Property damage, safe for now
  LOW = 'LOW'            // Information only
}

export interface GeoCoordinates {
  latitude: number;
  longitude: number;
}

export interface RescueRequest {
  id: string;
  name: string;
  phone: string;
  address?: string;
  description: string;
  coordinates: GeoCoordinates | null;
  timestamp: number;
  // Fields enriched by Gemini
  aiPriority: PriorityLevel;
  aiSummary: string;
  aiNeeds: string[]; 
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
}

export interface AnalysisResult {
  priority: string;
  summary: string;
  needs: string[];
  safetyAdvice: string;
}