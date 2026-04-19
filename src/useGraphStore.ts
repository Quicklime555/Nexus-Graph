/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback, useEffect } from 'react';
import { KnowledgeNode, KnowledgeLink, GraphData } from './types';
import { saveGraph, loadGraph, createInitialData } from './lib/storage';
import { Language } from './lib/translations';

export const useGraphStore = (lang: Language = 'en') => {
  const [data, setData] = useState<GraphData>({ nodes: [], links: [] });
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const loadedData = loadGraph();
    if (loadedData.nodes.length === 0) {
      const initial = createInitialData(lang);
      setData(initial);
      saveGraph(initial);
    } else {
      setData(loadedData);
    }
    setIsInitialized(true);
  }, [lang]);

  useEffect(() => {
    if (isInitialized) {
      saveGraph(data);
    }
  }, [data, isInitialized]);

  const addNode = useCallback((title: string = 'New Node') => {
    const newNode: KnowledgeNode = {
      id: crypto.randomUUID(),
      title,
      content: '',
      tags: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setData((prev) => ({
      ...prev,
      nodes: [...prev.nodes, newNode],
    }));
    setSelectedNodeId(newNode.id);
    return newNode;
  }, []);

  const updateNode = useCallback((id: string, updates: Partial<KnowledgeNode>) => {
    setData((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) =>
        n.id === id ? { ...n, ...updates, updatedAt: Date.now() } : n
      ),
    }));
  }, []);

  const deleteNode = useCallback((id: string) => {
    setData((prev) => ({
      nodes: prev.nodes.filter((n) => n.id !== id),
      links: prev.links.filter((l) => l.source !== id && l.target !== id),
    }));
    if (selectedNodeId === id) setSelectedNodeId(null);
  }, [selectedNodeId]);

  const addLink = useCallback((source: string, target: string) => {
    if (source === target) return;
    setData((prev) => {
      // Avoid duplicates
      const exists = prev.links.find(
        (l) => (l.source === source && l.target === target) || (l.source === target && l.target === source)
      );
      if (exists) return prev;
      return {
        ...prev,
        links: [...prev.links, { source, target }],
      };
    });
  }, []);

  const removeLink = useCallback((source: string, target: string) => {
    setData((prev) => ({
      ...prev,
      links: prev.links.filter(
        (l) => !(l.source === source && l.target === target) && !(l.source === target && l.target === source)
      ),
    }));
  }, []);

  const linkExists = useCallback((id1: string, id2: string) => {
    return data.links.some(l => 
      (l.source === id1 && l.target === id2) || (l.source === id2 && l.target === id1) ||
      (typeof l.source === 'object' && (l.source as any).id === id1 && (l.target as any).id === id2) ||
      (typeof l.source === 'object' && (l.source as any).id === id2 && (l.target as any).id === id1)
    );
  }, [data.links]);

  const selectedNode = data.nodes.find((n) => n.id === selectedNodeId) || null;

  return {
    data,
    selectedNodeId,
    selectedNode,
    setSelectedNodeId,
    addNode,
    updateNode,
    deleteNode,
    addLink,
    removeLink,
    linkExists,
  };
};
