import React from 'react';
import { AlertTriangle, RefreshCw, Home, ChevronDown, ChevronUp } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    // Keep a console trace for developers
    console.error('[IMH Portal ErrorBoundary caught error]:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    try {
      // Clear hash or page params if any, and return to root dashboard
      if (window.location.hash) {
        window.location.hash = '';
      }
      this.setState({ hasError: false, error: null, errorInfo: null });
      window.location.href = '/';
    } catch (_e) {
      window.location.reload();
    }
  };

  toggleDetails = () => {
    this.setState((prev) => ({ showDetails: !prev.showDetails }));
  };

  render() {
    if (this.state.hasError) {
      const errorMsg = this.state.error?.message || 'เกิดข้อผิดพลาดในการประมวลผลหน้าจอ';
      const stack = this.state.error?.stack || '';
      const componentStack = this.state.errorInfo?.componentStack || '';

      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="max-w-xl w-full bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
            {/* Top decorative banner */}
            <div className="bg-rose-600 px-6 py-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-base font-bold">โรงพยาบาล อินเตอร์เมดฯ (IMH Portal)</h1>
                  <p className="text-xs text-rose-100">ระบบตรวจพบข้อผิดพลาดในการแสดงผลหน้าจอ</p>
                </div>
              </div>
              <span className="text-[11px] font-mono bg-black/20 px-2 py-0.5 rounded">
                E-FORM
              </span>
            </div>

            {/* Content Body */}
            <div className="p-6">
              <div className="mb-4">
                <h2 className="text-lg font-bold text-slate-800 mb-1">
                  ขออภัยในความไม่สะดวก
                </h2>
                <p className="text-sm text-slate-600">
                  ระบบไม่สามารถแสดงผลหน้านี้ได้ชั่วคราว ข้อมูลของคุณยังไม่สูญหาย คุณสามารถลองรีเฟรชหน้าเว็บ หรือกลับไปยังหน้าหลักเพื่อเริ่มใหม่อีกครั้ง
                </p>
              </div>

              {/* Error Message Box */}
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 font-mono mb-5 break-words">
                <span className="font-bold">สาเหตุ: </span>
                {errorMsg}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center gap-3 mb-4">
                <button
                  type="button"
                  onClick={this.handleReload}
                  className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold transition-all shadow-sm"
                >
                  <RefreshCw className="w-4 h-4" />
                  รีเฟรชหน้าเว็บ (Reload)
                </button>
                <button
                  type="button"
                  onClick={this.handleGoHome}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-medium transition-all"
                >
                  <Home className="w-4 h-4" />
                  กลับหน้าหลัก
                </button>
              </div>

              {/* Technical Details Toggle */}
              <div className="border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={this.toggleDetails}
                  className="text-xs text-slate-500 hover:text-slate-700 flex items-center gap-1 font-medium cursor-pointer"
                >
                  {this.state.showDetails ? (
                    <>
                      <ChevronUp className="w-3.5 h-3.5" /> ซ่อนข้อมูลทางเทคนิคสำหรับ IT Support
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-3.5 h-3.5" /> แสดงข้อมูลทางเทคนิคสำหรับ IT Support
                    </>
                  )}
                </button>

                {this.state.showDetails && (
                  <div className="mt-2 p-3 bg-slate-900 text-slate-200 rounded-lg text-[11px] font-mono overflow-auto max-h-56 leading-relaxed">
                    <div className="text-rose-400 font-bold mb-1">{errorMsg}</div>
                    {stack && <pre className="whitespace-pre-wrap text-slate-300">{stack}</pre>}
                    {componentStack && (
                      <div className="mt-2 pt-2 border-t border-slate-700 text-slate-400">
                        <div className="font-semibold text-slate-300 mb-0.5">Component Stack:</div>
                        <pre className="whitespace-pre-wrap">{componentStack}</pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Card Footer */}
            <div className="bg-slate-50 px-6 py-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <span>ฝ่ายบริหารสารสนเทศ (IT Department) โทร. 1104</span>
              <span>IMH Hospital ITGC & PDPA</span>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
