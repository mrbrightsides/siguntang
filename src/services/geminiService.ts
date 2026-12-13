/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AgentAction, AgentContext, ChatMessage } from "../types";
import { cleanAsterisks } from "../lib/utils";

export interface AgentChatResponse {
  text: string;
  actions: AgentAction[];
  isError?: boolean;
}

export function getStoredApiKey(): string {
  return '';
}

export function saveCustomApiKey(_key: string): void {
  // Server-managed API key via Settings > Secrets; client-side key storage removed
}

export function hasActiveGeminiKey(): boolean {
  return true;
}

export async function getAIResponse(
  messages: ChatMessage[],
  context?: AgentContext
): Promise<AgentChatResponse> {
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ messages, context }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return {
        text: cleanAsterisks(
          data.error ||
            `Gagal menghubungi SIGUNTANG AI Agent (HTTP ${response.status}). Silakan coba beberapa saat lagi.`
        ),
        actions: [],
        isError: true,
      };
    }

    return {
      text: cleanAsterisks(
        data.text ||
          "Halo! Saya SIGUNTANG AI Agent. Ada yang ingin Anda telusuri di 17 daerah Sumatera Selatan?"
      ),
      actions: Array.isArray(data.actions) ? data.actions : [],
      isError: false,
    };
  } catch (error: any) {
    console.warn("AI Agent network error:", error);
    return {
      text: "Koneksi ke server SIGUNTANG AI terputus. Periksa jaringan Anda lalu coba kembali.",
      actions: [],
      isError: true,
    };
  }
}

export async function generateAndRefineProposal(
  customPrompt: string,
  currentTitle: string,
  currentDescription: string
): Promise<{ title: string; description: string }> {
  try {
    const response = await fetch("/api/proposal", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        customPrompt,
        currentTitle,
        currentDescription,
      }),
    });

    if (!response.ok) {
      throw new Error(`Server returned HTTP ${response.status}`);
    }

    const data = await response.json();
    if (data.title && data.description) {
      return {
        title: cleanAsterisks(data.title),
        description: cleanAsterisks(data.description),
      };
    }

    return {
      title: currentTitle,
      description: currentDescription + `\n\n[Revisi Catatan: ${customPrompt}]`,
    };
  } catch (error) {
    console.warn("Proposal Refinement service fallback:", error);
    return {
      title: currentTitle,
      description: currentDescription + `\n\n[Revisi Catatan: ${customPrompt}]`,
    };
  }
}
