/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { KnowledgeNode } from '../types';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';
import { Search, Plus, Network, List, Hash, HelpCircle, Download, Upload, Languages } from 'lucide-react';
import { Badge } from './ui/badge';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useTranslation } from '../LanguageContext';

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

interface SidebarProps {
  nodes: KnowledgeNode[];
  selectedNodeId: string | null;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onExport: () => void;
  onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  nodes,
  selectedNodeId,
  onSelect,
  onAdd,
  onExport,
  onImport
}) => {
  const { language, setLanguage, t } = useTranslation();
  const [search, setSearch] = useState('');
  const [filterTag, setFilterTag] = useState<string | null>(null);

  const tags = Array.from(new Set(nodes.flatMap(n => n.tags))).sort();

  const filteredNodes = nodes.filter(n => {
    const matchesSearch = n.title.toLowerCase().includes(search.toLowerCase()) ||
                         n.content.toLowerCase().includes(search.toLowerCase());
    const matchesTag = !filterTag || n.tags.includes(filterTag);
    return matchesSearch && matchesTag;
  });

  return (
    <div className="w-[280px] h-full flex flex-col bg-white border-r border-[#E5E7EB]">
      <div className="p-6 border-b border-gray-50 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.172-1.172a4 4 0 115.656 5.656l-1.172 1.172"/>
            </svg>
            <h1 className="text-lg font-bold tracking-tight text-gray-900">{t('appName')}</h1>
          </div>
          <Button size="icon" variant="ghost" className="h-8 w-8 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50" onClick={onAdd}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="pl-9 h-9 bg-gray-100 border-none text-sm focus-visible:bg-white focus-visible:ring-1 focus-visible:ring-indigo-600 transition-colors"
          />
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-8">
          <div className="space-y-3 px-2">
             <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold uppercase tracking-widest text-gray-400">
                  {t('tags')}
                </label>
                {filterTag && (
                  <button
                    onClick={() => setFilterTag(null)}
                    className="text-[10px] text-indigo-600 font-medium hover:underline"
                  >
                    {t('clear')}
                  </button>
                )}
             </div>
             <div className="flex flex-wrap gap-2">
                {tags.map(tag => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className={cn(
                      "cursor-pointer text-[11px] py-0.5 px-2.5 rounded-full transition-all border-none",
                      filterTag === tag 
                        ? "bg-indigo-600 text-white hover:bg-indigo-700" 
                        : "bg-[#EEF2FF] text-[#4338CA] hover:bg-indigo-100"
                    )}
                    onClick={() => setFilterTag(filterTag === tag ? null : tag)}
                  >
                    #{tag}
                  </Badge>
                ))}
                {tags.length === 0 && <span className="text-[10px] text-gray-400 italic">{t('noTags')}</span>}
             </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-widest text-gray-400 px-2 mb-2 block">
              {t('knowledgeBase')}
            </label>
            {filteredNodes.sort((a,b) => b.updatedAt - a.updatedAt).map(node => (
              <button
                key={node.id}
                onClick={() => onSelect(node.id)}
                className={cn(
                  "w-full text-left px-3 py-2.5 rounded-lg text-[13px] transition-all flex items-center gap-3 border border-transparent",
                  selectedNodeId === node.id
                    ? "bg-gray-100 text-gray-900 border-gray-100 shadow-sm"
                    : "text-gray-600 hover:bg-gray-50"
                )}
              >
                <div className={cn(
                  "h-2 w-2 rounded-full",
                  selectedNodeId === node.id ? "bg-indigo-600" : "bg-gray-300"
                )} />
                <span className="font-medium truncate flex-1">{node.title || t('untitled')}</span>
              </button>
            ))}
          </div>
        </div>
      </ScrollArea>

      <div className="p-4 border-t border-gray-50 flex flex-col gap-2">
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" className="flex-1 text-[11px] h-8 text-gray-500 hover:bg-gray-50" onClick={onExport}>
             <Download className="h-3 w-3 mr-1.5 text-gray-400" /> {t('export')}
          </Button>
          <div className="relative flex-1">
            <input
              type="file"
              id="import-graph"
              className="hidden"
              accept=".json"
              onChange={onImport}
            />
            <Button
              variant="ghost"
              size="sm"
              className="w-full text-[11px] h-8 text-gray-500 hover:bg-gray-50"
              onClick={() => document.getElementById('import-graph')?.click()}
            >
               <Upload className="h-3 w-3 mr-1.5 text-gray-400" /> {t('import')}
            </Button>
          </div>
        </div>
        <div className="flex items-center justify-between px-2 pt-2 border-t border-gray-50">
           <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 flex items-center gap-1.5">
             <Languages className="h-3 w-3" /> {t('language')}
           </span>
           <div className="flex gap-1">
              <button 
                onClick={() => setLanguage('en')}
                className={cn(
                  "text-[10px] font-bold px-1.5 py-0.5 rounded transition-colors",
                  language === 'en' ? "bg-indigo-100 text-indigo-700" : "text-gray-400 hover:text-gray-600"
                )}
              >
                EN
              </button>
              <button 
                onClick={() => setLanguage('zh')}
                className={cn(
                  "text-[10px] font-bold px-1.5 py-0.5 rounded transition-colors",
                  language === 'zh' ? "bg-indigo-100 text-indigo-700" : "text-gray-400 hover:text-gray-600"
                )}
              >
                中文
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};
