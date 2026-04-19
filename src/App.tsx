/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { useGraphStore } from './useGraphStore';
import { Sidebar } from './components/Sidebar';
import { GraphCanvas } from './components/GraphCanvas';
import { NodeEditor } from './components/NodeEditor';
import { TooltipProvider } from './components/ui/tooltip';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner';
import { Button } from './components/ui/button';
import { Plus, Maximize, Minimize, Settings, GitFork } from 'lucide-react';
import { useTranslation } from './LanguageContext';

export default function App() {
  const { language, t } = useTranslation();
  const {
    data,
    selectedNode,
    selectedNodeId,
    setSelectedNodeId,
    addNode,
    updateNode,
    deleteNode,
    addLink,
    removeLink,
    linkExists
  } = useGraphStore(language);

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleNodeClick = (node: any) => {
    setSelectedNodeId(node.id);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexus-graph-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t('exportSuccess'));
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        if (imported.nodes && Array.isArray(imported.nodes)) {
          toast.success(t('importSuccess'));
          localStorage.setItem('nexus-graph-data', JSON.stringify(imported));
          window.location.reload(); 
        }
      } catch (err) {
        toast.error(t('importError'));
      }
    };
    reader.readAsText(file);
  };

  const handleConnectNodes = (targetId: string) => {
    if (selectedNodeId && targetId !== selectedNodeId) {
      addLink(selectedNodeId, targetId);
      const targetNode = data.nodes.find(n => n.id === targetId);
      toast.success(`${t('connectedTo')} ${targetNode?.title}`);
    }
  };

  return (
    <TooltipProvider>
      <div className="flex h-screen w-screen overflow-hidden bg-[#F9FAFB] font-sans selection:bg-indigo-100 selection:text-indigo-900">
        <Sidebar
          nodes={data.nodes}
          selectedNodeId={selectedNodeId}
          onSelect={setSelectedNodeId}
          onAdd={() => addNode(t('untitled'))}
          onExport={handleExport}
          onImport={handleImport}
        />

        <main className="flex-1 relative flex flex-col min-w-0">
          <div className="absolute top-6 left-6 z-10 flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="bg-white shadow-sm border border-gray-200 px-3 py-1.5 rounded-lg text-sm font-medium flex items-center hover:bg-gray-50 transition-all"
              onClick={() => addNode(t('untitled'))}
            >
              <Plus className="h-4 w-4 mr-2 text-indigo-600" />
              {t('newConcept')}
            </Button>
          </div>

          <div className="flex-1 min-h-0">
            <GraphCanvas
              nodes={data.nodes}
              links={data.links}
              selectedNodeId={selectedNodeId}
              onNodeClick={handleNodeClick}
              onNodeDrag={(id, x, y) => {}}
            />
          </div>
        </main>

        {selectedNode && (
          <aside className="w-80 flex-shrink-0 z-20">
            <NodeEditor
              node={selectedNode}
              allNodes={data.nodes}
              onUpdate={updateNode}
              onDelete={deleteNode}
              onClose={() => setSelectedNodeId(null)}
              onConnect={handleConnectNodes}
              onDisconnect={removeLink}
              onLinkExists={linkExists}
            />
          </aside>
        )}

        <Toaster position="bottom-right" richColors />
      </div>
    </TooltipProvider>
  );
}

