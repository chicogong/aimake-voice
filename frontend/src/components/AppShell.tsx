import React from 'react';
import { ClerkProvider } from '@clerk/clerk-react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Mic, AlertTriangle, ExternalLink, RefreshCw } from 'lucide-react';
import App from '@/App';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
    },
  },
});

/** Validate that a Clerk publishable key is present and not a placeholder. */
export function isValidClerkPublishableKey(key?: string): key is string {
  const trimmed = key?.trim() ?? '';
  return (
    /^pk_(live|test)_[A-Za-z0-9]+/.test(trimmed) &&
    !trimmed.includes('your_key_here') &&
    !trimmed.includes('placeholder')
  );
}

interface FallbackProps {
  title: string;
  description: string;
}

/** Graceful branded fallback view rendered instead of crashing to an empty root. */
export function AuthConfigFallback({ title, description }: FallbackProps) {
  return (
    <main className="min-h-screen bg-background text-foreground flex items-center justify-center px-4 py-12">
      <div className="max-w-lg w-full rounded-2xl border bg-card p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow">
            <Mic className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-muted-foreground">AIMake</p>
            <h1 className="text-lg font-bold tracking-tight">{title}</h1>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm">
          <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
          <p className="text-muted-foreground leading-relaxed">{description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity"
          >
            <RefreshCw className="h-4 w-4" />
            刷新重试
          </button>
          <a
            href="https://aimake.cc"
            className="inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-muted transition-colors"
          >
            访问 Aimake Studio
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href="https://products.aimake.cc"
            className="inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-muted transition-colors"
          >
            产品合集
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </main>
  );
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class RootErrorBoundary extends React.Component<React.PropsWithChildren, ErrorBoundaryState> {
  constructor(props: React.PropsWithChildren) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: Error): void {
    console.error('AIMake application error:', error);
  }

  override render() {
    if (this.state.hasError) {
      return (
        <AuthConfigFallback
          title="页面加载遇到异常"
          description="工作台初始化失败，请刷新重试或稍后再访问。如问题持续，请联系站点管理员检查前端环境配置。"
        />
      );
    }
    return this.props.children;
  }
}

/** Root application wrapper that avoids mounting Clerk-dependent routes without a valid key. */
export function AppRoot({ publishableKey }: { publishableKey?: string }) {
  if (!isValidClerkPublishableKey(publishableKey)) {
    console.warn('Authentication disabled: Missing or invalid VITE_CLERK_PUBLISHABLE_KEY');
    return (
      <AuthConfigFallback
        title="AI 语音工作台 · 服务配置维护中"
        description="当前部署环境缺少有效的身份认证配置（VITE_CLERK_PUBLISHABLE_KEY），为避免页面异常中断，已安全切换至维护提示视图。"
      />
    );
  }

  return (
    <RootErrorBoundary>
      <ClerkProvider publishableKey={publishableKey}>
        <QueryClientProvider client={queryClient}>
          <App />
        </QueryClientProvider>
      </ClerkProvider>
    </RootErrorBoundary>
  );
}
