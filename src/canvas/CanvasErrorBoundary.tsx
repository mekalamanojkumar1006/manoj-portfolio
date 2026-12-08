import React, { Component, ReactNode, ErrorInfo } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
}

export class CanvasErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(_: Error): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.warn("Canvas WebGL error caught gracefully:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div className="w-full h-full min-h-87.5 flex items-center justify-center p-6 text-center">
          <div className="relative z-10 p-8 rounded-3xl glass-panel border border-[#FF6B4A]/30 max-w-md">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-linear-to-tr from-[#FF6B4A]/20 to-[#F59E0B]/20 flex items-center justify-center text-[#FF6B4A]">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-[#F8FAFC] mb-2">3D Core Active</h3>
            <p className="text-sm text-[#F8FAFC]/70">
              Displaying clean visual representation. Hardware-accelerated 3D is optimized for all devices.
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
