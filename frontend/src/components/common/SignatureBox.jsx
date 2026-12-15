import React, { useEffect, useRef, useState } from 'react';
import { PenTool, RotateCcw, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

function detectTouchDevice() {
  if (typeof window === 'undefined') return false;
  return Boolean(
    window.matchMedia?.('(pointer: coarse)').matches ||
      (navigator?.maxTouchPoints || 0) > 0,
  );
}

export default function SignatureBox({
  title = '',
  signerName = '',
  position = '',
  date = '',
  signatureHash = '',
  isDigital = false,
  notes = '',
  signatureImage = '',
  editable = false,
  onSignatureChange = null,
}) {
  const { t } = useLanguage();
  const resolvedTitle = title || t('signature.defaultTitle');
  // A digital stamp is rendered only when the backend supplies a real hash.
  const showDigitalStamp = isDigital && Boolean(signatureHash) && Boolean(signerName);
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const [isTouchDevice] = useState(detectTouchDevice);
  const [manualDrawOpen, setManualDrawOpen] = useState(false);
  const [hasStroke, setHasStroke] = useState(Boolean(signatureImage));
  const showCanvasPad =
    editable &&
    !showDigitalStamp &&
    (isTouchDevice || manualDrawOpen || Boolean(signatureImage));

  useEffect(() => {
    setHasStroke(Boolean(signatureImage));
  }, [signatureImage]);

  useEffect(() => {
    if (!showCanvasPad) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cssWidth = Math.max(rect.width || 220, 200);
    const cssHeight = Math.max(rect.height || 84, 80);
    const dpr = Math.min(window.devicePixelRatio || 2, 3);
    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;
    ctx.clearRect(0, 0, cssWidth, cssHeight);

    if (signatureImage && String(signatureImage).startsWith('data:image')) {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, cssWidth, cssHeight);
        ctx.drawImage(img, 0, 0, cssWidth, cssHeight);
      };
      img.src = signatureImage;
    }
  }, [showCanvasPad, signatureImage]);

  const getPoint = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches?.[0]?.clientX ?? e.clientX ?? 0;
    const clientY = e.touches?.[0]?.clientY ?? e.clientY ?? 0;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const handlePointerDown = (e) => {
    if (!editable || showDigitalStamp) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    if (typeof canvas.setPointerCapture === 'function' && e.pointerId !== undefined) {
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // ignore pointer capture error
      }
    }
    const pt = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    drawingRef.current = true;
  };

  const handlePointerMove = (e) => {
    if (!drawingRef.current) return;
    e.preventDefault();
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    if (!hasStroke) setHasStroke(true);
  };

  const finishStroke = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const canvas = canvasRef.current;
    if (canvas && typeof onSignatureChange === 'function') {
      onSignatureChange(canvas.toDataURL('image/png'));
    }
  };

  const handleClear = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const canvas = canvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, Math.max(rect.width, 200), Math.max(rect.height, 84));
    }
    setHasStroke(false);
    setManualDrawOpen(false);
    if (typeof onSignatureChange === 'function') {
      onSignatureChange('');
    }
  };

  return (
    <div className="signature-box border border-slate-300 rounded p-2.5 sm:p-3 text-center bg-white text-xs text-slate-800 flex flex-col justify-between min-h-[115px] sm:min-h-[120px] print:min-h-[65px] print:border-slate-700">
      <div className="font-semibold text-slate-700 border-b border-slate-100 pb-1 mb-1.5">
        {resolvedTitle}
      </div>

      <div className="flex-1 flex flex-col justify-start items-center pt-1.5 pb-1 print:pt-1">
        {showDigitalStamp ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded px-2.5 py-1 text-center w-full max-w-[200px]">
            {signatureImage && (
              <img
                src={signatureImage}
                alt={`${t('signature.altPrefix')} ${resolvedTitle}`}
                className="h-10 max-w-[160px] object-contain mx-auto mb-0.5"
              />
            )}
            <div className="flex items-center justify-center gap-1 text-emerald-700 font-semibold text-[11px]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t('signature.digitalApproved')}</span>
            </div>
            <p className="font-bold text-slate-900 mt-0.5">{signerName}</p>
            <p className="text-[10px] text-slate-500 font-mono break-all leading-tight mt-0.5">
              HASH: {signatureHash}
            </p>
          </div>
        ) : showCanvasPad ? (
          <div className="w-full flex flex-col items-center space-y-1.5">
            <div className="relative w-full max-w-[230px] h-[84px] border border-dashed border-slate-300 rounded-lg bg-slate-50/70 overflow-hidden print:hidden">
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={finishStroke}
                onPointerCancel={finishStroke}
                onPointerLeave={finishStroke}
                style={{ touchAction: 'none' }}
                className="w-full h-full block cursor-crosshair"
              />
              {!hasStroke && (
                <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-[11px] text-slate-400 select-none px-2">
                  {isTouchDevice ? t('signature.drawTouchPrompt') : t('signature.drawMousePrompt')}
                </span>
              )}
            </div>
            {signatureImage && (
              <img
                src={signatureImage}
                alt={`${t('signature.altPrefix')} ${resolvedTitle}`}
                className="hidden print:block h-11 max-w-[170px] object-contain mx-auto"
              />
            )}
            <div className="w-full flex items-center justify-center gap-2">
              <p className="font-medium text-slate-800 truncate">
                ({signerName || '...........................................................'})
              </p>
              {(hasStroke || (!isTouchDevice && manualDrawOpen)) && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="print:hidden inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-slate-200 bg-white text-[10px] font-semibold text-slate-600 hover:text-rose-600 hover:border-rose-200 transition-colors cursor-pointer shrink-0"
                  title={hasStroke ? t('signature.clearSignatureTitle') : t('signature.closePadTitle')}
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                  <span>{hasStroke ? t('signature.clearBtn') : t('signature.closeBtn')}</span>
                </button>
              )}
            </div>
          </div>
        ) : editable ? (
          <div className="w-full text-center space-y-1.5">
            <p className="text-slate-400 select-none">
              {t('signature.signPrefix')} ...........................................................
            </p>
            <p className="font-medium text-slate-800">
              ({signerName || '...........................................................'})
            </p>
            <button
              type="button"
              onClick={() => setManualDrawOpen(true)}
              className="print:hidden inline-flex items-center gap-1 px-2 py-0.5 rounded border border-slate-200 bg-slate-50 text-[10px] font-medium text-slate-500 hover:text-emerald-700 hover:border-emerald-200 transition-colors cursor-pointer"
            >
              <PenTool className="w-2.5 h-2.5" />
              <span>{t('signature.signWithMouse')}</span>
            </button>
          </div>
        ) : (
          <div className="w-full text-center space-y-1">
            {signatureImage ? (
              <img
                src={signatureImage}
                alt={`${t('signature.altPrefix')} ${resolvedTitle}`}
                className="h-12 max-w-[180px] object-contain mx-auto"
              />
            ) : (
              <p className="text-slate-400 select-none">
                {t('signature.signPrefix')} ...........................................................
              </p>
            )}
            <p className="font-medium text-slate-800">
              ({signerName || '...........................................................'})
            </p>
          </div>
        )}
      </div>

      <div className="text-[11px] text-slate-600 mt-1.5 pt-1 border-t border-slate-100">
        {position && <p className="text-slate-700 font-medium">{position}</p>}
        <p className="text-slate-500 mt-0.5">
          {t('signature.datePrefix')} {date || '....../....../..........'}
        </p>
        {notes && <p className="text-[10px] text-slate-400 italic mt-0.5">{notes}</p>}
      </div>
    </div>
  );
}
