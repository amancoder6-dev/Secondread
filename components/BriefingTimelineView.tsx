'use client';

import React, { useState, useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { BriefingRecord } from '@/lib/firebase';
import {
  TrendingDown,
  TrendingUp,
  Clock,
  GitCommit,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  Sparkles,
  ArrowRight,
  Filter,
} from 'lucide-react';

interface BriefingTimelineViewProps {
  briefings: BriefingRecord[];
  onSelectBriefing: (briefing: any) => void;
}

export default function BriefingTimelineView({
  briefings,
  onSelectBriefing,
}: BriefingTimelineViewProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartSvgRef = useRef<SVGSVGElement>(null);

  // Group briefings by repository URL
  const repoGroups = React.useMemo(() => {
    const groups: { [key: string]: BriefingRecord[] } = {};
    briefings.forEach((record) => {
      const repoKey = record.repoUrl || 'Custom Code Snippets';
      if (!groups[repoKey]) groups[repoKey] = [];
      groups[repoKey].push(record);
    });

    // Sort each group chronologically (oldest first for timeline)
    Object.keys(groups).forEach((key) => {
      groups[key].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
    });

    return groups;
  }, [briefings]);

  const repoNames = Object.keys(repoGroups);
  const [selectedRepo, setSelectedRepo] = useState<string>('');

  const activeRepo = selectedRepo && repoGroups[selectedRepo] ? selectedRepo : repoNames[0] || 'Custom Code Snippets';

  const currentTimeline = React.useMemo(() => {
    return repoGroups[activeRepo] || [];
  }, [repoGroups, activeRepo]);

  // D3 Chart for Risk Score Trend
  useEffect(() => {
    if (!chartSvgRef.current || currentTimeline.length < 1) return;

    const svg = d3.select(chartSvgRef.current);
    svg.selectAll('*').remove();

    const width = chartContainerRef.current?.clientWidth || 600;
    const height = 180;
    const margin = { top: 20, right: 30, bottom: 30, left: 40 };

    const chartData = currentTimeline.map((item, idx) => {
      const finding = item.findings?.[0] || {};
      return {
        index: idx + 1,
        date: new Date(item.createdAt),
        riskScore: finding.riskScore ?? 50,
        waste: finding.estimatedMonthlyWaste ?? 0,
        raw: finding,
      };
    });

    const xScale = d3
      .scaleLinear()
      .domain([1, Math.max(chartData.length, 2)])
      .range([margin.left, width - margin.right]);

    const yScale = d3.scaleLinear().domain([0, 100]).range([height - margin.bottom, margin.top]);

    const g = svg.append('g');

    const isDark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
    const axisColor = isDark ? '#A3B2AE' : '#5C6663';
    const pointBorder = isDark ? '#1E2523' : '#FFFFFF';

    // Draw grid lines
    g.append('g')
      .attr('class', 'grid')
      .attr('transform', `translate(0,${height - margin.bottom})`)
      .call(
        d3
          .axisBottom(xScale)
          .ticks(chartData.length)
          .tickFormat((d) => `Audit #${d}`)
      )
      .attr('color', axisColor)
      .attr('font-size', '10px');

    g.append('g')
      .attr('class', 'grid')
      .attr('transform', `translate(${margin.left},0)`)
      .call(d3.axisLeft(yScale).ticks(5).tickFormat((d) => `${d}`))
      .attr('color', axisColor)
      .attr('font-size', '10px');

    // Line generator
    const line = d3
      .line<{ index: number; riskScore: number }>()
      .x((d) => xScale(d.index))
      .y((d) => yScale(d.riskScore))
      .curve(d3.curveMonotoneX);

    // Area generator for smooth fill below line
    const area = d3
      .area<{ index: number; riskScore: number }>()
      .x((d) => xScale(d.index))
      .y0(height - margin.bottom)
      .y1((d) => yScale(d.riskScore))
      .curve(d3.curveMonotoneX);

    // Gradient definition
    const gradient = svg
      .append('defs')
      .append('linearGradient')
      .attr('id', 'scoreGradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');

    gradient.append('stop').attr('offset', '0%').attr('stop-color', '#1E6B4E').attr('stop-opacity', 0.3);
    gradient.append('stop').attr('offset', '100%').attr('stop-color', '#1E6B4E').attr('stop-opacity', 0.0);

    // Render Area Fill
    g.append('path').datum(chartData).attr('fill', 'url(#scoreGradient)').attr('d', area);

    // Render Line Path
    g.append('path')
      .datum(chartData)
      .attr('fill', 'none')
      .attr('stroke', '#1E6B4E')
      .attr('stroke-width', 2.5)
      .attr('d', line);

    // Render Data Points
    g.selectAll('.data-point')
      .data(chartData)
      .enter()
      .append('circle')
      .attr('cx', (d) => xScale(d.index))
      .attr('cy', (d) => yScale(d.riskScore))
      .attr('r', 5)
      .attr('fill', (d) => (d.riskScore > 65 ? '#E11D48' : d.riskScore > 35 ? '#D97706' : '#1E6B4E'))
      .attr('stroke', pointBorder)
      .attr('stroke-width', 2);
  }, [currentTimeline, selectedRepo]);

  if (briefings.length === 0) {
    return (
      <div className="p-8 text-center text-[#5C6663] dark:text-[#A3B2AE]">
        No briefings recorded for timeline evolution view.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Repository Filter Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[8px] p-4">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-[#1E6B4E]" />
          <span className="text-xs font-bold text-[#5C6663] dark:text-[#A3B2AE] uppercase tracking-wider">
            Select Repository Timeline:
          </span>
        </div>

        <select
          value={activeRepo}
          onChange={(e) => setSelectedRepo(e.target.value)}
          className="px-3 py-1.5 bg-[#FAFAF7] dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded text-xs font-mono font-bold text-[#1C2321] dark:text-white focus:outline-none"
        >
          {repoNames.map((name) => (
            <option key={name} value={name}>
              {name} ({repoGroups[name].length} audits)
            </option>
          ))}
        </select>
      </div>

      {/* D3 Score Progression Trend Chart */}
      <div
        ref={chartContainerRef}
        className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[8px] p-6 space-y-3"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-serif font-semibold text-[#1C2321] dark:text-white">
            Risk Rating Evolution Trend
          </h3>
          <span className="text-xs font-mono text-[#1E6B4E] dark:text-emerald-400">
            {currentTimeline.length} Audits Tracked
          </span>
        </div>

        <svg ref={chartSvgRef} className="w-full h-[180px]" />
      </div>

      {/* Chronological Timeline Milestone Nodes */}
      <div className="space-y-4 relative before:absolute before:left-6 before:top-4 before:bottom-4 before:w-0.5 before:bg-[#E3E1DA] dark:before:bg-[#2D3835]">
        {currentTimeline.map((item, idx) => {
          const finding = item.findings?.[0] || {};
          const prevFinding = idx > 0 ? currentTimeline[idx - 1].findings?.[0] || {} : null;

          const riskDelta =
            prevFinding && prevFinding.riskScore !== undefined && finding.riskScore !== undefined
              ? finding.riskScore - prevFinding.riskScore
              : null;

          const dateStr = new Date(item.createdAt).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          });

          return (
            <div key={item.id || idx} className="relative pl-12">
              {/* Timeline Connector Dot */}
              <div className="absolute left-3.5 top-5 -translate-x-1/2 w-5 h-5 rounded-full bg-white dark:bg-[#1E2523] border-2 border-[#1E6B4E] flex items-center justify-center z-10">
                <span className="w-2 h-2 rounded-full bg-[#1E6B4E]"></span>
              </div>

              <div className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[8px] p-5 space-y-3 hover:border-[#1E6B4E] transition-all shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E3E1DA] dark:border-[#2D3835] pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-[#1E6B4E]">Audit #{idx + 1}</span>
                    <span className="text-xs text-[#5C6663] dark:text-[#A3B2AE] font-mono">&bull; {dateStr}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    {riskDelta !== null && (
                      <span
                        className={`text-xs font-mono font-bold px-2 py-0.5 rounded flex items-center gap-1 ${
                          riskDelta < 0
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                            : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {riskDelta < 0 ? (
                          <>
                            <TrendingDown className="w-3.5 h-3.5" />
                            <span>{Math.abs(riskDelta)} pts risk reduction</span>
                          </>
                        ) : (
                          <>
                            <TrendingUp className="w-3.5 h-3.5" />
                            <span>+{riskDelta} pts risk increase</span>
                          </>
                        )}
                      </span>
                    )}

                    <span className="text-xs font-bold text-[#1C2321] dark:text-white bg-[#FAFAF7] dark:bg-[#151A18] px-2.5 py-1 rounded border border-[#E3E1DA] dark:border-[#2D3835]">
                      Risk Score: {finding.riskScore}/100
                    </span>
                  </div>
                </div>

                {finding.overallVerdict && (
                  <p className="text-xs text-[#5C6663] dark:text-[#A3B2AE] leading-relaxed">
                    {finding.overallVerdict}
                  </p>
                )}

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs font-mono font-bold text-rose-600 dark:text-rose-400">
                    Cloud Waste: ${finding.estimatedMonthlyWaste}/mo
                  </span>

                  <button
                    onClick={() => onSelectBriefing(finding)}
                    className="btn-secondary text-xs px-3 py-1 flex items-center gap-1 cursor-pointer"
                  >
                    <span>Inspect Briefing</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
