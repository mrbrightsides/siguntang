/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Navbar } from './components/Navbar';
import { NodeCard } from './components/NodeCard';
import { STCDashboard } from './components/STCDashboard';
import { AIGuide } from './components/AIGuide';
import { 
  PALEMBANG_NODES, 
  ALL_CULTURAL_NODES, 
  REGIONAL_INFO, 
  CAPITAL_CITY_ID, 
  OTHER_CITIES_REGIONS, 
  REGENCIES_REGIONS,
  ALL_SUMSEL_REGIONS,
  findPalembangNode 
} from './constants';
import { UniversalNode, NodeType, CulturalRegion, AgentAction, AgentContext } from './types';
import { HeritageMap } from './components/HeritageMap';
import { TraceabilityHub } from './components/TraceabilityHub';
import { STCExplorerModal } from './components/STCExplorerModal';
import { LegalModal, LegalTab } from './components/LegalModal';
import { STCEcosystemModal } from './components/STCEcosystemModal';
import { MusiCruiseDiorama } from './components/MusiCruiseDiorama';
import { MintSBTModal } from './components/MintSBTModal';
import { DonationModal } from './components/DonationModal';
import { BookingModal } from './components/BookingModal';
import { AIVisionInspectorModal } from './components/AIVisionInspectorModal';
import { MusiStorytellerModal } from './components/MusiStorytellerModal';
import { MusiPlannerModal } from './components/MusiPlannerModal';
import { PrasastiDigitalModal } from './components/PrasastiDigitalModal';
import { GlossaryModal } from './components/GlossaryModal';
import { HeritageTimelineSection } from './components/HeritageTimelineSection';
import { SongketMotifModal } from './components/SongketMotifModal';
import { HeritageQuizModal } from './components/HeritageQuizModal';
import { ARHeritageViewerModal } from './components/ARHeritageViewerModal';
import { TermsOfServiceModal } from './components/TermsOfServiceModal';
import { STCIntegrityLabModal } from './components/STCIntegrityLabModal';
import { useLanguage } from './context/LanguageContext';
import { MusiWeatherType } from './services/musiAudioEngine';
import { synthesizeNodeAudioStory } from './services/geminiStorytellerService';
import { connectWallet, WalletState, recordTraceabilityTransaction } from './services/blockchainService';
import { SEPOLIA_CONFIG } from './contractData';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Shield, Sparkles, ChevronRight, Globe, Database, ArrowUpRight, Map as MapIcon, X, Calendar, Wallet as DonationIcon, Download, Compass, Layers, Lock, BookOpen, Scroll, Award, Camera, Volume2, VolumeX, Loader2, AlertCircle } from 'lucide-react';
import { cn } from './lib/utils';

export default function App() {
  const { t, language } = useLanguage();
  const [selectedNode, setSelectedNode] = useState<UniversalNode | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<CulturalRegion>('Palembang');
  const [activeTab, setActiveTab] = useState<NodeType | 'All'>('All');
  const [showSTC, setShowSTC] = useState<UniversalNode | null>(null);
  const [wallet, setWallet] = useState<WalletState | null>(null);
  const [txLoading, setTxLoading] = useState(false);
  const [isExplorerOpen, setIsExplorerOpen] = useState(false);
  const [isSTCEcosystemOpen, setIsSTCEcosystemOpen] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState<LegalTab | null>(null);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [isMintSBTOpen, setIsMintSBTOpen] = useState(false);
  const [mintTargetNode, setMintTargetNode] = useState<UniversalNode | null>(null);
  const [isDonationOpen, setIsDonationOpen] = useState(false);
  const [donationTargetNode, setDonationTargetNode] = useState<UniversalNode | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [bookingTargetNode, setBookingTargetNode] = useState<UniversalNode | null>(null);
  const [isAIVisionOpen, setIsAIVisionOpen] = useState(false);
  const [isStorytellerOpen, setIsStorytellerOpen] = useState(false);
  const [storytellerWeather, setStorytellerWeather] = useState<MusiWeatherType>('senja');
  const [isPlannerOpen, setIsPlannerOpen] = useState(false);
  const [isPrasastiOpen, setIsPrasastiOpen] = useState(false);
  const [isGlossaryOpen, setIsGlossaryOpen] = useState(false);
  const [glossaryCategory, setGlossaryCategory] = useState<'all' | 'blockchain' | 'culture'>('all');
  const [isSongketModalOpen, setIsSongketModalOpen] = useState(false);
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
  const [isARViewerOpen, setIsARViewerOpen] = useState(false);
  const [arTargetNode, setArTargetNode] = useState<UniversalNode | null>(null);
  const [isIntegrityLabOpen, setIsIntegrityLabOpen] = useState(false);
  const [integrityLabTab, setIntegrityLabTab] = useState<'narrative' | 'msme' | 'visual' | 'sandbox'>('narrative');

  // Node Audio Story state (Gemini Neural TTS WAV)
  const [nodeAudioLoading, setNodeAudioLoading] = useState<'play' | 'download' | null>(null);
  const [nodeAudioPlaying, setNodeAudioPlaying] = useState(false);
  const [nodeAudioError, setNodeAudioError] = useState<string | null>(null);
  const nodeAudioCacheRef = useRef<
    Record<string, { audioUrl: string; filename: string; voiceName: string }>
  >({});
  const nodeAudioElRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (nodeAudioElRef.current) {
      nodeAudioElRef.current.pause();
      nodeAudioElRef.current.currentTime = 0;
      nodeAudioElRef.current = null;
    }
    setNodeAudioPlaying(false);
    setNodeAudioError(null);
  }, [selectedNode?.id]);

  useEffect(() => {
    const cache = nodeAudioCacheRef.current;
    return () => {
      if (nodeAudioElRef.current) {
        nodeAudioElRef.current.pause();
        nodeAudioElRef.current = null;
      }
      Object.values(cache).forEach((entry) => URL.revokeObjectURL(entry.audioUrl));
    };
  }, []);

  // Direct URL Hash listener for #/terms or #/tos
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash === '#/terms' || hash === '#/tos' || hash === '#/terms-of-service') {
        setIsTermsOpen(true);
      }
    };
    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  useEffect(() => {
    if (typeof window.ethereum !== 'undefined') {
      const handleChainChanged = (chainIdHex: string) => {
        const chainId = parseInt(chainIdHex, 16);
        setWallet(prev => prev ? {
          ...prev,
          chainId,
          isSepolia: chainId === SEPOLIA_CONFIG.chainId
        } : null);
      };

      const handleAccountsChanged = (accounts: string[]) => {
        if (!accounts || accounts.length === 0) {
          setWallet(null);
        } else {
          setWallet(prev => prev ? { ...prev, address: accounts[0] } : null);
        }
      };

      window.ethereum.on('chainChanged', handleChainChanged);
      window.ethereum.on('accountsChanged', handleAccountsChanged);

      return () => {
        if (window.ethereum?.removeListener) {
          window.ethereum.removeListener('chainChanged', handleChainChanged);
          window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        }
      };
    }
  }, []);

  const handleConnectWallet = async () => {
    const state = await connectWallet();
    if (state) {
      setWallet(state);
    }
  };

  const getOrCreateNodeAudio = async (node: UniversalNode) => {
    const existing = nodeAudioCacheRef.current[node.id];
    if (existing) return existing;
    const generated = await synthesizeNodeAudioStory(node);
    nodeAudioCacheRef.current[node.id] = generated;
    return generated;
  };

  const handleToggleNodeAudioPlay = async (node: UniversalNode) => {
    if (nodeAudioPlaying && nodeAudioElRef.current) {
      nodeAudioElRef.current.pause();
      nodeAudioElRef.current.currentTime = 0;
      nodeAudioElRef.current = null;
      setNodeAudioPlaying(false);
      return;
    }
    if (nodeAudioLoading) return;

    setNodeAudioError(null);
    setNodeAudioLoading('play');
    try {
      const entry = await getOrCreateNodeAudio(node);
      const audio = new Audio(entry.audioUrl);
      nodeAudioElRef.current = audio;
      audio.onended = () => {
        setNodeAudioPlaying(false);
        nodeAudioElRef.current = null;
      };
      audio.onerror = () => {
        setNodeAudioPlaying(false);
        nodeAudioElRef.current = null;
        setNodeAudioError('Gagal memutar audio WAV di browser.');
      };
      await audio.play();
      setNodeAudioPlaying(true);
    } catch (err: any) {
      setNodeAudioError(err?.message || 'Gagal menyiapkan Audio Story untuk simpul ini.');
    } finally {
      setNodeAudioLoading(null);
    }
  };

  const handleDownloadNodeAudio = async (node: UniversalNode) => {
    if (nodeAudioLoading) return;
    setNodeAudioError(null);
    setNodeAudioLoading('download');
    try {
      const entry = await getOrCreateNodeAudio(node);
      const link = document.createElement('a');
      link.href = entry.audioUrl;
      link.download = entry.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err: any) {
      setNodeAudioError(err?.message || 'Gagal mengunduh Audio Story (.wav).');
    } finally {
      setNodeAudioLoading(null);
    }
  };

  const agentContext: AgentContext = {
    selectedRegion,
    activeNode: selectedNode
      ? {
          id: selectedNode.id,
          name: selectedNode.name,
          region: selectedNode.region,
          type: selectedNode.type,
        }
      : null,
    walletConnected: Boolean(wallet?.isConnected),
    walletAddress: wallet?.address || null,
    isSepolia: Boolean(wallet?.isSepolia),
    language,
  };

  const handleAgentActions = (actions: AgentAction[]) => {
    for (const action of actions) {
      if (action.type === 'FOCUS_REGION') {
        if (action.region && action.region !== 'All') {
          setSelectedRegion(action.region);
          setActiveTab('All');
        }
        const targetId =
          action.region === 'All'
            ? 'map'
            : action.section === 'map'
              ? 'map'
              : 'explorer';
        setTimeout(() => {
          document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      } else if (action.type === 'SCROLL_SECTION' && action.section) {
        const sectionId = action.section;
        setTimeout(() => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      } else if (action.type === 'INSPECT_NODE' && action.nodeQuery) {
        const matched = findPalembangNode(action.nodeQuery);
        if (matched) {
          if (matched.region) {
            setSelectedRegion(matched.region);
            setActiveTab('All');
          }
          setSelectedNode(matched);
        }
      } else if (action.type === 'CONNECT_WALLET') {
        void handleConnectWallet();
      } else if (action.type === 'OPEN_FEATURE' && action.feature) {
        const targetNode = action.nodeQuery ? findPalembangNode(action.nodeQuery) || null : null;
        switch (action.feature) {
          case 'integrity_lab':
            if (
              action.tab === 'narrative' ||
              action.tab === 'msme' ||
              action.tab === 'visual' ||
              action.tab === 'sandbox'
            ) {
              setIntegrityLabTab(action.tab);
            } else {
              setIntegrityLabTab('narrative');
            }
            setIsIntegrityLabOpen(true);
            break;
          case 'ar_lens':
            setArTargetNode(targetNode);
            setIsARViewerOpen(true);
            break;
          case 'mint_sbt':
            setMintTargetNode(targetNode);
            setIsMintSBTOpen(true);
            break;
          case 'book_visit':
            setBookingTargetNode(targetNode || selectedNode || PALEMBANG_NODES[0]);
            setIsBookingOpen(true);
            break;
          case 'donate_stc':
            setDonationTargetNode(targetNode || selectedNode || PALEMBANG_NODES[0]);
            setIsDonationOpen(true);
            break;
          case 'musi_storyteller':
            if (
              action.weather === 'senja' ||
              action.weather === 'kabut' ||
              action.weather === 'hujan' ||
              action.weather === 'purnama'
            ) {
              setStorytellerWeather(action.weather);
            }
            setIsStorytellerOpen(true);
            break;
          case 'musi_planner':
            setIsPlannerOpen(true);
            break;
          case 'prasasti_digital':
            setIsPrasastiOpen(true);
            break;
          case 'ai_vision':
            setIsAIVisionOpen(true);
            break;
          case 'songket_motif':
            setIsSongketModalOpen(true);
            break;
          case 'heritage_quiz':
            setIsQuizModalOpen(true);
            break;
          case 'stc_ecosystem':
            setIsSTCEcosystemOpen(true);
            break;
          case 'stc_explorer':
            setIsExplorerOpen(true);
            break;
          case 'glossary':
            if (
              action.tab === 'all' ||
              action.tab === 'blockchain' ||
              action.tab === 'culture'
            ) {
              setGlossaryCategory(action.tab);
            }
            setIsGlossaryOpen(true);
            break;
          case 'terms_of_service':
            setIsTermsOpen(true);
            break;
        }
      }
    }
  };

  const handleTransaction = async (type: string, nodeName: string, amount: string) => {
    if (!wallet?.isConnected) {
      alert('Metamask authentication required.');
      return;
    }
    setTxLoading(true);
    try {
      const hash = await recordTraceabilityTransaction(
        type,
        nodeName,
        amount,
        `metadata-node-${nodeName.toLowerCase().replace(/\s/g, '-')}`
      );
      if (hash) {
        alert(`Transaction Secured on Blockchain! TX: ${hash}`);
      }
    } catch (error) {
      alert('Transaction failed. Check network stability.');
    } finally {
      setTxLoading(false);
    }
  };

  const filteredNodes = ALL_CULTURAL_NODES.filter((n) => {
    const matchesType = activeTab === 'All' || n.type === activeTab;
    const matchesRegion = (n.region || 'Palembang') === selectedRegion;
    return matchesType && matchesRegion;
  });

  return (
    <div className="min-h-screen bg-[#f5f2ed] text-[#1a1a1a] font-sans selection:bg-[#8b0000] selection:text-white">
      <Navbar 
        walletAddress={wallet?.address || null} 
        onConnectWallet={handleConnectWallet} 
        onOpenSTCEcosystem={() => setIsSTCEcosystemOpen(true)}
        onOpenSongketModal={() => setIsSongketModalOpen(true)}
        onOpenQuiz={() => setIsQuizModalOpen(true)}
        onOpenAR={() => {
          setArTargetNode(null);
          setIsARViewerOpen(true);
        }}
        onOpenIntegrityLab={() => setIsIntegrityLabOpen(true)}
      />
      
      {/* Hero Section - The Universal Gate */}
      <section id="hero" className="relative pt-32 pb-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="flex-1 text-center lg:text-left">              
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="font-serif text-5xl md:text-7xl font-bold leading-[1.1] mb-8"
              >
                {t.heroTitleMain} <br /> 
                <span className="text-[#8b0000]">{t.heroTitleHighlight}</span>
              </motion.h1>
              
              <div className="mb-8 p-4 bg-white/40 border-l-4 border-[#8b0000] backdrop-blur-sm rounded-r-xl">
                <p className="font-serif italic text-xl text-[#1a1a1a]">
                  {t.heroQuote}
                </p>
              </div>

              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-lg text-gray-600 mb-10 max-w-xl mx-auto lg:mx-0 leading-relaxed"
              >
                {t.heroDesc}
              </motion.p>
              
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex flex-wrap items-center justify-center lg:justify-start gap-4"
              >
                <button 
                  onClick={() => document.getElementById('expedition')?.scrollIntoView({ behavior: 'smooth' })}
                  className="px-8 py-4 bg-[#8b0000] text-white rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-[#a00000] transition-all flex items-center gap-2 shadow-xl shadow-[#8b0000]/25 hover:scale-[1.02] active:scale-95 cursor-pointer"
                >
                  <Compass size={16} />
                  {t.btnRideKetek}
                </button>
                <button 
                  onClick={() => document.getElementById('explorer')?.scrollIntoView({ behavior: 'smooth' })}
                  className="px-8 py-4 bg-white text-[#1a1a1a] border border-black/10 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-gray-50 transition-colors flex items-center gap-2 shadow-sm cursor-pointer"
                >
                  {t.btnExploreNodes}
                  <ChevronRight size={16} />
                </button>
                <button 
                  onClick={() => setIsExplorerOpen(true)}
                  className="px-6 py-4 bg-black/5 text-[#1a1a1a] hover:bg-black/10 rounded-2xl font-bold text-xs uppercase tracking-widest transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <Globe size={16} />
                  {t.btnNetwork}
                </button>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-12 flex items-center justify-center lg:justify-start gap-8"
              >
                <div className="flex flex-col items-center lg:items-start">
                  <span className="font-serif text-3xl font-bold text-[#8b0000]">{t.metricRoutes}</span>
                  <span className="text-[10px] uppercase tracking-widest font-bold text-gray-400">{t.metricRoutesLabel}</span>
                </div>
                <div className="w-px h-10 bg-black/10" />
                <div className="flex flex-col items-center lg:items-start">
                  <span className="font-serif text-3xl font-bold text-[#8b0000]">{t.metricNodes}</span>
                  <span className="text-[10px] uppercase tracking-widest font-bold text-gray-400">{t.metricNodesLabel}</span>
                </div>
                <div className="w-px h-10 bg-black/10" />
                <div className="flex flex-col items-center lg:items-start">
                  <span className="font-serif text-3xl font-bold text-[#8b0000]">{t.metricTraceable}</span>
                  <span className="text-[10px] uppercase tracking-widest font-bold text-gray-400">{t.metricTraceableLabel}</span>
                </div>
              </motion.div>
            </div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              className="flex-1 relative"
            >
              <div className="relative z-10 w-full aspect-square max-w-[500px] mx-auto bg-white rounded-[40px] p-4 shadow-2xl rotate-3">
                <img 
                  src="https://i.imgur.com/oRfzTOT.jpeg" 
                  className="w-full h-full object-cover rounded-[32px]"
                  alt="Palembang Jembatan Ampera"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute -bottom-6 -left-6 p-6 bg-[#1a1a1a] text-white rounded-3xl shadow-2xl -rotate-6">
                  <div className="flex items-center gap-3 mb-2">
                    <Shield className="text-[#8b0000]" size={20} />
                    <span className="font-mono text-[10px] uppercase tracking-widest font-bold">{t.heroBadge}</span>
                  </div>
                  <p className="font-serif text-lg">Ampera Heritage Node</p>
                </div>
              </div>
              
              {/* Background Elements */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-[#8b0000]/5 rounded-full blur-[100px] -z-10" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Musi River Cruise Folklore Diorama Section */}
      <MusiCruiseDiorama 
        onNodeSelect={(name) => {
          const found = findPalembangNode(name);
          if (found) {
            setSelectedNode(found);
          } else if (PALEMBANG_NODES.length > 0) {
            setSelectedNode(PALEMBANG_NODES[0]);
          }
        }}
        onOpenStoryteller={(w) => {
          setStorytellerWeather(w);
          setIsStorytellerOpen(true);
        }}
        onOpenPlanner={() => setIsPlannerOpen(true)}
        onOpenPrasasti={() => setIsPrasastiOpen(true)}
        onOpenAR={() => {
          setArTargetNode(null);
          setIsARViewerOpen(true);
        }}
      />

      {/* Heritage Timeline: Lorong Waktu Sriwijaya ke Darussalam */}
      <HeritageTimelineSection 
        onSelectNodeByName={(name) => {
          const found = findPalembangNode(name);
          if (found) {
            setSelectedNode(found);
          } else if (PALEMBANG_NODES.length > 0) {
            setSelectedNode(PALEMBANG_NODES[0]);
          }
        }}
        onOpenQuiz={() => setIsQuizModalOpen(true)}
        onOpenSongketModal={() => setIsSongketModalOpen(true)}
      />

      {/* Mission Section: Transforming Passive to Active */}
      <section className="py-24 bg-[#8b0000] text-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="font-serif text-4xl md:text-5xl font-bold mb-8 leading-tight">
                {t.sectionMissionTitle} <br />
                <span className="opacity-60 underline decoration-white/30 decoration-2">{t.sectionMissionHighlight}</span>
              </h2>
              <div className="space-y-6 text-white/80">
                <p className="text-lg">
                  {t.sectionMissionP1}
                </p>
                <p className="text-lg">
                  {t.sectionMissionP2}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { title: 'Situs Heritage', icon: '🏛️' },
                { title: 'Masjid Tua', icon: '🕌' },
                { title: 'Pengrajin Songket', icon: '🧶' },
                { title: 'Jalur Sejarah', icon: '🛶' },
                { title: 'Kuliner Khas', icon: '🍲' },
                { title: 'Cerita Rakyat', icon: '🗣️' }
              ].map((item, i) => (
                <div key={i} className="p-6 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl">
                  <div className="text-3xl mb-3">{item.icon}</div>
                  <h4 className="font-bold uppercase tracking-widest text-[11px]">{item.title}</h4>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Explorer Section */}
      <section id="explorer" className="py-24 bg-white/50 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col gap-6 mb-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#8b0000]/10 border border-[#8b0000]/20 rounded-full mb-3">
                  <Globe size={14} className="text-[#8b0000]" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#8b0000]">
                    Provinsi Sumatera Selatan • 4 Kota & 13 Kabupaten
                  </span>
                </div>
                <h2 className="font-serif text-4xl font-bold mb-3 tracking-tight">Eksplorasi Node Nusantara</h2>
                <p className="text-gray-500 max-w-2xl text-sm leading-relaxed">
                  Pilih wilayah untuk menelusuri simpul budaya berdaulat masing-masing daerah secara fokus. Dimulai dari <strong>Kota Palembang</strong> sebagai ibukota, dilanjutkan <strong>3 kota otonom</strong> dan <strong>13 kabupaten</strong> se-Sumatera Selatan.
                </p>
              </div>

              {/* Quick Jump Selector for all 17 Administrative Regions */}
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase font-bold text-gray-500 hidden sm:inline">Pilih Daerah:</span>
                <select
                  value={selectedRegion}
                  onChange={(e) => setSelectedRegion(e.target.value as CulturalRegion)}
                  className="bg-white text-stone-900 border border-black/15 shadow-sm rounded-2xl px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider focus:outline-none focus:border-[#8b0000] focus:ring-1 focus:ring-[#8b0000] cursor-pointer"
                >
                  <optgroup label="🏛️ IBUKOTA PROVINSI">
                    <option value="Palembang">Kota Palembang (Ibukota)</option>
                  </optgroup>
                  <optgroup label="🏙️ 3 KOTA LAINNYA">
                    {OTHER_CITIES_REGIONS.map((id) => (
                      <option key={id} value={id}>
                        {REGIONAL_INFO[id].name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="🏞️ 13 KABUPATEN">
                    {REGENCIES_REGIONS.map((id) => (
                      <option key={id} value={id}>
                        {REGIONAL_INFO[id].name}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>
            </div>

            {/* Categorized Regional Navigation Strip */}
            <div className="flex flex-col gap-2.5 p-3 bg-white border border-black/10 rounded-3xl shadow-sm">
              {/* Row 1: Ibukota & 3 Kota Lainnya */}
              <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-black/5">
                <span className="text-[9px] font-mono uppercase tracking-widest font-bold text-gray-400 px-2 shrink-0">
                  KOTA ({1 + OTHER_CITIES_REGIONS.length}):
                </span>
                
                {/* Ibukota Palembang (Default) */}
                <button
                  onClick={() => setSelectedRegion('Palembang')}
                  className={cn(
                    "px-4 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5",
                    selectedRegion === 'Palembang'
                      ? "bg-[#8b0000] text-white shadow-md shadow-[#8b0000]/25"
                      : "bg-[#f5f2ed] text-gray-700 hover:text-[#8b0000] hover:bg-[#8b0000]/10"
                  )}
                >
                  <span>🏛️</span>
                  <span>Kota Palembang (Ibukota)</span>
                </button>

                {/* 3 Kota Lainnya */}
                {OTHER_CITIES_REGIONS.map((cityId) => (
                  <button
                    key={cityId}
                    onClick={() => setSelectedRegion(cityId)}
                    className={cn(
                      "px-3.5 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5",
                      selectedRegion === cityId
                        ? "bg-stone-900 text-white shadow-md"
                        : "bg-[#f5f2ed] text-gray-700 hover:text-black hover:bg-black/10"
                    )}
                  >
                    <span>{REGIONAL_INFO[cityId].icon}</span>
                    <span>{REGIONAL_INFO[cityId].name}</span>
                  </button>
                ))}
              </div>

              {/* Row 2: 13 Kabupaten */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
                <span className="text-[9px] font-mono uppercase tracking-widest font-bold text-gray-400 px-2 shrink-0">
                  13 KABUPATEN:
                </span>
                {REGENCIES_REGIONS.map((regId) => (
                  <button
                    key={regId}
                    onClick={() => setSelectedRegion(regId)}
                    className={cn(
                      "px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5",
                      selectedRegion === regId
                        ? "bg-stone-900 text-white shadow-md"
                        : "bg-[#f5f2ed] text-gray-600 hover:text-black hover:bg-black/10"
                    )}
                  >
                    <span>{REGIONAL_INFO[regId].icon}</span>
                    <span>{REGIONAL_INFO[regId].shortName}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Regional Spotlight Banner for the Active Region */}
            {REGIONAL_INFO[selectedRegion] && (
              <div className="p-6 rounded-3xl bg-white border border-black/5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6 transition-all">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-2xl">{REGIONAL_INFO[selectedRegion].icon}</span>
                    <h3 className="font-serif text-2xl font-bold text-[#1a1a1a]">
                      {REGIONAL_INFO[selectedRegion].name}
                    </h3>
                    <span className={cn("text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border", REGIONAL_INFO[selectedRegion].badgeBg)}>
                      {REGIONAL_INFO[selectedRegion].category} • {REGIONAL_INFO[selectedRegion].motto}
                    </span>
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-black/5 text-gray-600">
                      {filteredNodes.length} Simpul Terverifikasi
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 max-w-3xl leading-relaxed">
                    {REGIONAL_INFO[selectedRegion].description}
                  </p>
                </div>

                <div className="flex items-center gap-6 shrink-0 border-t md:border-t-0 md:border-l border-black/5 pt-4 md:pt-0 md:pl-6">
                  <div>
                    <span className="block text-[9px] font-mono font-bold uppercase tracking-widest text-gray-400">Era Peninggalan</span>
                    <span className="font-serif text-sm font-bold text-[#1a1a1a]">{REGIONAL_INFO[selectedRegion].stats.heritageEra}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] font-mono font-bold uppercase tracking-widest text-gray-400">Landmark Khas</span>
                    <span className="font-serif text-sm font-bold text-[#8b0000]">{REGIONAL_INFO[selectedRegion].stats.signatureLandmark}</span>
                  </div>
                </div>
              </div>
            )}

            {/* NodeType Category Tabs */}
            <div className="flex overflow-x-auto pb-2 gap-2.5 no-scrollbar">
              {['All', ...Object.values(NodeType)].map((type) => (
                <button
                  key={type}
                  onClick={() => setActiveTab(type as any)}
                  className={cn(
                    "px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest border transition-all whitespace-nowrap cursor-pointer",
                    activeTab === type 
                      ? "bg-[#8b0000] border-[#8b0000] text-white shadow-md shadow-[#8b0000]/20" 
                      : "bg-white border-black/5 text-gray-500 hover:border-[#8b0000]/30"
                  )}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <AnimatePresence mode="popLayout">
              {filteredNodes.map((node) => (
                <NodeCard 
                  key={node.id} 
                  node={node}
                  onViewDetails={setSelectedNode}
                  onViewTraceability={setShowSTC}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Heritage Map Section */}
      <section id="map" className="py-24 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#8b0000]/10 border border-[#8b0000]/20 rounded-full mb-6">
              <MapIcon size={14} className="text-[#8b0000]" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#8b0000]">Peta Interaktif Koridor Budaya</span>
            </div>
            <h2 className="font-serif text-4xl md:text-5xl font-bold mb-4 tracking-tight">Peta Jaringan Nusantara</h2>
            <p className="text-gray-500 max-w-2xl mx-auto text-sm leading-relaxed">
              Peta interaktif persebaran lokasi cagar budaya, megalitikum purba, dan simpul religi di Palembang, Pagaralam, dan Lahat dengan koordinat spasial dan integrasi kamera AR.
            </p>
          </div>

          <ErrorBoundary fallbackTitle="Peta Budaya Sedang Dimuat">
            <HeritageMap 
              nodes={ALL_CULTURAL_NODES} 
              onNodeClick={setSelectedNode} 
              onOpenAR={(node) => {
                setArTargetNode(node || null);
                setIsARViewerOpen(true);
              }}
              activeRegion={selectedRegion}
              onSelectRegion={(reg) => {
                if (reg !== 'All') {
                  setSelectedRegion(reg);
                }
              }}
            />
          </ErrorBoundary>
        </div>
      </section>

      {/* Traceability Section */}
      <section id="traceability" className="py-24 bg-white/50 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-black/5 border border-black/10 rounded-full mb-6">
              <Database size={14} className="text-[#8b0000]" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#1a1a1a]">Digital Trust & Verification Mechanism</span>
            </div>
            <h2 className="font-serif text-4xl md:text-5xl font-bold mb-4 tracking-tight">Traceability Hub</h2>
            <p className="text-gray-500 max-w-2xl mx-auto">Mekanisme pencatatan terdistribusi, ringkasan hash SHA-256, verifikasi integritas narasi, serta riwayat aktivitas transaksi donasi yang transparan.</p>
          </div>

          <TraceabilityHub 
            onLaunchExplorer={() => setIsExplorerOpen(true)} 
            onOpenMintSBT={() => {
              setMintTargetNode(null);
              setIsMintSBTOpen(true);
            }}
          />
        </div>
      </section>

      {/* STC Overview Section */}
      <section className="py-24 bg-[#1a1a1a] text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 p-20 opacity-10">
          <Database size={400} />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 lg:gap-20 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#8b0000]/30 border border-[#8b0000]/50 rounded-full mb-6">
                <Shield size={14} className="text-[#ff4d4d]" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-white">Kajian Disertasi Doktor • Universitas Sriwijaya</span>
              </div>
              <h2 className="font-serif text-4xl md:text-5xl font-bold mb-6 leading-tight">
                Blockchain sebagai <br />
                <span className="text-[#8b0000]">Trust Layer Utama</span>
              </h2>
              <p className="text-gray-400 text-sm leading-relaxed mb-8">
                Bukan sekadar gimmick, teknologi di SIGUNTANG berakar langsung dari riset doktoral <strong>Smart Tourism Chain (STC)</strong>. Menjadi jembatan antara aplikasi pariwisata, perangkat IoT, dan ledger terdistribusi dengan 12 modul ekosistem terpadu.
              </p>

              <div className="space-y-6">
                <div className="flex gap-5">
                  <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center shrink-0 border border-white/10">
                    <span className="font-mono text-sm text-[#ff4d4d] font-bold">01</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-base mb-1">Integritas Narasi & Hashing Metadata</h4>
                    <p className="text-gray-400 text-xs sm:text-sm leading-relaxed">Menjamin data sejarah artefak dan simpul budaya tidak dapat diubah sepihak dengan SHA-256 state hashing.</p>
                  </div>
                </div>
                <div className="flex gap-5">
                  <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center shrink-0 border border-white/10">
                    <span className="font-mono text-sm text-[#ff4d4d] font-bold">02</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-base mb-1">Mitigasi Karbon & FOLU Net Sink 2030</h4>
                    <p className="text-gray-400 text-xs sm:text-sm leading-relaxed">Melalui modul STC CarbonPrint & ImpactViz, konsumsi komputasi dan pelayaran ketek dipetakan ke target emisi riil SDGs.</p>
                  </div>
                </div>
                <div className="flex gap-5">
                  <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center shrink-0 border border-white/10">
                    <span className="font-mono text-sm text-[#ff4d4d] font-bold">03</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-base mb-1">Identitas Berdaulat (SSI & KYC) UMKM</h4>
                    <p className="text-gray-400 text-xs sm:text-sm leading-relaxed">Sertifikat digital terverifikasi bagi maestro pengrajin songket dan pelaku ekonomi kreatif lokal tanpa ketergantungan pihak ketiga.</p>
                  </div>
                </div>
              </div>

            </div>
            
            <div className="bg-white rounded-[40px] p-8 sm:p-10 text-[#1a1a1a] shadow-2xl">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#8b0000]">Smart Tourism Chain</span>
                  <h3 className="font-serif text-2xl font-bold">STC Network Status</h3>
                </div>
                <div className="flex items-center gap-2 px-3 py-1 bg-green-50 text-green-600 rounded-full text-[10px] font-bold uppercase tracking-widest border border-green-100">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                  Synchronized
                </div>
              </div>

              <div className="space-y-4 mb-8">
                {[ 
                  { label: 'Blockchain Height', value: '#4,892,102' },
                  { label: 'Active Cultural Nodes', value: '1,248' },
                  { label: 'Validated Transactions', value: '124.5k' },
                  { label: 'Gas Converter Rate', value: 'IDR Real-time' },
                  { label: 'Carbon Measurement', value: 'FOLU 2030 Ready' }
                ].map((item, i) => (
                  <div key={i} className="flex items-baseline justify-between py-3 border-b border-black/5 last:border-0">
                    <span className="text-gray-500 text-xs font-bold uppercase tracking-widest">{item.label}</span>
                    <span className="font-mono text-base font-bold">{item.value}</span>
                  </div>
                ))}
              </div>

              {/* Ecosystem Mini Badges */}
              <div className="p-4 bg-[#f5f2ed] rounded-2xl mb-6">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block mb-2">
                  Terintegrasi ke Suite Riset STC:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {['CarbonPrint', 'ImpactViz', 'Connect API', 'KYC SSI', 'GasVision', 'Converter'].map((tag) => (
                    <span key={tag} className="text-[10px] font-mono font-semibold px-2 py-0.5 bg-white border border-black/5 rounded-lg text-gray-700">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 border-t border-black/5">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col lg:flex-row justify-between items-start gap-12">
            <a href="#" className="flex items-center transition-opacity hover:opacity-90">
              <img 
                src="https://i.imgur.com/E0EOmhA.png" 
                alt="SIGUNTANG Nusantara Gemilang" 
                className="h-10 md:h-12 w-auto object-contain"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = 'https://i.imgur.com/E0EOmhA.png';
                }}
              />
            </a>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-10 lg:gap-14">
              <div>
                <h4 className="font-bold text-xs uppercase tracking-widest mb-4 text-[#1a1a1a]">Platform</h4>
                <ul className="space-y-2.5 text-sm text-gray-500">
                  <li>
                    <a 
                      href="https://elpeef.com/" 
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#8b0000] flex items-center gap-1.5 transition-colors group"
                      title="Kunjungi Portal Utama Elpeef (STC Ecosystem)"
                    >
                      <span className="font-semibold text-gray-700 group-hover:text-[#8b0000]">ELPEEF</span>
                      <span className="text-[10px] text-gray-400 font-mono">/ Portal Ekosistem Utama</span>
                      <ArrowUpRight size={12} className="text-gray-400 group-hover:text-[#8b0000] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </li>
                  <li>
                    <a 
                      href="https://rantai.elpeef.com/" 
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#8b0000] flex items-center gap-1.5 transition-colors group"
                      title="Kunjungi Rantai Elpeef (STC Blockchain Hub)"
                    >
                      <span className="font-semibold text-gray-700 group-hover:text-[#8b0000]">RANTAI</span>
                      <span className="text-[10px] text-gray-400 font-mono">/ Infrastruktur Blockchain STC</span>
                      <ArrowUpRight size={12} className="text-gray-400 group-hover:text-[#8b0000] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </li>
                  <li>
                    <a 
                      href="https://smartourism.elpeef.com/" 
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#8b0000] flex items-center gap-1.5 transition-colors group"
                      title="Kunjungi Smart Tourism Elpeef (Smart Tourism Chain Platform)"
                    >
                      <span className="font-semibold text-gray-700 group-hover:text-[#8b0000]">STC</span>
                      <span className="text-[10px] text-gray-400 font-mono">/ Smart Tourism CHain</span>
                      <ArrowUpRight size={12} className="text-gray-400 group-hover:text-[#8b0000] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-xs uppercase tracking-widest mb-4 text-[#1a1a1a]">Knowledge & Protocol</h4>
                <ul className="space-y-2.5 text-sm text-gray-500">
                  <li>
                    <button 
                      onClick={() => setLegalModalTab('protocol')}
                      className="hover:text-[#8b0000] text-left transition-colors flex items-center gap-2 group cursor-pointer"
                    >
                      <span className="font-semibold text-gray-700 group-hover:text-[#8b0000]">STC Protocol</span>
                      <span className="text-[10px] text-gray-400 font-mono">/ Overview</span>
                    </button>
                  </li>
                  <li>
                    <button 
                      onClick={() => setLegalModalTab('sovereignty')}
                      className="hover:text-[#8b0000] text-left transition-colors flex items-center gap-2 group cursor-pointer"
                    >
                      <span className="font-semibold text-gray-700 group-hover:text-[#8b0000]">Data Sovereignty</span>
                      <span className="text-[10px] text-gray-400 font-mono">/ Kedaulatan</span>
                    </button>
                  </li>
                  <li>
                    <button 
                      onClick={() => setLegalModalTab('governance')}
                      className="hover:text-[#8b0000] text-left transition-colors flex items-center gap-2 group cursor-pointer"
                    >
                      <span className="font-semibold text-gray-700 group-hover:text-[#8b0000]">Governance</span>
                      <span className="text-[10px] text-gray-400 font-mono">/ Stewardship</span>
                    </button>
                  </li>
                  <li>
                    <button 
                      onClick={() => setIsTermsOpen(true)}
                      className="hover:text-[#8b0000] text-left transition-colors flex items-center gap-2 group cursor-pointer"
                    >
                      <span className="font-semibold text-gray-700 group-hover:text-[#8b0000]">Terms of Service</span>
                      <span className="text-[10px] bg-red-500/10 text-[#8b0000] font-mono px-1.5 py-0.2 rounded font-bold">ToS</span>
                    </button>
                  </li>
                  <li>
                    <button 
                      onClick={() => setIsGlossaryOpen(true)}
                      className="hover:text-[#8b0000] text-left transition-colors flex items-center gap-2 group cursor-pointer"
                    >
                      <span className="font-semibold text-gray-700 group-hover:text-[#8b0000]">Glosarium</span>
                      <span className="text-[10px] text-gray-400 font-mono">/ Kamus Istilah</span>
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-xs uppercase tracking-widest mb-4 text-[#1a1a1a] flex items-center gap-1.5">
                  <Sparkles size={13} className="text-[#8b0000]" />
                  {t.footerAI}
                </h4>
                <div className="flex flex-col gap-2.5">
                  <button 
                    onClick={() => setIsAIVisionOpen(true)}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-600/30 rounded-xl text-amber-950 font-mono text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer shadow-xs active:scale-95 text-left group"
                    title="Inspeksi Ragam Hias & Keaslian Songket dengan Gemini 3.8 Flash Vision"
                  >
                    <div className="flex items-center gap-2">
                      <Sparkles size={14} className="text-amber-600 group-hover:scale-110 transition-transform" />
                      <span>AI Songket Vision</span>
                    </div>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-600/20 text-amber-800 font-mono font-semibold">Vision 3.8</span>
                  </button>

                  <button 
                    onClick={() => setIsStorytellerOpen(true)}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-amber-600/10 hover:bg-amber-600/20 border border-amber-500/30 rounded-xl text-amber-950 font-mono text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer shadow-xs active:scale-95 text-left group"
                    title="Buka Pencerita Lisan AI Musi Berbasis Persona"
                  >
                    <div className="flex items-center gap-2">
                      <BookOpen size={14} className="text-amber-700 group-hover:scale-110 transition-transform" />
                      <span>AI Musi Storyteller</span>
                    </div>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-700/20 text-amber-900 font-mono font-semibold">Persona</span>
                  </button>

                  <button 
                    onClick={() => setIsPlannerOpen(true)}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-600/30 rounded-xl text-emerald-950 font-mono text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer shadow-xs active:scale-95 text-left group"
                    title="Rancang Rute Pelayaran & Emisi Karbon STC"
                  >
                    <div className="flex items-center gap-2">
                      <Compass size={14} className="text-emerald-600 group-hover:scale-110 transition-transform" />
                      <span>Cruise & Carbon Planner</span>
                    </div>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-600/20 text-emerald-800 font-mono font-semibold">CarbonPrint</span>
                  </button>

                  <button 
                    onClick={() => setIsPrasastiOpen(true)}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-amber-600/10 hover:bg-amber-600/20 border border-amber-600/30 rounded-xl text-amber-950 font-mono text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer shadow-xs active:scale-95 text-left group"
                    title="Pahat Sumpah Pelestarian Budaya Menjadi Prasasti Digital Aksara Pallawa & Melayu Kuna"
                  >
                    <div className="flex items-center gap-2">
                      <Scroll size={14} className="text-amber-700 group-hover:scale-110 transition-transform" />
                      <span>Prasasti Digital Pallawa</span>
                    </div>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-600/20 text-amber-900 font-mono font-semibold">683 M</span>
                  </button>

                </div>
              </div>
            </div>
          </div>
          <div className="mt-20 pt-10 border-t border-black/5 flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-xs text-gray-500">
              © 2026 SIGUNTANG (Sistem Integrasi Gerbang Universal Node Traceability AI Nusantara Gemilang).{' '}
              <button 
                onClick={() => setIsSTCEcosystemOpen(true)}
                className="text-[#8b0000] hover:underline font-semibold cursor-pointer"
              >
                Powered by STC (Smart Tourism Chain) Ecosystem
              </button>
              . Kajian Disertasi Doktor Universitas Sriwijaya.
            </p>
            <div className="flex items-center gap-2">
              <Shield size={14} className="text-[#8b0000]" />
              <span className="text-[10px] font-mono text-gray-400">V.2.4.0-STC</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Node Detail Modal */}
      <AnimatePresence>
        {selectedNode && (
          <div className="fixed inset-0 z-[6000] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
              onClick={() => setSelectedNode(null)}
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-4xl bg-white rounded-[40px] overflow-hidden shadow-2xl flex flex-col md:flex-row h-auto max-h-[90vh]"
            >
              <button 
                onClick={() => setSelectedNode(null)}
                className="absolute top-6 right-6 z-10 w-10 h-10 bg-black/10 hover:bg-black/20 text-black rounded-full flex items-center justify-center transition-all"
              >
                <X size={20} />
              </button>

              <div className="w-full md:w-1/2 h-64 md:h-auto relative">
                <img 
                  src={selectedNode.image} 
                  alt={selectedNode.name} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-8">
                  <div className="flex items-center gap-2 mb-2">
                    <MapIcon size={14} className="text-white" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-white/80">{selectedNode.location.address}</span>
                  </div>
                  <h3 className="font-serif text-3xl font-bold text-white leading-tight">{selectedNode.name}</h3>
                </div>
              </div>

              <div className="w-full md:w-1/2 p-8 md:p-12 overflow-y-auto no-scrollbar">
                <div className="flex items-center gap-3 mb-8">
                  <div className="px-3 py-1 bg-[#8b0000]/10 border border-[#8b0000]/20 rounded-full">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#8b0000]">{selectedNode.id}</span>
                  </div>
                  <div className="px-3 py-1 bg-black/5 border border-black/10 rounded-full">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500">{selectedNode.type}</span>
                  </div>
                </div>

                <p className="text-gray-600 leading-relaxed mb-10">
                  {selectedNode.description}
                </p>

                <div className="grid grid-cols-2 gap-4 mb-10">
                  <button 
                    onClick={() => {
                      setBookingTargetNode(selectedNode);
                      setIsBookingOpen(true);
                    }}
                    className="flex flex-col items-center justify-center gap-3 p-6 bg-[#f5f2ed] border border-black/5 rounded-3xl hover:bg-[#8b0000]/10 hover:border-[#8b0000]/30 transition-all text-[#1a1a1a] cursor-pointer group"
                  >
                    <Calendar size={22} className="text-[#8b0000] group-hover:scale-110 transition-transform" />
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-center block">Book Visit</span>
                      <span className="text-[9px] text-[#8b0000] font-mono font-semibold">Tiket SBT On-Chain</span>
                    </div>
                  </button>
                  <button 
                    onClick={() => {
                      setDonationTargetNode(selectedNode);
                      setIsDonationOpen(true);
                    }}
                    className="flex flex-col items-center justify-center gap-3 p-6 bg-[#f5f2ed] border border-black/5 rounded-3xl hover:bg-[#8b0000]/10 hover:border-[#8b0000]/30 transition-all text-[#1a1a1a] cursor-pointer group"
                  >
                    <DonationIcon size={22} className="text-[#8b0000] group-hover:scale-110 transition-transform" />
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-center block">Donate STC</span>
                      <span className="text-[9px] text-emerald-600 font-mono font-semibold">Sepolia ETH Escrow</span>
                    </div>
                  </button>
                </div>

                <div className="space-y-3">
                  <button 
                    onClick={() => {
                      setMintTargetNode(selectedNode);
                      setIsMintSBTOpen(true);
                      setSelectedNode(null);
                    }}
                    className="w-full py-4 bg-gradient-to-r from-[#8b0000] to-[#b30000] hover:brightness-110 text-white rounded-2xl font-bold text-[10px] uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3 shadow-lg shadow-[#8b0000]/25 cursor-pointer"
                  >
                    Klaim SBT Budaya (ERC-5192)
                    <Shield size={16} className="text-amber-300" />
                  </button>
                  <button 
                    onClick={() => {
                      setArTargetNode(selectedNode);
                      setIsARViewerOpen(true);
                      setSelectedNode(null);
                    }}
                    className="w-full py-3.5 bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 hover:brightness-110 text-stone-950 rounded-2xl font-bold text-[10px] uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3 shadow-md shadow-amber-500/20 cursor-pointer"
                  >
                    Lihat di Kamera AR (3D Marker)
                    <Camera size={16} />
                  </button>
                  <button 
                    onClick={() => {
                      setShowSTC(selectedNode);
                      setSelectedNode(null);
                    }}
                    className="w-full py-4 bg-[#1a1a1a] text-white rounded-2xl font-bold text-[10px] uppercase tracking-[0.2em] hover:bg-black transition-all flex items-center justify-center gap-3 shadow-sm cursor-pointer"
                  >
                    View Secure Traceability
                    <Shield size={16} />
                  </button>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleToggleNodeAudioPlay(selectedNode)}
                      disabled={nodeAudioLoading !== null}
                      className={cn(
                        'py-3.5 px-4 rounded-2xl font-bold text-[10px] uppercase tracking-[0.16em] transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-60',
                        nodeAudioPlaying
                          ? 'bg-amber-400 text-stone-950 border border-amber-500'
                          : 'bg-[#f5f2ed] hover:bg-[#ebe5dc] text-stone-900 border border-black/10'
                      )}
                    >
                      {nodeAudioLoading === 'play' ? (
                        <>
                          <Loader2 size={15} className="animate-spin" />
                          Membuat Suara...
                        </>
                      ) : nodeAudioPlaying ? (
                        <>
                          <VolumeX size={15} />
                          Hentikan Audio
                        </>
                      ) : (
                        <>
                          <Volume2 size={15} />
                          Dengar Audio Story
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownloadNodeAudio(selectedNode)}
                      disabled={nodeAudioLoading !== null}
                      className="py-3.5 px-4 bg-transparent border border-black/10 text-black rounded-2xl font-bold text-[10px] uppercase tracking-[0.16em] hover:bg-black/5 transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-60"
                    >
                      {nodeAudioLoading === 'download' ? (
                        <>
                          <Loader2 size={15} className="animate-spin" />
                          Menyiapkan WAV...
                        </>
                      ) : (
                        <>
                          Download Audio Story
                          <Download size={15} />
                        </>
                      )}
                    </button>
                  </div>
                  {nodeAudioError && (
                    <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-[11px] flex items-start gap-2">
                      <AlertCircle size={14} className="shrink-0 mt-0.5 text-red-600" />
                      <span>{nodeAudioError}</span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <STCDashboard 
        node={showSTC || selectedNode || PALEMBANG_NODES[0]} 
        isOpen={!!showSTC} 
        onClose={() => setShowSTC(null)} 
        onMintSBT={(node) => {
          setMintTargetNode(node);
          setIsMintSBTOpen(true);
        }}
      />

      <STCExplorerModal
        isOpen={isExplorerOpen}
        onClose={() => setIsExplorerOpen(false)}
      />

      <LegalModal
        isOpen={!!legalModalTab}
        initialTab={legalModalTab || 'protocol'}
        onOpenSTCEcosystem={() => {
          setLegalModalTab(null);
          setIsSTCEcosystemOpen(true);
        }}
        onClose={() => setLegalModalTab(null)}
      />

      {/* Dedicated Terms of Service (ToS) Modal */}
      <TermsOfServiceModal
        isOpen={isTermsOpen}
        onClose={() => setIsTermsOpen(false)}
      />

      <STCEcosystemModal
        isOpen={isSTCEcosystemOpen}
        onClose={() => setIsSTCEcosystemOpen(false)}
      />

      <MintSBTModal
        isOpen={isMintSBTOpen}
        onClose={() => setIsMintSBTOpen(false)}
        defaultNode={mintTargetNode}
        wallet={wallet}
        onConnectWallet={handleConnectWallet}
      />

      <DonationModal
        isOpen={isDonationOpen}
        onClose={() => setIsDonationOpen(false)}
        node={donationTargetNode || PALEMBANG_NODES[0]}
        wallet={wallet}
        onConnectWallet={handleConnectWallet}
        onClaimPatronSBT={(node) => {
          setMintTargetNode(node);
          setIsMintSBTOpen(true);
        }}
      />

      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        node={bookingTargetNode || PALEMBANG_NODES[0]}
        wallet={wallet}
        onConnectWallet={handleConnectWallet}
      />

      <AIVisionInspectorModal
        isOpen={isAIVisionOpen}
        onClose={() => setIsAIVisionOpen(false)}
        wallet={wallet}
        onConnectWallet={handleConnectWallet}
      />

      <MusiStorytellerModal
        isOpen={isStorytellerOpen}
        onClose={() => setIsStorytellerOpen(false)}
        currentWeather={storytellerWeather}
        wallet={wallet}
        onConnectWallet={handleConnectWallet}
      />

      <MusiPlannerModal
        isOpen={isPlannerOpen}
        onClose={() => setIsPlannerOpen(false)}
        wallet={wallet}
        onConnectWallet={handleConnectWallet}
        onNavigateToNode={(nodeName) => {
          setIsPlannerOpen(false);
          const found = PALEMBANG_NODES.find(n => n.name.toLowerCase().includes(nodeName.toLowerCase()));
          if (found) setSelectedNode(found);
        }}
      />

      <PrasastiDigitalModal
        isOpen={isPrasastiOpen}
        onClose={() => setIsPrasastiOpen(false)}
        wallet={wallet}
        onConnectWallet={handleConnectWallet}
      />

      <GlossaryModal
        isOpen={isGlossaryOpen}
        onClose={() => setIsGlossaryOpen(false)}
        initialTab={glossaryCategory}
      />

      <SongketMotifModal
        isOpen={isSongketModalOpen}
        onClose={() => setIsSongketModalOpen(false)}
        onOpenAIVision={() => setIsAIVisionOpen(true)}
      />

      <HeritageQuizModal
        isOpen={isQuizModalOpen}
        onClose={() => setIsQuizModalOpen(false)}
        wallet={wallet}
        onOpenMintSBT={() => {
          setMintTargetNode(null);
          setIsMintSBTOpen(true);
        }}
      />

      {/* WebAR Mobile Camera Heritage Viewer Modal */}
      <ARHeritageViewerModal
        isOpen={isARViewerOpen}
        onClose={() => setIsARViewerOpen(false)}
        initialNode={arTargetNode}
        onSelectNodeDetail={(node) => setSelectedNode(node)}
        onOpenMintSBT={(node) => {
          setMintTargetNode(node);
          setIsMintSBTOpen(true);
        }}
      />

      {/* STC Integrity Lab (FGD Dissemination Simulation) */}
      <STCIntegrityLabModal
        isOpen={isIntegrityLabOpen}
        initialTab={integrityLabTab}
        onClose={() => setIsIntegrityLabOpen(false)}
      />

      {/* Floating AI Agent & Musi Storyteller Co-Pilot */}
      <AIGuide
        context={agentContext}
        onExecuteActions={handleAgentActions}
      />
    </div>
  );
}

