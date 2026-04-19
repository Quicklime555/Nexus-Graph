/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface KnowledgeNode {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
  // D3 force simulation properties
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface KnowledgeLink {
  source: string;
  target: string;
}

export interface GraphData {
  nodes: KnowledgeNode[];
  links: KnowledgeLink[];
}
