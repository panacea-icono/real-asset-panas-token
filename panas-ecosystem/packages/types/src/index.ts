// =============================================================================
// WALLET TYPES
// =============================================================================

export interface Wallet {
  id?: string;
  address: string;
  chainId: string;
  isConnected: boolean;
  provider: string;
  privateKey?: string;
  blockchain?: string;
  isActive?: boolean;
  createdAt?: Date;
}

export type WalletStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export interface TokenBalance {
  address: string;
  algorand: {
    algo: number;
    panas: number;
    vaser: number;
  };
  ton: {
    ton: number;
    kuchiuyas: number;
  };
  solana: {
    sol: number;
    usdc: number;
  };
  total_usd: number;
}

export interface Transaction {
  id?: string;
  hash: string;
  from_address: string;
  to_address: string;
  amount: number;
  token: string;
  blockchain: string;
  status: 'pending' | 'confirmed' | 'failed';
  createdAt?: Date;
}

// =============================================================================
// AI TYPES
// =============================================================================

export type AIModel = 'gpt-4' | 'gpt-3.5-turbo' | 'gpt-4-medical' | 'gpt-4-education' | 'stable-diffusion-xl' | 'dall-e-3';

export interface AIRequest {
  prompt: string;
  model: AIModel;
  maxTokens: number;
  temperature: number;
  stream?: boolean;
}

export interface AIResponse {
  id?: string;
  prompt: string;
  response: string;
  model: string;
  tokens_used?: number;
  created_at?: Date;
}

export interface AICreativeRequest {
  prompt: string;
  style: string;
  size: string;
  quality: string;
  model: string;
}

// =============================================================================
// AUTH TYPES
// =============================================================================

export interface User {
  id?: string;
  email: string;
  username: string;
  full_name: string;
  role: 'admin' | 'medico' | 'inversor' | 'usuario';
  is_active: boolean;
  email_verified: boolean;
  phone?: string;
  bio?: string;
  avatar_url?: string;
  created_at?: Date;
}

export type AuthStatus = 'unauthenticated' | 'authenticated' | 'loading' | 'error';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  username: string;
  full_name: string;
  password: string;
  role?: string;
}

export interface Token {
  access_token: string;
  token_type: string;
  user?: User;
}

// =============================================================================
// CALLBACK TYPES
// =============================================================================

export type CallbackType = 
  | 'wallet_connect'
  | 'wallet_disconnect'
  | 'network_change'
  | 'transaction_complete'
  | 'transaction_error'
  | 'ai_text_generated'
  | 'ai_image_generated'
  | 'ai_error'
  | 'ai_progress'
  | 'auth_login_success'
  | 'auth_logout'
  | 'auth_error'
  | 'auth_token_expired'
  | 'payment_success'
  | 'payment_failed'
  | 'payment_pending'
  | 'payment_cancelled'
  | 'notification_received'
  | 'notification_read'
  | 'notification_deleted';

export interface CallbackData {
  [key: string]: any;
}

export type CallbackHandler = (data: CallbackData) => void;

// =============================================================================
// API TYPES
// =============================================================================

export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T = any> {
  items: T[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

// =============================================================================
// WEBHOOK TYPES
// =============================================================================

export interface WebhookEvent {
  id?: string;
  source: string;
  event_type: string;
  data: any;
  processed: boolean;
  created_at?: Date;
}

export interface WebhookEventSchema {
  id: string;
  source: string;
  event_type: string;
  data: any;
  processed: boolean;
  created_at: Date;
}

// =============================================================================
// BLOCKCHAIN TYPES
// =============================================================================

export interface BlockchainConfig {
  name: string;
  chainId: string;
  rpcUrl: string;
  explorerUrl: string;
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
}

export interface TokenInfo {
  symbol: string;
  name: string;
  blockchain: string;
  contract_address: string;
  decimals: number;
  price_usd: number;
}

// =============================================================================
// NOTIFICATION TYPES
// =============================================================================

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  created_at: Date;
}

// =============================================================================
// PAYMENT TYPES
// =============================================================================

export interface Payment {
  id: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  transaction_id?: string;
  created_at: Date;
}

// =============================================================================
// MEDICAL TYPES
// =============================================================================

export interface MedicalRecord {
  id: string;
  patient_id: string;
  doctor_id: string;
  symptoms: string[];
  diagnosis: string;
  treatment: string;
  created_at: Date;
}

export interface MedicalAdvice {
  id: string;
  user_id: string;
  symptoms: string[];
  advice: string;
  confidence: number;
  created_at: Date;
}

// =============================================================================
// EDUCATIONAL TYPES
// =============================================================================

export interface Course {
  id: string;
  title: string;
  description: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  duration: number; // in minutes
  price: number;
  created_at: Date;
}

export interface Lesson {
  id: string;
  course_id: string;
  title: string;
  content: string;
  order: number;
  created_at: Date;
}

// =============================================================================
// NFT TYPES
// =============================================================================

export interface NFT {
  id: string;
  token_id: string;
  name: string;
  description: string;
  image_url: string;
  blockchain: string;
  contract_address: string;
  owner: string;
  price?: number;
  created_at: Date;
}

export interface NFTCollection {
  id: string;
  name: string;
  description: string;
  image_url: string;
  blockchain: string;
  contract_address: string;
  total_supply: number;
  created_at: Date;
}

// =============================================================================
// UTILITY TYPES
// =============================================================================

export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface PaginationParams {
  page: number;
  per_page: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface FilterParams {
  [key: string]: any;
}

export interface SearchParams {
  query: string;
  filters?: FilterParams;
  pagination?: PaginationParams;
}

// =============================================================================
// CONFIG TYPES
// =============================================================================

export interface AppConfig {
  apiUrl: string;
  wsUrl: string;
  blockchain: {
    algorand: BlockchainConfig;
    ton: BlockchainConfig;
    solana: BlockchainConfig;
  };
  features: {
    ai: boolean;
    blockchain: boolean;
    payments: boolean;
    telemedicine: boolean;
    education: boolean;
  };
}

// =============================================================================
// ERROR TYPES
// =============================================================================

export interface AppError {
  code: string;
  message: string;
  details?: any;
  timestamp: Date;
}

export class PanasError extends Error {
  public code: string;
  public details?: any;
  public timestamp: Date;

  constructor(code: string, message: string, details?: any) {
    super(message);
    this.name = 'PanasError';
    this.code = code;
    this.details = details;
    this.timestamp = new Date();
  }
}
