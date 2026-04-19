/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useMemo } from 'react';
import * as d3 from 'd3';
import { KnowledgeNode, KnowledgeLink } from '../types';

import { useTranslation } from '../LanguageContext';

interface GraphCanvasProps {
  nodes: KnowledgeNode[];
  links: KnowledgeLink[];
  selectedNodeId: string | null;
  onNodeClick: (node: KnowledgeNode) => void;
  onNodeDrag: (nodeId: string, x: number, y: number) => void;
}

export const GraphCanvas: React.FC<GraphCanvasProps> = ({
  nodes,
  links,
  selectedNodeId,
  onNodeClick,
  onNodeDrag,
}) => {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const simulationRef = useRef<d3.Simulation<KnowledgeNode, d3.SimulationLinkDatum<KnowledgeNode>> | null>(null);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const g = svg.append('g');

    // Zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>().on('zoom', (event) => {
      g.attr('transform', event.transform);
    });
    svg.call(zoom);

    // Forces
    const simulation = d3.forceSimulation<KnowledgeNode>(nodes)
      .force('link', d3.forceLink<KnowledgeNode, d3.SimulationLinkDatum<KnowledgeNode>>(links)
        .id((d) => d.id)
        .distance(120))
      .force('charge', d3.forceManyBody().strength(-200))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(40));

    simulationRef.current = simulation;

    // Links
    const link = g.append('g')
      .attr('stroke', '#D1D5DB')
      .attr('stroke-opacity', 0.8)
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke-width', 1.5);

    // Nodes
    const node = g.append('g')
      .selectAll('.node')
      .data(nodes)
      .join('g')
      .attr('class', 'graph-node')
      .call(d3.drag<SVGGElement, KnowledgeNode>()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended))
      .on('click', (event, d) => {
        event.stopPropagation();
        onNodeClick(d);
      });

    node.append('circle')
      .attr('r', (d) => (d.id === selectedNodeId ? 10 : 7))
      .attr('fill', (d) => (d.id === selectedNodeId ? '#6366F1' : '#94A3B8'))
      .attr('stroke', '#fff')
      .attr('stroke-width', (d) => (d.id === selectedNodeId ? 3 : 2))
      .style('transition', 'all 0.2s ease');

    node.append('text')
      .attr('dx', 14)
      .attr('dy', '.35em')
      .text((d) => d.title)
      .attr('font-size', (d) => (d.id === selectedNodeId ? '14px' : '12px'))
      .attr('font-weight', (d) => (d.id === selectedNodeId ? '600' : '400'))
      .attr('fill', (d) => (d.id === selectedNodeId ? '#111827' : '#4B5563'))
      .style('pointer-events', 'none');

    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      node.attr('transform', (d: any) => `translate(${d.x},${d.y})`);
    });

    function dragstarted(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event: any, d: any) {
      d.fx = event.x;
      d.fy = event.y;
      onNodeDrag(d.id, event.x, event.y);
    }

    function dragended(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0);
      // d.fx = null;
      // d.fy = null;
    }

    return () => {
      simulation.stop();
    };
  }, [nodes, links, selectedNodeId]); // Re-run when nodes/links change

  // Handle container resize
  useEffect(() => {
    if (!containerRef.current || !simulationRef.current) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        simulationRef.current?.force('center', d3.forceCenter(width / 2, height / 2));
        simulationRef.current?.alpha(0.3).restart();
      }
    });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="w-full h-full bg-[#F9FAFB] relative overflow-hidden" style={{ backgroundImage: 'radial-gradient(#E5E7EB 1px, transparent 1px)', backgroundSize: '24px 24px' }}>
      <svg ref={svgRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between text-[11px] text-gray-400 bg-white/50 backdrop-blur-sm px-4 py-2 rounded-full border border-gray-100 shadow-sm pointer-events-none">
        <div className="flex gap-4">
          <span>{t('dragMove')}</span>
          <span>{t('scrollZoom')}</span>
        </div>
        <div className="flex gap-4 hidden md:flex">
          <span>{nodes.length} {t('nodesCount')}</span>
          <span>{links.length} {t('linksCount')}</span>
        </div>
      </div>
    </div>
  );
};
