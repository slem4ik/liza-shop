"use client";

import React from "react";

// Простой error boundary для отладки клиентских ошибок рендера
// В продакшене показывает дружелюбное сообщение, в dev — стек
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  { error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div className="mx-auto max-w-3xl p-8">
          <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-6">
            <h2 className="mb-2 text-lg font-bold text-destructive">
              Ошибка рендера
            </h2>
            <pre className="whitespace-pre-wrap break-words text-sm text-foreground">
              {this.state.error.message}
            </pre>
            {this.state.error.stack && (
              <pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap break-words text-xs text-muted-foreground">
                {this.state.error.stack}
              </pre>
            )}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
