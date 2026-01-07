import React, { useState } from 'react';

const TradeoffTriangle = () => {
  const [selected, setSelected] = useState([]);
  const [showConsequence, setShowConsequence] = useState(false);
  const [hoveredVertex, setHoveredVertex] = useState(null);
  const [riskLevel, setRiskLevel] = useState(50);

  const vertices = {
    performance: { x: 200, y: 60, label: 'Performance', color: '#3B82F6', icon: '🔭' },
    cost: { x: 60, y: 320, label: 'Cost', color: '#10B981', icon: '💰' },
    schedule: { x: 340, y: 320, label: 'Schedule', color: '#F59E0B', icon: '📅' }
  };

  const consequences = {
    'cost-performance': {
      sacrifice: 'Schedule',
      result: 'Extended timelines with repeated delays',
      example: 'JWST: Originally 2007 launch → 2021 actual. 14-year delay to achieve 6.5m mirror.',
      riskChange: 30
    },
    'performance-schedule': {
      sacrifice: 'Cost',
      result: 'Budget overruns, need more funding',
      example: 'Hubble: $400M estimate → $4.7B at launch, plus $2B+ in servicing missions.',
      riskChange: 20
    },
    'cost-schedule': {
      sacrifice: 'Performance',
      result: 'Reduced capabilities or descoped instruments',
      example: 'Kepler: Fixed field-of-view instead of full-sky survey to meet budget.',
      riskChange: -10
    }
  };

  const toggleSelection = (vertex) => {
    setShowConsequence(false);
    if (selected.includes(vertex)) {
      setSelected(selected.filter(v => v !== vertex));
    } else if (selected.length < 2) {
      const newSelected = [...selected, vertex];
      setSelected(newSelected);
      if (newSelected.length === 2) {
        setTimeout(() => setShowConsequence(true), 300);
        const key = newSelected.sort().join('-');
        const consequence = consequences[key];
        if (consequence) {
          setRiskLevel(Math.min(100, Math.max(0, 50 + consequence.riskChange)));
        }
      }
    } else {
      setSelected([vertex]);
    }
  };

  const getConsequence = () => {
    if (selected.length !== 2) return null;
    const key = [...selected].sort().join('-');
    return consequences[key];
  };

  const reset = () => {
    setSelected([]);
    setShowConsequence(false);
    setRiskLevel(50);
  };

  const consequence = getConsequence();
  const sacrificedVertex = consequence ? 
    Object.keys(vertices).find(v => !selected.includes(v)) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8 flex flex-col items-center">
      <div className="max-w-4xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            The Tradeoff Triangle
          </h1>
          <p className="text-slate-400 text-lg">
            Click any two corners — design is choosing what to sacrifice
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-center justify-center">
          {/* Triangle SVG */}
          <div className="relative">
            <svg width="400" height="400" className="drop-shadow-2xl">
              {/* Glow effects */}
              <defs>
                <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
                <linearGradient id="triangleFill" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#1e293b" stopOpacity="0.8"/>
                  <stop offset="100%" stopColor="#0f172a" stopOpacity="0.9"/>
                </linearGradient>
              </defs>

              {/* Triangle body */}
              <polygon
                points={`${vertices.performance.x},${vertices.performance.y} ${vertices.cost.x},${vertices.cost.y} ${vertices.schedule.x},${vertices.schedule.y}`}
                fill="url(#triangleFill)"
                stroke="#475569"
                strokeWidth="2"
                className="transition-all duration-300"
              />

              {/* Connection lines when selected */}
              {selected.length === 2 && (
                <line
                  x1={vertices[selected[0]].x}
                  y1={vertices[selected[0]].y}
                  x2={vertices[selected[1]].x}
                  y2={vertices[selected[1]].y}
                  stroke="#22D3EE"
                  strokeWidth="4"
                  strokeDasharray="8,4"
                  className="animate-pulse"
                  filter="url(#glow)"
                />
              )}

              {/* Risk indicator in center */}
              <g transform="translate(200, 200)">
                <circle
                  r="45"
                  fill={riskLevel > 60 ? '#EF4444' : riskLevel > 40 ? '#F59E0B' : '#10B981'}
                  opacity="0.2"
                  className="transition-all duration-500"
                />
                <circle
                  r="35"
                  fill="none"
                  stroke={riskLevel > 60 ? '#EF4444' : riskLevel > 40 ? '#F59E0B' : '#10B981'}
                  strokeWidth="3"
                  strokeDasharray={`${riskLevel * 2.2} 220`}
                  transform="rotate(-90)"
                  className="transition-all duration-500"
                />
                <text
                  textAnchor="middle"
                  dy="-5"
                  className="fill-white text-xs font-medium"
                >
                  RISK
                </text>
                <text
                  textAnchor="middle"
                  dy="12"
                  className="fill-white text-lg font-bold"
                >
                  {riskLevel}%
                </text>
              </g>

              {/* Vertex nodes */}
              {Object.entries(vertices).map(([key, vertex]) => {
                const isSelected = selected.includes(key);
                const isSacrificed = sacrificedVertex === key && showConsequence;
                const isHovered = hoveredVertex === key;

                return (
                  <g
                    key={key}
                    transform={`translate(${vertex.x}, ${vertex.y})`}
                    onClick={() => toggleSelection(key)}
                    onMouseEnter={() => setHoveredVertex(key)}
                    onMouseLeave={() => setHoveredVertex(null)}
                    className="cursor-pointer"
                  >
                    {/* Outer ring */}
                    <circle
                      r={isHovered ? 48 : 44}
                      fill="none"
                      stroke={isSacrificed ? '#EF4444' : isSelected ? '#22D3EE' : vertex.color}
                      strokeWidth={isSelected ? 4 : 2}
                      opacity={isSacrificed ? 0.5 : 1}
                      className="transition-all duration-300"
                      filter={isSelected ? "url(#glow)" : ""}
                    />
                    {/* Inner circle */}
                    <circle
                      r="36"
                      fill={isSacrificed ? '#1f2937' : isSelected ? vertex.color : '#1e293b'}
                      stroke={vertex.color}
                      strokeWidth="2"
                      opacity={isSacrificed ? 0.4 : 1}
                      className="transition-all duration-300"
                    />
                    {/* Icon */}
                    <text
                      textAnchor="middle"
                      dy="8"
                      className="text-2xl select-none"
                      opacity={isSacrificed ? 0.4 : 1}
                    >
                      {vertex.icon}
                    </text>
                    {/* Label */}
                    <text
                      textAnchor="middle"
                      dy={key === 'performance' ? -52 : 65}
                      className={`text-sm font-semibold select-none transition-all duration-300 ${
                        isSacrificed ? 'fill-red-400 line-through' : 
                        isSelected ? 'fill-cyan-300' : 'fill-white'
                      }`}
                    >
                      {vertex.label}
                    </text>
                    {/* Selection indicator */}
                    {isSelected && !isSacrificed && (
                      <text
                        textAnchor="middle"
                        dy={key === 'performance' ? -70 : 82}
                        className="fill-cyan-400 text-xs font-medium animate-pulse"
                      >
                        ✓ PRIORITIZED
                      </text>
                    )}
                    {isSacrificed && (
                      <text
                        textAnchor="middle"
                        dy={key === 'performance' ? -70 : 82}
                        className="fill-red-400 text-xs font-medium"
                      >
                        ✗ SACRIFICED
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Info Panel */}
          <div className="w-80 space-y-4">
            {/* Instructions */}
            <div className="bg-slate-800/50 rounded-xl p-5 border border-slate-700">
              <h3 className="text-cyan-400 font-semibold mb-3 flex items-center gap-2">
                <span className="text-lg">🎯</span> Pick Two
              </h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                Every flagship mission faces this constraint. Select two priorities 
                to see what you'll have to sacrifice.
              </p>
            </div>

            {/* Consequence card */}
            {showConsequence && consequence && (
              <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-5 border border-cyan-500/30 shadow-lg shadow-cyan-500/10 animate-fade-in">
                <h3 className="text-red-400 font-semibold mb-2 flex items-center gap-2">
                  <span>⚠️</span> Consequence
                </h3>
                <p className="text-white font-medium mb-3">
                  You sacrifice: <span className="text-red-400">{consequence.sacrifice}</span>
                </p>
                <p className="text-slate-300 text-sm mb-3">
                  {consequence.result}
                </p>
                <div className="bg-slate-900/50 rounded-lg p-3">
                  <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">
                    Real Example
                  </p>
                  <p className="text-cyan-300 text-sm font-medium">
                    {consequence.example}
                  </p>
                </div>
              </div>
            )}

            {/* Reset button */}
            {selected.length > 0 && (
              <button
                onClick={reset}
                className="w-full py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors font-medium"
              >
                Reset Selection
              </button>
            )}
          </div>
        </div>

      </div>

      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default TradeoffTriangle;