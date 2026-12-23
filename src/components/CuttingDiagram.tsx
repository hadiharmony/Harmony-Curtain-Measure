import { FabricCalculationDetail } from '../types/curtain';
import { formatDimension, formatMeter } from '../utils/calculator';

interface CuttingDiagramProps {
  detail: FabricCalculationDetail;
}

export function CuttingDiagram({ detail }: CuttingDiagramProps) {
  if (!detail.valid) return null;

  const isPanel = detail.mode === 'panel';
  const isPatterned = detail.patternType === 'bermotif' && detail.patternRepeatCm > 0;
  const maxVisiblePanels = Math.min(detail.jumlahPanel, 6);
  const hasOverflowPanels = detail.jumlahPanel > 6;
  const displayCutHeight = isPanel ? detail.adjustedCutHeightCm : detail.tinggiPotongCm;
  const matchShortLabel =
    detail.patternMatch === 'straight'
      ? 'Straight'
      : detail.patternMatch === 'half-drop'
        ? 'Half-Drop'
        : 'Railroaded';

  return (
    <div className="rounded-xl bg-[#F6F7F5] px-3.5 py-3 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A6760]">
        <span className="font-semibold text-[#11402C]">
          {isPanel
            ? `Pola Potong: Metode Panel (${detail.jumlahPanel} panel)`
            : 'Pola Potong: Kain Utuh Horizontal'}
          {isPatterned ? ` · ${matchShortLabel}` : ''}
        </span>
        <span className="font-mono tabular-nums">
          {detail.forcedPanelByPattern ? (
            <>Motif tegak · W {formatDimension(detail.lebarKainCm)} cm</>
          ) : (
            <>
              T+A {formatDimension(detail.tinggiPotongCm)} cm{' '}
              {isPanel ? (detail.isExactEdgePanel ? '=' : '>') : '<'} W {formatDimension(detail.lebarKainCm)} cm
            </>
          )}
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
              const guideCount =
                isPatterned && detail.repeatCount > 1 ? Math.min(detail.repeatCount - 1, 10) : 0;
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
                  {guideCount > 0 &&
                    Array.from({ length: guideCount }).map((_, idx) => {
                      const gx = 2 + ((idx + 1) / (guideCount + 1)) * 356;
                      return (
                        <line
                          key={idx}
                          x1={gx}
                          y1={7}
                          x2={gx}
                          y2={5 + usedH}
                          stroke="#B89242"
                          strokeWidth="0.9"
                          strokeDasharray="2.5 2.5"
                        />
                      );
                    })}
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
              {isPatterned
                ? `${detail.repeatCount} repeat × ${formatDimension(detail.patternRepeatCm)} cm = ${formatMeter(detail.meterPerUnit)} m · Lebar kain ${formatDimension(detail.lebarKainCm)} cm`
                : `Sisa bawah dapat dipakai untuk pemberat (tanpa biaya tambahan) · Lebar kain ${formatDimension(detail.lebarKainCm)} cm`}
            </text>
          </svg>
        </div>
      ) : (
        <div className="w-full">
          <svg
            viewBox="0 0 360 68"
            className="w-full h-auto max-h-[72px]"
            role="img"
            aria-label={`Diagram ${detail.jumlahPanel} panel vertikal masing-masing sepanjang ${formatDimension(displayCutHeight)} cm`}
          >
            {(() => {
              const gap = 6;
              const slotCount = hasOverflowPanels ? maxVisiblePanels + 1 : maxVisiblePanels;
              const totalW = 352;
              const panelW = (totalW - gap * (slotCount - 1)) / slotCount;
              const repeatLines =
                isPatterned && detail.repeatCount > 1 ? Math.min(detail.repeatCount - 1, 5) : 0;
              return (
                <>
                  {Array.from({ length: maxVisiblePanels }).map((_, idx) => {
                    const x = 4 + idx * (panelW + gap);
                    const isStaggered =
                      isPatterned && detail.patternMatch === 'half-drop' && idx % 2 === 1;
                    return (
                      <g key={idx}>
                        <rect
                          x={x}
                          y={4}
                          width={panelW}
                          height={44}
                          rx={5}
                          fill={isStaggered ? '#F7F1E2' : '#11402C'}
                          fillOpacity={isStaggered ? '0.65' : '0.12'}
                          stroke={isStaggered ? '#B89242' : '#11402C'}
                          strokeWidth="1.2"
                        />
                        {repeatLines > 0 &&
                          Array.from({ length: repeatLines }).map((__, rIdx) => {
                            const shift = isStaggered ? 0.5 : 0;
                            const frac = ((rIdx + 1 - shift) / (repeatLines + 1));
                            const ly = 4 + Math.max(0.08, Math.min(0.92, frac)) * 44;
                            return (
                              <line
                                key={rIdx}
                                x1={x + 2}
                                y1={ly}
                                x2={x + panelW - 2}
                                y2={ly}
                                stroke="#B89242"
                                strokeWidth="0.85"
                                strokeDasharray="2.5 2"
                                strokeOpacity="0.85"
                              />
                            );
                          })}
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
                          {formatDimension(displayCutHeight)}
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
              {detail.jumlahPanel} panel × {formatMeter(displayCutHeight / 100)} m = {formatMeter(detail.meterPerUnit)} m/unit
              {isPatterned
                ? ` (${detail.repeatCount} repeat)`
                : detail.isExactEdgePanel
                  ? ' · aman pinggiran kain (selvage)'
                  : ''}
            </text>
          </svg>
        </div>
      )}

      {(detail.forcedPanelByPattern || (isPatterned && detail.wasteMeterPerUnit > 0.001)) && (
        <p className="text-[11px] text-[#5A6760] leading-relaxed border-t border-[#E6EAE6] pt-2">
          {detail.forcedPanelByPattern && (
            <>Dipotong vertikal agar arah motif tetap tegak. </>
          )}
          {isPatterned && detail.wasteMeterPerUnit > 0.001 && (
            <>
              Selisih sambung motif{' '}
              <span className="font-mono font-medium text-[#7D6124] tabular-nums">
                +{formatMeter(detail.wasteMeterPerUnit)} m/unit
              </span>
              {detail.patternMatch === 'half-drop'
                ? ' (termasuk +1 repeat pengaman half-drop).'
                : ' dibanding potong polos.'}
            </>
          )}
        </p>
      )}
    </div>
  );
}
