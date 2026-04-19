/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { KnowledgeNode } from '../types';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { ScrollArea } from './ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { X, Save, Trash2, Plus, Link as LinkIcon } from 'lucide-react';
import { SafeMarkdown } from './SafeMarkdown';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from './ui/command';
import { useTranslation } from '../LanguageContext';

interface NodeEditorProps {
  node: KnowledgeNode;
  allNodes: KnowledgeNode[];
  onUpdate: (id: string, updates: Partial<KnowledgeNode>) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
  onConnect: (targetId: string) => void;
  onDisconnect: (sourceId: string, targetId: string) => void;
  onLinkExists: (id1: string, id2: string) => boolean;
}

export const NodeEditor: React.FC<NodeEditorProps> = ({
  node,
  allNodes,
  onUpdate,
  onDelete,
  onClose,
  onConnect,
  onDisconnect,
  onLinkExists,
}) => {
  const { t } = useTranslation();
  const [title, setTitle] = useState(node.title);
  const [content, setContent] = useState(node.content);
  const [tagInput, setTagInput] = useState('');

  // Sync state when node changes
  useEffect(() => {
    setTitle(node.title);
    setContent(node.content);
  }, [node]);

  const handleSave = () => {
    onUpdate(node.id, { title, content });
  };

  const addTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      const newTags = Array.from(new Set([...node.tags, tagInput.trim()]));
      onUpdate(node.id, { tags: newTags });
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    onUpdate(node.id, { tags: node.tags.filter((t) => t !== tag) });
  };

  return (
    <div className="flex flex-col h-full bg-white border-l border-[#E5E7EB] shadow-sm animate-in slide-in-from-right duration-300">
      <div className="flex items-center justify-between p-6 border-b border-gray-50">
        <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-[0.2em]">{t('activeNode')}</span>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 text-gray-400">
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-6 space-y-8">
          <div className="space-y-4">
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleSave}
              className="text-2xl font-bold border-none px-0 h-auto focus-visible:ring-0 shadow-none leading-tight"
              placeholder={t('title')}
            />

            <div className="space-y-3">
              <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{t('tags')}</label>
              <div className="flex flex-wrap gap-2">
                {node.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="bg-[#EEF2FF] text-[#4338CA] border-none px-2.5 py-0.5 rounded-full text-[11px] gap-1.5 transition-all hover:bg-indigo-100">
                    #{tag}
                    <button onClick={() => removeTag(tag)} className="text-[#4338CA]/50 hover:text-[#4338CA]">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <Input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={addTag}
                placeholder="Add tag..."
                className="h-8 text-xs bg-gray-50 border-none px-3 focus-visible:bg-white focus-visible:ring-1 focus-visible:ring-indigo-600"
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{t('content')}</label>
            <Tabs defaultValue="preview" className="w-full">
              <TabsList className="flex gap-4 p-0 bg-transparent h-auto mb-4 border-b border-gray-100 rounded-none w-full">
                <TabsTrigger value="preview" onClick={handleSave} className="px-0 pb-2 text-xs font-semibold uppercase tracking-wider rounded-none bg-transparent data-[state=active]:bg-transparent data-[state=active]:text-indigo-600 data-[state=active]:border-b-2 data-[state=active]:border-indigo-600 shadow-none border-b-2 border-transparent">{t('view')}</TabsTrigger>
                <TabsTrigger value="edit" className="px-0 pb-2 text-xs font-semibold uppercase tracking-wider rounded-none bg-transparent data-[state=active]:bg-transparent data-[state=active]:text-indigo-600 data-[state=active]:border-b-2 data-[state=active]:border-indigo-600 shadow-none border-b-2 border-transparent">{t('edit')}</TabsTrigger>
              </TabsList>
              <TabsContent value="edit" className="mt-0">
                <Textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  onBlur={handleSave}
                  className="min-h-[240px] font-sans text-[13px] leading-relaxed bg-gray-50 border-none p-4 rounded-lg focus-visible:bg-white focus-visible:ring-1 focus-visible:ring-indigo-600 transition-colors"
                  placeholder="Notes in Markdown..."
                />
              </TabsContent>
              <TabsContent value="preview" className="mt-0 min-h-[240px]">
                <div className="text-gray-600">
                  <SafeMarkdown content={content || t('noContent')} />
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <div className="pt-8 border-t border-gray-100 space-y-6">
            <div className="space-y-4">
              <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{t('internalLinks')}</label>
              <div className="grid grid-cols-1 gap-2">
                {allNodes.filter(n => n.id !== node.id && (onLinkExists(node.id, n.id))).map(linkedNode => (
                  <div key={linkedNode.id} className="flex items-center justify-between p-2.5 rounded-lg bg-gray-50 border border-transparent group hover:bg-indigo-50 hover:border-indigo-100 transition-all">
                    <span className="text-xs font-medium text-gray-700 truncate group-hover:text-indigo-700 flex items-center gap-2">
                      <span className="text-indigo-300 group-hover:text-indigo-500">→</span>
                      {linkedNode.title}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 hover:bg-transparent"
                      onClick={() => onDisconnect(node.id, linkedNode.id)}
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
                <Popover>
                  <PopoverTrigger className="w-full">
                    <div className="flex items-center justify-center w-full px-3 py-1 text-[11px] h-9 border border-dashed border-gray-200 text-gray-400 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50 transition-all rounded-md cursor-pointer font-medium">
                      <Plus className="h-3 w-3 mr-1.5" />
                      {t('addLink')}
                    </div>
                  </PopoverTrigger>
                  <PopoverContent className="p-0 w-64 border-gray-100 shadow-xl" align="end">
                    <Command className="bg-white">
                      <CommandInput placeholder={t('searchNodes')} className="text-xs h-9" />
                      <CommandList>
                        <CommandEmpty className="text-xs py-3 text-gray-400">{t('noNodesFound')}</CommandEmpty>
                        <CommandGroup>
                          {allNodes
                            .filter(n => n.id !== node.id && !onLinkExists(node.id, n.id))
                            .map(n => (
                              <CommandItem
                                key={n.id}
                                value={n.title}
                                onSelect={() => {
                                  onConnect(n.id);
                                }}
                                className="text-xs py-2 px-3 aria-selected:bg-indigo-50 aria-selected:text-indigo-700 cursor-pointer"
                              >
                                {n.title}
                              </CommandItem>
                            ))
                          }
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="flex justify-between items-center pt-2">
               <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{t('actions')}</label>
               <Button
                variant="ghost"
                size="sm"
                className="h-8 text-xs text-gray-400 hover:text-red-600 hover:bg-red-50"
                onClick={() => onDelete(node.id)}
              >
                <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                {t('discard')}
              </Button>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
};
