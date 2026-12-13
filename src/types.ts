/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

declare global {
  interface Window {
    ethereum?: any;
  }
}

export enum NodeType {
  CULTURE = 'Budaya',
  TOURISM = 'Wisata',
  HERITAGE = 'Heritage',
  MSME = 'UMKM',
  RELIGION = 'Religi',
  COMMUNITY = 'Komunitas',
}

export interface TraceabilityLog {
  id: string;
  timestamp: string;
  event: string;
  actor: string;
  hash: string;
}

export type CulturalRegion =
  // Ibukota Provinsi
  | 'Palembang'
  // 3 Kota Lainnya
  | 'Pagaralam'
  | 'Prabumulih'
  | 'Lubuklinggau'
  // 13 Kabupaten
  | 'Lahat'
  | 'Ogan Ilir'
  | 'Muara Enim'
  | 'PALI'
  | 'OKU'
  | 'OKU Selatan'
  | 'OKU Timur'
  | 'OKI'
  | 'Banyuasin'
  | 'Musi Banyuasin'
  | 'Musi Rawas'
  | 'Muratara'
  | 'Empat Lawang';

export interface UniversalNode {
  id: string;
  name: string;
  type: NodeType;
  region?: CulturalRegion;
  description: string;
  image: string;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  traceability: TraceabilityLog[];
  tags: string[];
}

export type AgentFeatureName =
  | 'integrity_lab'
  | 'ar_lens'
  | 'mint_sbt'
  | 'book_visit'
  | 'donate_stc'
  | 'musi_storyteller'
  | 'musi_planner'
  | 'prasasti_digital'
  | 'ai_vision'
  | 'songket_motif'
  | 'heritage_quiz'
  | 'stc_ecosystem'
  | 'stc_explorer'
  | 'glossary'
  | 'terms_of_service';

export interface AgentAction {
  type: 'FOCUS_REGION' | 'INSPECT_NODE' | 'OPEN_FEATURE' | 'SCROLL_SECTION' | 'CONNECT_WALLET';
  label: string;
  region?: CulturalRegion | 'All';
  nodeQuery?: string;
  feature?: AgentFeatureName;
  tab?: string;
  weather?: 'senja' | 'kabut' | 'hujan' | 'purnama';
  section?: 'hero' | 'expedition' | 'heritage-timeline' | 'explorer' | 'map' | 'traceability';
}

export interface AgentContext {
  selectedRegion: CulturalRegion;
  activeNode?: {
    id: string;
    name: string;
    region?: CulturalRegion;
    type: string;
  } | null;
  walletConnected: boolean;
  walletAddress?: string | null;
  isSepolia?: boolean;
  language: 'id' | 'palembang_alus';
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
  actions?: AgentAction[];
  isError?: boolean;
}

