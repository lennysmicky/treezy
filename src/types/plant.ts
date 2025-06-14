
export interface TreeNote {
  id: string;
  text: string;
  createdAt: string; // ISO date string
}

export interface TreeImage {
  id: string;
  url: string; // URL to the image or data URI
  caption?: string;
  uploadedAt: string; // ISO date string
  dataAiHint?: string; // For AI-assisted image search
}

export enum HealthStatus {
  Healthy = "Healthy",
  RequiresAttention = "Requires Attention",
  Diseased = "Diseased",
  Unknown = "Unknown",
}

export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface Tree {
  id: string;
  name: string;
  species: string; // Could be an ID linking to a Species object
  plantedAt: string; // ISO date string YYYY-MM-DD
  location: Location;
  description?: string;
  healthStatus?: HealthStatus;
  images?: TreeImage[];
  notes?: TreeNote[];
  userId: string; // To associate with a user
  lastCheckedAt?: string; // ISO date string
}

export interface Species {
  id: string;
  commonName: string;
  scientificName: string;
  description?: string;
  imageUrl?: string;
  careTips?: {
    watering?: string;
    sunlight?: string;
    soil?: string;
    pruning?: string;
  };
}

export interface DiagnosisResult {
  potentialProblems: string;
  careTips: string;
}

export interface Report {
  id: string;
  treeId: string; 
  treeName?: string; 
  reportedByUserId: string; 
  reason: string; 
  status: 'pending' | 'investigating' | 'resolved' | 'rejected';
  createdAt: string; // ISO date string
  adminNotes?: string; 
}
