import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#f6f1e7] text-[#16241c] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#faf6ed] border border-[#d6c8b0] rounded-2xl p-6 shadow-xl space-y-4">
            <h1 className="text-2xl font-display text-[#7f1d1d]">
              Something went wrong on the mantel
            </h1>
            <p className="text-sm text-[#4a574e] leading-relaxed">
              We ran into a snag syncing your stocking data. Reloading usually clears this up right away.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#1b4332] text-[#faf5eb] hover:bg-[#143326] transition-colors cursor-pointer"
            >
              Reload Mantel
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
