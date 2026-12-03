import React, { useRef, useState } from 'react';
import {
  Download,
  Maximize2,
  Minimize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

interface DatapathCanvasProps {
  title?: string;
  subtitle?: string;
  exportFilename?: string;
  showLegend?: boolean;
  toolbarExtra?: React.ReactNode;
  children: React.ReactNode;
}

export const DatapathCanvas: React.FC<DatapathCanvasProps> = ({
  title,
  subtitle,
  exportFilename = 'mips-datapath.svg',
  showLegend = true,
  toolbarExtra,
  children,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgWrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);

  const zoomIn = () => setScale((s) => Math.min(2.6, Number((s + 0.2).toFixed(2))));
  const zoomOut = () => setScale((s) => Math.max(0.55, Number((s - 0.2).toFixed(2))));
  const resetView = () => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    if (e.deltaY < 0) zoomIn();
    else zoomOut();
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('.dp-comp, .dp-clickable-wire, .dp-clickable-label, button')) {
      return;
    }
    setDragging(true);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    setOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handlePointerUp = () => setDragging(false);

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  };

  const exportSvg = () => {
    const svgEl = svgWrapRef.current?.querySelector('svg');
    if (!svgEl) return;
    const clone = svgEl.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    // Inline computed CSS variables so exported standalone SVG renders cleanly anywhere
    const styleTag = document.createElementNS('http://www.w3.org/2000/svg', 'style');
    styleTag.textContent = `
      :root {
        --svg-bg: #ffffff; --svg-ink: #0f172a; --svg-muted: #475569;
        --svg-box-fill: #f8fafc; --svg-box-stroke: #1e293b;
        --svg-ctrl-fill: #fff7ed; --svg-ctrl-stroke: #c2410c; --svg-ctrl-text: #9a3412;
        --svg-mux-fill: #f1f5f9;
        --wire-data: #2563eb; --wire-control: #ea580c; --wire-writeback: #16a34a;
        --wire-pc: #7c3aed; --wire-error: #dc2626; --wire-inactive: #cbd5e1;
        --wire-ctrl-inactive: #cbd5e1;
      }
      .dp-box { fill: var(--svg-box-fill); stroke: var(--svg-box-stroke); stroke-width: 1.8; }
      .dp-ctrl-box { fill: var(--svg-ctrl-fill); stroke: var(--svg-ctrl-stroke); stroke-width: 1.8; }
      .dp-mux { fill: var(--svg-mux-fill); stroke: var(--svg-box-stroke); stroke-width: 1.8; }
      .dp-title { fill: var(--svg-ink); font-family: "Noto Sans TC", sans-serif; }
      .dp-sub, .dp-port { fill: var(--svg-muted); font-family: "IBM Plex Mono", "Noto Sans TC", sans-serif; }
      .dp-ctrl-title, .dp-ctrl-sub { fill: var(--svg-ctrl-text); font-family: "Noto Sans TC", sans-serif; }
      .dp-comp-dim { opacity: 0.42; }
      .dp-comp-error .dp-box, .dp-comp-error .dp-mux { stroke: #dc2626; stroke-width: 2.6; fill: #fef2f2; }
      .dp-mux-pin-active { fill: #2563eb; }
    `;
    clone.insertBefore(styleTag, clone.firstChild);
    const serialized = new XMLSerializer().serializeToString(clone);
    const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = exportFilename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      ref={containerRef}
      className={`canvas-shell ${isFullscreen ? 'canvas-fullscreen' : ''}`}
    >
      <div className="canvas-toolbar no-print">
        <div className="canvas-title-group">
          {title && <h2 className="canvas-title">{title}</h2>}
          {subtitle && <span className="canvas-subtitle">{subtitle}</span>}
        </div>
        <div className="canvas-controls">
          {toolbarExtra}
          <div className="btn-group">
            <button type="button" className="icon-btn" onClick={zoomOut} title="縮小">
              <ZoomOut size={16} />
            </button>
            <span className="zoom-readout">{Math.round(scale * 100)}%</span>
            <button type="button" className="icon-btn" onClick={zoomIn} title="放大">
              <ZoomIn size={16} />
            </button>
            <button type="button" className="icon-btn" onClick={resetView} title="重設檢視">
              <RotateCcw size={15} />
            </button>
          </div>
          <button type="button" className="icon-btn" onClick={exportSvg} title="匯出 SVG 向量圖">
            <Download size={16} />
            <span className="btn-label-sm">SVG</span>
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={toggleFullscreen}
            title={isFullscreen ? '結束全螢幕' : '全螢幕檢視'}
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
        </div>
      </div>

      <div
        className={`canvas-viewport ${dragging ? 'is-dragging' : ''}`}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <div
          ref={svgWrapRef}
          className="canvas-stage"
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
          }}
        >
          {children}
        </div>
      </div>

      {showLegend && (
        <div className="canvas-legend no-print">
          <span className="legend-item">
            <i className="legend-swatch swatch-data" />
            資料通道
          </span>
          <span className="legend-item">
            <i className="legend-swatch swatch-control" />
            控制訊號
          </span>
          <span className="legend-item">
            <i className="legend-swatch swatch-writeback" />
            有效結果寫回
          </span>
          <span className="legend-item">
            <i className="legend-swatch swatch-pc" />
            PC 與分支位址
          </span>
          <span className="legend-item">
            <i className="legend-swatch swatch-error" />
            錯誤設定異常
          </span>
          <span className="legend-item">
            <i className="legend-swatch swatch-inactive" />
            未啟用／未著重
          </span>
          <span className="legend-tip">提示：拖曳空白處可平移，點擊元件或控制線查看因果解說</span>
        </div>
      )}
    </div>
  );
};
