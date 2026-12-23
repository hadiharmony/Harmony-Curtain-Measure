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
        <div className="w-full space-y-1.5">
          {(() => {
            const areaLeft = 52;
            const maxW = 296;
            const areaTop = 24;
            const maxH = 82;
            const realLenCm = Math.max(1, detail.meterPerUnit * 100);
            const realW = Math.max(1, detail.lebarKainCm);
            const scale = Math.min(maxW / realLenCm, maxH / realW);
            const drawW = Math.max(12, realLenCm * scale);
            const drawH = Math.max(12, realW * scale);
            const boxX = areaLeft + (maxW - drawW) / 2;
            const boxY = areaTop + (maxH - drawH) / 2;
            const usedRatio = Math.min(1, Math.max(0, detail.tinggiPotongCm / realW));
            const usedH = drawH * usedRatio;
            const rx = Math.min(5, drawW / 4, drawH / 4);
            const ah = Math.min(3.5, drawH / 4, drawW / 4);
            const axisLeftX = boxX - 9;
            const axisTopY = boxY - 8;
            const guideCount =
              isPatterned && detail.repeatCount > 1 ? Math.min(detail.repeatCount - 1, 10) : 0;

            return (
              <svg
                viewBox="0 0 360 142"
                className="w-full h-auto max-h-[152px]"
                role="img"
                aria-label={`Diagram skala proporsional kain utuh sepanjang ${formatMeter(detail.meterPerUnit)} meter dengan lebar kain ${formatDimension(detail.lebarKainCm)} cm di posisi vertikal`}
              >
                {/* Left Vertical Axis: W (Lebar Kain), pinned to exact drawn roll height */}
                <g>
                  <line x1={axisLeftX} y1={boxY} x2={axisLeftX} y2={boxY + drawH} stroke="#11402C" strokeWidth="1.2" />
                  <polyline
                    points={`${axisLeftX - 2.6},${boxY + ah} ${axisLeftX},${boxY} ${axisLeftX + 2.6},${boxY + ah}`}
                    fill="none"
                    stroke="#11402C"
                    strokeWidth="1.2"
                  />
                  <polyline
                    points={`${axisLeftX - 2.6},${boxY + drawH - ah} ${axisLeftX},${boxY + drawH} ${axisLeftX + 2.6},${boxY + drawH - ah}`}
                    fill="none"
                    stroke="#11402C"
                    strokeWidth="1.2"
                  />
                  <text
                    x={axisLeftX - 5}
                    y={boxY + drawH / 2 - 2}
                    textAnchor="end"
                    className="fill-[#11402C]"
                    style={{ fontSize: '8.5px', fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700 }}
                  >
                    W
                  </text>
                  <text
                    x={axisLeftX - 5}
                    y={boxY + drawH / 2 + 8}
                    textAnchor="end"
                    className="fill-[#5A6760]"
                    style={{ fontSize: '7.5px', fontFamily: 'IBM Plex Mono, monospace' }}
                  >
                    {formatDimension(detail.lebarKainCm)}
                  </text>
                </g>

                {/* Top Horizontal Axis: Arah gulungan, pinned to exact drawn roll length */}
                <g>
                  <line x1={boxX} y1={axisTopY} x2={boxX + drawW} y2={axisTopY} stroke="#B89242" strokeWidth="1" />
                  <polyline
                    points={`${boxX + ah},${axisTopY - 2.5} ${boxX},${axisTopY} ${boxX + ah},${axisTopY + 2.5}`}
                    fill="none"
                    stroke="#B89242"
                    strokeWidth="1"
                  />
                  <polyline
                    points={`${boxX + drawW - ah},${axisTopY - 2.5} ${boxX + drawW},${axisTopY} ${boxX + drawW - ah},${axisTopY + 2.5}`}
                    fill="none"
                    stroke="#B89242"
                    strokeWidth="1"
                  />
                  <text
                    x={boxX + drawW / 2}
                    y={axisTopY - 4}
                    textAnchor="middle"
                    className="fill-[#7D6124]"
                    style={{ fontSize: '8.2px', fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 600 }}
                  >
                    {drawW >= 155
                      ? `Arah gulungan · potong ${formatMeter(detail.meterPerUnit)} m`
                      : `${formatMeter(detail.meterPerUnit)} m`}
                  </text>
                </g>

                {/* Roll height background */}
                <rect
                  x={boxX}
                  y={boxY}
                  width={drawW}
                  height={drawH}
                  rx={rx}
                  fill="#FFFFFF"
                  stroke="#C9D1CC"
                  strokeWidth="1"
                  strokeDasharray="4 3"
                />

                {/* Used cut height strip (true proportion T+A / W) */}
                <rect
                  x={boxX}
                  y={boxY}
                  width={drawW}
                  height={usedH}
                  rx={rx}
                  fill="#11402C"
                  fillOpacity="0.12"
                  stroke="#11402C"
                  strokeWidth="1.2"
                />

                {guideCount > 0 &&
                  Array.from({ length: guideCount }).map((_, idx) => {
                    const gx = boxX + ((idx + 1) / (guideCount + 1)) * drawW;
                    return (
                      <line
                        key={idx}
                        x1={gx}
                        y1={boxY + 1}
                        x2={gx}
                        y2={boxY + usedH - 1}
                        stroke="#B89242"
                        strokeWidth="0.9"
                        strokeDasharray="2.5 2.5"
                      />
                    );
                  })}

                {drawW >= 132 && usedH >= 18 ? (
                  <text
                    x={boxX + drawW / 2}
                    y={boxY + usedH / 2 + 3.5}
                    textAnchor="middle"
                    className="fill-[#11402C]"
                    style={{ fontSize: '9.5px', fontFamily: 'IBM Plex Mono, monospace', fontWeight: 500 }}
                  >
                    {formatMeter(detail.meterPerUnit)} m × {formatDimension(detail.tinggiPotongCm)} cm
                  </text>
                ) : drawW >= 48 && usedH >= 16 ? (
                  <text
                    x={boxX + drawW / 2}
                    y={boxY + usedH / 2 + 3}
                    textAnchor="middle"
                    className="fill-[#11402C]"
                    style={{ fontSize: '8.5px', fontFamily: 'IBM Plex Mono, monospace', fontWeight: 500 }}
                  >
                    {formatDimension(detail.tinggiPotongCm)}
                  </text>
                ) : null}

                {/* Bottom captions */}
                <text
                  x="180"
                  y="121"
                  textAnchor="middle"
                  className="fill-[#5A6760]"
                  style={{ fontSize: '8.8px', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                >
                  {isPatterned
                    ? `${detail.repeatCount} repeat × ${formatDimension(detail.patternRepeatCm)} cm = ${formatMeter(detail.meterPerUnit)} m · W vertikal ${formatDimension(detail.lebarKainCm)} cm`
                    : `Potong ${formatMeter(detail.meterPerUnit)} m × ${formatDimension(detail.tinggiPotongCm)} cm · Sisa bawah untuk pemberat`}
                </text>
                <text
                  x="180"
                  y="134"
                  textAnchor="middle"
                  className="fill-[#8E9A93]"
                  style={{ fontSize: '7.9px', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                >
                  Digambar sesuai skala perbandingan asli (W berdiri vertikal)
                </text>
              </svg>
            );
          })()}
        </div>
      ) : (
        <div className="w-full space-y-1.5">
          {(() => {
            const areaLeft = 54;
            const maxW = 294;
            const areaTop = 26;
            const maxH = 96;
            const slotCount = hasOverflowPanels ? maxVisiblePanels + 1 : maxVisiblePanels;
            const gapPx = slotCount >= 6 ? 5 : 6;
            const availW = Math.max(40, maxW - gapPx * (slotCount - 1));
            const realW = Math.max(1, detail.lebarKainCm);
            const realH = Math.max(1, displayCutHeight);
            const scale = Math.min(availW / (slotCount * realW), maxH / realH);
            const panelW = realW * scale;
            const panelH = realH * scale;
            const totalDrawW = slotCount * panelW + gapPx * (slotCount - 1);
            const startX = areaLeft + (maxW - totalDrawW) / 2;
            const startY = areaTop + (maxH - panelH) / 2;
            const rx = Math.min(5, panelW / 5, panelH / 5);
            const ah = Math.min(3.5, panelW / 4, panelH / 4);
            const axisLeftX = startX - 9;
            const axisTopY = startY - 7;
            const remRightW = totalDrawW - panelW - gapPx;
            const repeatLines =
              isPatterned && detail.repeatCount > 1 ? Math.min(detail.repeatCount - 1, 5) : 0;

            return (
              <svg
                viewBox="0 0 360 158"
                className="w-full h-auto max-h-[168px]"
                role="img"
                aria-label={`Diagram skala proporsional ${detail.jumlahPanel} panel vertikal masing-masing selebar W ${formatDimension(detail.lebarKainCm)} cm dan panjang potong ${formatDimension(displayCutHeight)} cm`}
              >
                {/* Left Vertical Axis: Arah potong / gulungan (T+A atau repeat), exact panel height */}
                <g>
                  <line x1={axisLeftX} y1={startY} x2={axisLeftX} y2={startY + panelH} stroke="#B89242" strokeWidth="1.2" />
                  <polyline
                    points={`${axisLeftX - 2.6},${startY + ah} ${axisLeftX},${startY} ${axisLeftX + 2.6},${startY + ah}`}
                    fill="none"
                    stroke="#B89242"
                    strokeWidth="1.2"
                  />
                  <polyline
                    points={`${axisLeftX - 2.6},${startY + panelH - ah} ${axisLeftX},${startY + panelH} ${axisLeftX + 2.6},${startY + panelH - ah}`}
                    fill="none"
                    stroke="#B89242"
                    strokeWidth="1.2"
                  />
                  <text
                    x={axisLeftX - 5}
                    y={startY + panelH / 2 - 2}
                    textAnchor="end"
                    className="fill-[#7D6124]"
                    style={{ fontSize: '7.5px', fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700 }}
                  >
                    Potong
                  </text>
                  <text
                    x={axisLeftX - 5}
                    y={startY + panelH / 2 + 8}
                    textAnchor="end"
                    className="fill-[#5A6760]"
                    style={{ fontSize: '7.5px', fontFamily: 'IBM Plex Mono, monospace' }}
                  >
                    {formatDimension(displayCutHeight)}
                  </text>
                </g>

                {/* Top Axis over P1 showing W (lebar kain), pinned to exact panel width */}
                <g>
                  <line x1={startX} y1={axisTopY} x2={startX + panelW} y2={axisTopY} stroke="#11402C" strokeWidth="1.1" />
                  <polyline
                    points={`${startX + ah},${axisTopY - 2.4} ${startX},${axisTopY} ${startX + ah},${axisTopY + 2.4}`}
                    fill="none"
                    stroke="#11402C"
                    strokeWidth="1.1"
                  />
                  <polyline
                    points={`${startX + panelW - ah},${axisTopY - 2.4} ${startX + panelW},${axisTopY} ${startX + panelW - ah},${axisTopY + 2.4}`}
                    fill="none"
                    stroke="#11402C"
                    strokeWidth="1.1"
                  />
                  <text
                    x={startX + panelW / 2}
                    y={axisTopY - 4}
                    textAnchor="middle"
                    className="fill-[#11402C]"
                    style={{ fontSize: panelW >= 34 ? '8px' : '7.2px', fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700 }}
                  >
                    {panelW >= 34 ? `W ${formatDimension(detail.lebarKainCm)}` : formatDimension(detail.lebarKainCm)}
                  </text>
                </g>

                {slotCount > 1 && remRightW >= 84 && (
                  <text
                    x={startX + totalDrawW}
                    y={axisTopY - 4}
                    textAnchor="end"
                    className="fill-[#5A6760]"
                    style={{ fontSize: '7.8px', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                  >
                    {remRightW >= 165 ? 'Dijahit menyambung ke samping →' : 'Menyambung →'}
                  </text>
                )}

                {Array.from({ length: maxVisiblePanels }).map((_, idx) => {
                  const x = startX + idx * (panelW + gapPx);
                  const isStaggered =
                    isPatterned && detail.patternMatch === 'half-drop' && idx % 2 === 1;
                  const showFullLabel = panelW >= 34 && panelH >= 42;
                  const showShortLabel = !showFullLabel && panelW >= 19 && panelH >= 18;
                  return (
                    <g key={idx}>
                      <rect
                        x={x}
                        y={startY}
                        width={panelW}
                        height={panelH}
                        rx={rx}
                        fill={isStaggered ? '#F7F1E2' : '#11402C'}
                        fillOpacity={isStaggered ? '0.65' : '0.12'}
                        stroke={isStaggered ? '#B89242' : '#11402C'}
                        strokeWidth="1.2"
                      />
                      {repeatLines > 0 &&
                        Array.from({ length: repeatLines }).map((__, rIdx) => {
                          const shift = isStaggered ? 0.5 : 0;
                          const frac = (rIdx + 1 - shift) / (repeatLines + 1);
                          const ly = startY + Math.max(0.08, Math.min(0.92, frac)) * panelH;
                          return (
                            <line
                              key={rIdx}
                              x1={x + 1.5}
                              y1={ly}
                              x2={x + panelW - 1.5}
                              y2={ly}
                              stroke="#B89242"
                              strokeWidth="0.85"
                              strokeDasharray="2.5 2"
                              strokeOpacity="0.85"
                            />
                          );
                        })}
                      {showFullLabel && (
                        <>
                          <text
                            x={x + panelW / 2}
                            y={startY + panelH / 2 - 2}
                            textAnchor="middle"
                            className="fill-[#11402C]"
                            style={{ fontSize: '9.5px', fontFamily: 'IBM Plex Mono, monospace', fontWeight: 600 }}
                          >
                            P{idx + 1}
                          </text>
                          <text
                            x={x + panelW / 2}
                            y={startY + panelH / 2 + 9}
                            textAnchor="middle"
                            className="fill-[#5A6760]"
                            style={{ fontSize: '7.6px', fontFamily: 'IBM Plex Mono, monospace' }}
                          >
                            {formatDimension(displayCutHeight)}
                          </text>
                        </>
                      )}
                      {showShortLabel && (
                        <text
                          x={x + panelW / 2}
                          y={startY + panelH / 2 + 3}
                          textAnchor="middle"
                          className="fill-[#11402C]"
                          style={{ fontSize: panelW >= 26 ? '8.5px' : '7.2px', fontFamily: 'IBM Plex Mono, monospace', fontWeight: 600 }}
                        >
                          P{idx + 1}
                        </text>
                      )}
                    </g>
                  );
                })}

                {hasOverflowPanels && (
                  <g>
                    <rect
                      x={startX + maxVisiblePanels * (panelW + gapPx)}
                      y={startY}
                      width={panelW}
                      height={panelH}
                      rx={rx}
                      fill="#F7F1E2"
                      stroke="#B89242"
                      strokeWidth="1.2"
                      strokeDasharray="3 2"
                    />
                    <text
                      x={startX + maxVisiblePanels * (panelW + gapPx) + panelW / 2}
                      y={startY + panelH / 2 + 3.5}
                      textAnchor="middle"
                      className="fill-[#7D6124]"
                      style={{ fontSize: panelW >= 28 ? '9.5px' : '7.8px', fontFamily: 'IBM Plex Mono, monospace', fontWeight: 600 }}
                    >
                      +{detail.jumlahPanel - maxVisiblePanels}
                    </text>
                  </g>
                )}

                <text
                  x="180"
                  y="138"
                  textAnchor="middle"
                  className="fill-[#5A6760]"
                  style={{ fontSize: '8.8px', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                >
                  {detail.jumlahPanel} panel × {formatMeter(displayCutHeight / 100)} m = {formatMeter(detail.meterPerUnit)} m/unit
                  {isPatterned
                    ? ` (${detail.repeatCount} repeat)`
                    : detail.isExactEdgePanel
                      ? ' · aman pinggiran kain'
                      : ''}
                </text>
                <text
                  x="180"
                  y="150"
                  textAnchor="middle"
                  className="fill-[#8E9A93]"
                  style={{ fontSize: '7.9px', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                >
                  Skala proporsional · Tiap panel lebar W ({formatDimension(detail.lebarKainCm)} cm) dipotong vertikal
                </text>
              </svg>
            );
          })()}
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
