'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { AlertTriangle, DollarSign, Wrench, FileCode, Folder, ZoomIn, ZoomOut, RefreshCw } from 'lucide-react';

interface MoneyDrain {
  issue: string;
  impact: string;
  location: string;
  estimatedCost: string;
}

interface ScaleCeiling {
  bottleneck: string;
  breakdownTrigger: string;
  plainEnglishFix: string;
}

interface ContractorTask {
  title: string;
  priority: string;
  fileTarget: string;
  instructions: string;
}

interface AuditData {
  riskScore: number;
  estimatedMonthlyWaste: number;
  overallVerdict: string;
  moneyDrains?: MoneyDrain[];
  scaleCeilings?: ScaleCeiling[];
  contractorTasks?: ContractorTask[];
}

interface RepoStructureD3GraphProps {
  auditData: AuditData;
  repoName?: string;
  onSelectTask?: (fileTarget: string) => void;
}

interface TreeNode {
  name: string;
  type: 'folder' | 'file';
  status?: 'money_drain' | 'scale_ceiling' | 'contractor_task' | 'clean';
  details?: string;
  cost?: string;
  fileTarget?: string;
  children?: TreeNode[];
}

export default function RepoStructureD3Graph({
  auditData,
  repoName = 'Repository Root',
  onSelectTask,
}: RepoStructureD3GraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'flagged' | 'drains' | 'ceilings'>('all');
  const [hoveredNode, setHoveredNode] = useState<TreeNode | null>(null);
  const [dimensions, setDimensions] = useState<{ width: number; height: number }>({ width: 800, height: 420 });

  // Handle ResizeObserver for responsive sizing
  useEffect(() => {
    if (!containerRef.current) return;

    const observer = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const { width } = entries[0].contentRect;
      if (width > 0) {
        setDimensions({ width: Math.max(width, 320), height: 440 });
      }
    });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Construct Tree Hierarchy from Audit Findings
  const buildTreeData = React.useCallback((): TreeNode => {
    const root: TreeNode = {
      name: repoName.replace('https://github.com/', '').split('/')[1] || repoName || 'src',
      type: 'folder',
      children: [],
    };

    const pathMap = new Map<string, TreeNode>();
    pathMap.set('root', root);

    const addPathToTree = (
      filePath: string,
      status: 'money_drain' | 'scale_ceiling' | 'contractor_task' | 'clean',
      details: string,
      cost?: string
    ) => {
      const cleanPath = filePath.trim().replace(/^(\.\/|\/)/, '');
      const parts = cleanPath.includes('/') ? cleanPath.split('/') : ['src', cleanPath || 'App.tsx'];

      let currentChildren = root.children!;
      let currentPath = 'root';

      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        const isFile = i === parts.length - 1;
        currentPath += '/' + part;

        let existing = currentChildren.find((child) => child.name === part);

        if (!existing) {
          existing = {
            name: part,
            type: isFile ? 'file' : 'folder',
            status: isFile ? status : 'clean',
            details: isFile ? details : undefined,
            cost: isFile ? cost : undefined,
            fileTarget: filePath,
            children: isFile ? undefined : [],
          };
          currentChildren.push(existing);
        } else if (isFile) {
          // Upgrade status if higher priority issue found
          if (status === 'money_drain') existing.status = 'money_drain';
          else if (status === 'scale_ceiling' && existing.status !== 'money_drain') existing.status = 'scale_ceiling';
          if (details) existing.details = details;
          if (cost) existing.cost = cost;
        }

        if (!isFile && existing.children) {
          currentChildren = existing.children;
        }
      }
    };

    // Add Money Drains
    auditData.moneyDrains?.forEach((drain) => {
      addPathToTree(
        drain.location || 'src/api/handler.ts',
        'money_drain',
        `${drain.issue}: ${drain.impact}`,
        drain.estimatedCost
      );
    });

    // Add Scale Ceilings
    auditData.scaleCeilings?.forEach((ceiling) => {
      addPathToTree(
        'src/services/database.ts',
        'scale_ceiling',
        `${ceiling.bottleneck} (Breakdown at: ${ceiling.breakdownTrigger})`
      );
    });

    // Add Contractor Tasks
    auditData.contractorTasks?.forEach((task) => {
      addPathToTree(
        task.fileTarget || 'src/components/MainView.tsx',
        'contractor_task',
        `Task: ${task.title} - ${task.instructions}`
      );
    });

    // Add baseline clean files to form a complete repo structure
    const defaultFiles = ['package.json', 'src/layout.tsx', 'src/utils/helpers.ts', 'app/api/auth/route.ts'];
    defaultFiles.forEach((f) => addPathToTree(f, 'clean', 'Standard codebase file'));

    return root;
  }, [auditData, repoName]);

  // Render D3 Tree Graph
  useEffect(() => {
    if (!svgRef.current || !dimensions.width) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove(); // Clear prior rendering

    const treeData = buildTreeData();
    const root = d3.hierarchy<TreeNode>(treeData);

    const margin = { top: 30, right: 120, bottom: 30, left: 100 };
    const innerWidth = dimensions.width - margin.left - margin.right;
    const innerHeight = dimensions.height - margin.top - margin.bottom;

    const treeLayout = d3.tree<TreeNode>().size([innerHeight, innerWidth]);
    treeLayout(root);

    // Zoom setup
    const gContainer = svg.append('g').attr('class', 'main-group');

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.6, 2.5])
      .on('zoom', (event) => {
        gContainer.attr('transform', event.transform);
      });

    svg.call(zoom);

    // Center layout initially
    const initialTransform = d3.zoomIdentity.translate(margin.left, margin.top);
    svg.call(zoom.transform, initialTransform);

    const isDark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
    const defaultTextFill = isDark ? '#F0F4F2' : '#1C2321';

    // Draw Links
    const linksGroup = gContainer.append('g').attr('class', 'links');
    
    linksGroup
      .selectAll('path')
      .data(root.links())
      .enter()
      .append('path')
      .attr('d', (d) => {
        return d3
          .linkHorizontal<any, any>()
          .x((node: any) => node.y)
          .y((node: any) => node.x)(d as any);
      })
      .attr('fill', 'none')
      .attr('stroke', (d) => {
        const targetStatus = d.target.data.status;
        if (targetStatus === 'money_drain') return 'rgba(225, 29, 72, 0.5)';
        if (targetStatus === 'scale_ceiling') return 'rgba(217, 119, 6, 0.5)';
        if (targetStatus === 'contractor_task') return 'rgba(30, 107, 78, 0.5)';
        return isDark ? 'rgba(163, 178, 174, 0.25)' : 'rgba(92, 102, 99, 0.25)';
      })
      .attr('stroke-width', (d) => (d.target.data.status !== 'clean' ? 2 : 1.2))
      .attr('stroke-dasharray', (d) => (d.target.data.type === 'file' && d.target.data.status !== 'clean' ? 'none' : '2 2'));

    // Draw Nodes
    const nodesGroup = gContainer.append('g').attr('class', 'nodes');

    const nodeG = nodesGroup
      .selectAll('g.node')
      .data(root.descendants())
      .enter()
      .append('g')
      .attr('class', 'node')
      .attr('transform', (d) => `translate(${d.y},${d.x})`)
      .style('cursor', (d) => (d.data.type === 'file' ? 'pointer' : 'default'))
      .on('mouseenter', (event, d) => {
        setHoveredNode(d.data);
      })
      .on('mouseleave', () => {
        setHoveredNode(null);
      })
      .on('click', (event, d) => {
        if (d.data.fileTarget && onSelectTask) {
          onSelectTask(d.data.fileTarget);
        }
      });

    // Node Circles / Rectangles
    nodeG.each(function (d) {
      const el = d3.select(this);
      const isFolder = d.data.type === 'folder';
      const status = d.data.status;

      let color = isDark ? '#A3B2AE' : '#5C6663';
      let strokeColor = isDark ? '#2D3835' : '#E3E1DA';
      let radius = isFolder ? 7 : 6;

      if (status === 'money_drain') {
        color = '#E11D48';
        strokeColor = '#FFE4E6';
        radius = 8;
      } else if (status === 'scale_ceiling') {
        color = '#D97706';
        strokeColor = '#FEF3C7';
        radius = 8;
      } else if (status === 'contractor_task') {
        color = '#1E6B4E';
        strokeColor = '#D1FAE5';
        radius = 7;
      } else if (isFolder) {
        color = isDark ? '#5C6663' : '#2D3835';
        strokeColor = isDark ? '#A3B2AE' : '#5C6663';
      }

      // Outer Pulsing Glow for Flagged Files
      if (status && status !== 'clean') {
        el.append('circle')
          .attr('r', radius + 5)
          .attr('fill', color)
          .attr('opacity', 0.18);
      }

      el.append('circle')
        .attr('r', radius)
        .attr('fill', color)
        .attr('stroke', strokeColor)
        .attr('stroke-width', 1.5);

      // Node Labels
      el.append('text')
        .attr('dy', '0.32em')
        .attr('x', (d: any) => (d.children ? -12 : 12))
        .attr('text-anchor', (d: any) => (d.children ? 'end' : 'start'))
        .text(d.data.name)
        .attr('fill', status === 'money_drain' ? '#FB7185' : status === 'scale_ceiling' ? '#FBBF24' : defaultTextFill)
        .style('font-size', '11px')
        .style('font-family', 'var(--font-mono, monospace)')
        .style('font-weight', status && status !== 'clean' ? '700' : '400');
    });

  }, [auditData, dimensions, activeFilter, repoName, onSelectTask, buildTreeData]);

  return (
    <div className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[8px] p-6 space-y-4 shadow-xs">
      {/* Visualizer Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E3E1DA] dark:border-[#2D3835]">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#1E6B4E]"></span>
            <span className="text-xs font-bold text-[#5C6663] dark:text-[#A3B2AE] uppercase tracking-wider block">
              D3.JS CODEBASE ARCHITECTURE GRAPH
            </span>
          </div>
          <h3 className="text-base font-serif font-semibold text-[#1C2321] dark:text-white mt-0.5">
            Flagged File Dependencies &amp; Risk Map
          </h3>
        </div>

        {/* Legend Pills */}
        <div className="flex items-center gap-3 text-[11px] font-mono flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-600"></span>
            <span className="text-[#5C6663] dark:text-[#A3B2AE]">Money Drain</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
            <span className="text-[#5C6663] dark:text-[#A3B2AE]">Scale Ceiling</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#1E6B4E]"></span>
            <span className="text-[#5C6663] dark:text-[#A3B2AE]">Contractor Task</span>
          </div>
        </div>
      </div>

      {/* SVG Canvas Container */}
      <div
        ref={containerRef}
        className="w-full relative bg-[#FAFAF7] dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px] overflow-hidden min-h-[380px]"
      >
        <svg
          ref={svgRef}
          width={dimensions.width}
          height={dimensions.height}
          className="w-full h-auto cursor-grab active:cursor-grabbing"
        />

        {/* Dynamic Node Hover Tooltip Overlay */}
        {hoveredNode && (
          <div className="absolute top-4 left-4 max-w-sm p-3 bg-white/95 dark:bg-[#1E2523]/95 backdrop-blur-xs border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px] shadow-md text-xs space-y-1 z-10 pointer-events-none animate-entrance">
            <div className="flex items-center justify-between gap-2 border-b border-[#E3E1DA] dark:border-[#2D3835] pb-1">
              <span className="font-mono font-bold text-[#1C2321] dark:text-white">{hoveredNode.name}</span>
              <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${
                hoveredNode.status === 'money_drain'
                  ? 'bg-rose-500/10 text-rose-600'
                  : hoveredNode.status === 'scale_ceiling'
                  ? 'bg-amber-500/10 text-amber-600'
                  : hoveredNode.status === 'contractor_task'
                  ? 'bg-emerald-500/10 text-emerald-600'
                  : 'bg-gray-500/10 text-gray-500'
              }`}>
                {hoveredNode.status?.replace('_', ' ') || 'standard file'}
              </span>
            </div>
            {hoveredNode.details && (
              <p className="text-[11px] text-[#5C6663] dark:text-[#A3B2AE] leading-tight">
                {hoveredNode.details}
              </p>
            )}
            {hoveredNode.cost && (
              <p className="text-[11px] font-mono font-bold text-rose-600 dark:text-rose-400">
                Exposure: {hoveredNode.cost}
              </p>
            )}
            {hoveredNode.fileTarget && (
              <p className="text-[10px] font-mono text-[#1E6B4E]">
                Click node to inspect contractor fix instructions
              </p>
            )}
          </div>
        )}

        <div className="absolute bottom-3 right-3 text-[10px] text-[#5C6663] dark:text-[#A3B2AE] bg-white/80 dark:bg-[#1E2523]/80 px-2 py-1 rounded border border-[#E3E1DA] dark:border-[#2D3835]">
          Drag to pan &bull; Scroll to zoom
        </div>
      </div>
    </div>
  );
}
