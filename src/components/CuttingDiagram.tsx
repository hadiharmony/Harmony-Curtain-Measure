import { FabricCalculationDetail } from '../types/curtain';
import { formatDimension, formatMeter } from '../utils/calculator';

interface CuttingDiagramProps {
  detail: FabricCalculationDetail;
}

export function CuttingDiagram({ detail }: CuttingDiagramProps) {
  if (!detail.valid) return null;

  const isPanel = detail.mode === 'panel';
  const maxVisiblePanels = Math.min(detail.jumlahPanel, 6);
  const hasOverflowPanels = detail.jumlahPanel > 6;

  return (
    <div className="rounded-xl bg-[#F6F7F5] px-3.5 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A6760] mb-2.5">
        <span className="font-semibold text-[#11402C]">
          {isPanel
            ? `Pola Potong: Metode Panel (${detail.jumlahPanel} panel)`
            : 'Pola Potong: Kain Utuh Horizontal'}
        </span>
        <span className="font-mono tabular-nums">
          T+A {formatDimension(detail.tinggiPotongCm)} cm{' '}
          {isPanel ? (detail.isExactEdgePanel ? '=' : '>') : '<'} W {formatDimension(detail.lebarKainCm)} cm
        </span>
      </div>

      {!isPanel ? (
        <div className="w-full">
          <svg
            viewBox="0 0 360 66"
            className="w-full h-auto max-h-[70px]"
            role="img"
            aria-label={`Diagram kain utuh sepanjang ${formatMeter(detail.meterPerUnit)} meter dengan lebar kain ${formatDimension(detail.lebarKainCm)} cm`}
          >
            {/* Roll height background */}
            <rect
              x="2"
              y="6"
              width="356"
              height="48"
              rx="6"
              fill="#FFFFFF"
              stroke="#C9D1CC"
              strokeWidth="1"
              strokeDasharray="4 3"
            />
            {/* Used cut height strip */}
            {(() => {
              const ratio = Math.min(1, Math.max(0.35, detail.tinggiPotongCm / detail.lebarKainCm));
              const usedH = Math.round(48 * ratio);
              return (
                <>
                  <rect
                    x="2"
                    y="6"
                    width="356"
                    height={usedH}
                    rx="6"
                    fill="#11402C"
                    fillOpacity="0.12"
                    stroke="#11402C"
                    strokeWidth="1.2"
                  />
                  <text
                    x="180"
                    y={6 + usedH / 2 + 4}
                    textAnchor="middle"
                    className="fill-[#11402C]"
                    style={{ fontSize: '11px', fontFamily: 'IBM Plex Mono, monospace', fontWeight: 500 }}
                  >
                    Potong {formatMeter(detail.meterPerUnit)} m × {formatDimension(detail.tinggiPotongCm)} cm
                  </text>
                </>
              );
            })()}
            {/* Roll width label bottom */}
            <text
              x="180"
              y="63"
              textAnchor="middle"
              className="fill-[#5A6760]"
              style={{ fontSize: '9.5px', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              Sisa bawah dapat dipakai untuk pemberat (tanpa biaya tambahan) · Lebar kain {formatDimension(detail.lebarKainCm)} cm
            </text>
          </svg>
        </div>
      ) : (
        <div className="w-full">
          <svg
            viewBox="0 0 360 68"
            className="w-full h-auto max-h-[72px]"
            role="img"
            aria-label={`Diagram ${detail.jumlahPanel} panel vertikal masing-masing sepanjang ${formatDimension(detail.tinggiPotongCm)} cm`}
          >
            {(() => {
              const gap = 6;
              const slotCount = hasOverflowPanels ? maxVisiblePanels + 1 : maxVisiblePanels;
              const totalW = 352;
              const panelW = (totalW - gap * (slotCount - 1)) / slotCount;
              return (
                <>
                  {Array.from({ length: maxVisiblePanels }).map((_, idx) => {
                    const x = 4 + idx * (panelW + gap);
                    return (
                      <g key={idx}>
                        <rect
                          x={x}
                          y={4}
                          width={panelW}
                          height={44}
                          rx={5}
                          fill="#11402C"
                          fillOpacity="0.12"
                          stroke="#11402C"
                          strokeWidth="1.2"
                        />
                        <text
                          x={x + panelW / 2}
                          y={24}
                          textAnchor="middle"
                          className="fill-[#11402C]"
                          style={{ fontSize: '10px', fontFamily: 'IBM Plex Mono, monospace', fontWeight: 600 }}
                        >
                          P{idx + 1}
                        </text>
                        <text
                          x={x + panelW / 2}
                          y={38}
                          textAnchor="middle"
                          className="fill-[#5A6760]"
                          style={{ fontSize: '8.5px', fontFamily: 'IBM Plex Mono, monospace' }}
                        >
                          {formatDimension(detail.tinggiPotongCm)}
                        </text>
                      </g>
                    );
                  })}
                  {hasOverflowPanels && (
                    <g>
                      <rect
                        x={4 + maxVisiblePanels * (panelW + gap)}
                        y={4}
                        width={panelW}
                        height={44}
                        rx={5}
                        fill="#F7F1E2"
                        stroke="#B89242"
                        strokeWidth="1.2"
                        strokeDasharray="3 2"
                      />
                      <text
                        x={4 + maxVisiblePanels * (panelW + gap) + panelW / 2}
                        y={30}
                        textAnchor="middle"
                        className="fill-[#7D6124]"
                        style={{ fontSize: '10px', fontFamily: 'IBM Plex Mono, monospace', fontWeight: 600 }}
                      >
                        +{detail.jumlahPanel - maxVisiblePanels}
                      </text>
                    </g>
                  )}
                </>
              );
            })()}
            <text
              x="180"
              y="62"
              textAnchor="middle"
              className="fill-[#5A6760]"
              style={{ fontSize: '9.5px', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              {detail.jumlahPanel} panel × {formatMeter(detail.tinggiPotongCm / 100)} m = {formatMeter(detail.meterPerUnit)} m/unit
              {detail.isExactEdgePanel ? ' · aman pinggiran kain (selvage)' : ''}
            </text>
          </svg>
        </div>
      )}
    </div>
  );
}
