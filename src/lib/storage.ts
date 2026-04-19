/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GraphData, KnowledgeNode, KnowledgeLink } from '../types';
import { translations, Language } from './translations';

const STORAGE_KEY = 'nexus-graph-data';

export const saveGraph = (data: GraphData) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const loadGraph = (): GraphData => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to parse graph data', e);
    }
  }
  return { nodes: [], links: [] };
};

export const createInitialData = (lang: Language = 'en'): GraphData => {
  const t = translations[lang];
  const now = Date.now();

  const nodes: KnowledgeNode[] = [
    {
      id: 'welcome',
      title: t.exampleNodesTitle,
      content: t.exampleNodesContent,
      tags: ['guide', 'getting-started'],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'nodes',
      title: t.nodeConceptTitle,
      content: t.nodeConceptContent,
      tags: ['concept', 'basics'],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'links',
      title: t.linkConceptTitle,
      content: t.linkConceptContent,
      tags: ['concept', 'basics'],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'tags',
      title: t.tagConceptTitle,
      content: t.tagConceptContent,
      tags: ['organization'],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'markdown',
      title: t.markdownConceptTitle,
      content: t.markdownConceptContent,
      tags: ['features'],
      createdAt: now,
      updatedAt: now,
    },
  ];

  const links: KnowledgeLink[] = [
    { source: 'welcome', target: 'nodes' },
    { source: 'welcome', target: 'links' },
    { source: 'nodes', target: 'links' },
    { source: 'nodes', target: 'tags' },
    { source: 'welcome', target: 'markdown' },
  ];

  return {
    nodes,
    links,
  };
};
