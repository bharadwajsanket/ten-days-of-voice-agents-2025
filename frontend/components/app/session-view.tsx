'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { AppConfig } from '@/app-config';
import { ChatTranscript } from '@/components/app/chat-transcript';
import { PreConnectMessage } from '@/components/app/preconnect-message';
import { TileLayout } from '@/components/app/tile-layout';
import {
  AgentControlBar,
  type ControlBarControls,
} from '@/components/livekit/agent-control-bar/agent-control-bar';
import { useChatMessages } from '@/hooks/useChatMessages';
import { useConnectionTimeout } from '@/hooks/useConnectionTimout';
import { useDebugMode } from '@/hooks/useDebug';
import { cn } from '@/lib/utils';
import { ScrollArea } from '../livekit/scroll-area/scroll-area';

const IN_DEVELOPMENT = process.env.NODE_ENV !== 'production';

interface FadeProps {
  top?: boolean;
  bottom?: boolean;
  className?: string;
}

export function Fade({ top = false, bottom = false, className }: FadeProps) {
  return (
    <div
      className={cn(
        'pointer-events-none h-4',
        top && 'bg-gradient-to-b from-slate-950 to-transparent',
        bottom && 'bg-gradient-to-t from-slate-950 to-transparent',
        className,
      )}
    />
  );
}

// Animated Audio Visualizer
function AudioVisualizer() {
  return (
    <div className="flex items-center gap-1 h-5">
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="w-1 bg-gradient-to-t from-cyan-400 to-emerald-400 rounded-full audio-bar"
          style={{
            animationDelay: `${i * 0.15}s`,
            height: '100%',
          }}
        />
      ))}
      <style jsx>{`
        @keyframes audioWave {
          0%,
          100% {
            transform: scaleY(0.3);
            opacity: 0.6;
          }
          50% {
            transform: scaleY(1);
            opacity: 1;
          }
        }
        .audio-bar {
          animation: audioWave 1.2s ease-in-out infinite;
          transform-origin: bottom;
        }
      `}</style>
    </div>
  );
}

// Floating particles background
function FloatingParticles() {
  const particles = Array.from({ length: 15 }, (_, i) => i);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((i) => (
        <div
          key={i}
          className="absolute w-1 h-1 bg-cyan-400/30 rounded-full particle"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 8}s`,
            animationDuration: `${8 + Math.random() * 12}s`,
          }}
        />
      ))}
      <style jsx>{`
        @keyframes float {
          0%,
          100% {
            transform: translate(0, 0) scale(1);
            opacity: 0;
          }
          10% {
            opacity: 0.3;
          }
          50% {
            transform: translate(var(--tx, 30px), var(--ty, -60px)) scale(1.2);
            opacity: 0.5;
          }
          90% {
            opacity: 0.2;
          }
        }
        .particle {
          animation: float 15s ease-in-out infinite;
          --tx: ${Math.random() * 60 - 30}px;
          --ty: ${Math.random() * -100 - 20}px;
        }
      `}</style>
    </div>
  );
}

// Status indicator
function StatusIndicator({ isActive }: { isActive: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div
        className={cn(
          'relative w-2 h-2 rounded-full transition-all duration-300',
          isActive ? 'bg-emerald-400' : 'bg-slate-500',
        )}
      >
        {isActive && (
          <>
            <div className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-75" />
            <div className="absolute inset-0 rounded-full bg-emerald-400/50 blur-sm" />
          </>
        )}
      </div>
      <span
        className={cn(
          'text-xs font-mono tracking-wider transition-colors duration-300',
          isActive ? 'text-emerald-400' : 'text-slate-500',
        )}
      >
        {isActive ? 'LIVE' : 'IDLE'}
      </span>
    </div>
  );
}

// Performance metrics overlay (optional, can be toggled)
function PerformanceMetrics() {
  const [fps, setFps] = useState(60);

  useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();
    let animationId: number;

    const measureFPS = () => {
      frameCount++;
      const currentTime = performance.now();

      if (currentTime >= lastTime + 1000) {
        setFps(Math.round((frameCount * 1000) / (currentTime - lastTime)));
        frameCount = 0;
        lastTime = currentTime;
      }

      animationId = requestAnimationFrame(measureFPS);
    };

    animationId = requestAnimationFrame(measureFPS);
    return () => cancelAnimationFrame(animationId);
  }, []);

  return (
    <div className="fixed top-4 right-4 z-[100] px-3 py-1.5 rounded-lg border border-white/10 bg-black/60 backdrop-blur-xl">
      <div className="flex items-center gap-2 text-xs font-mono">
        <span className="text-white/50">FPS:</span>
        <span
          className={cn(
            'font-semibold transition-colors',
            fps >= 120
              ? 'text-emerald-400'
              : fps >= 80
              ? 'text-yellow-400'
              : 'text-red-400',
          )}
        >
          {fps}
        </span>
      </div>
    </div>
  );
}

interface SessionViewProps {
  appConfig: AppConfig;
}

export const SessionView = ({
  appConfig,
  ...props
}: React.ComponentProps<'section'> & SessionViewProps) => {
  // keep these so imports aren't unused + behavior stays like templates
  useConnectionTimeout(200_000);
  useDebugMode({ enabled: IN_DEVELOPMENT });

  const messages = useChatMessages();
  const [chatOpen, setChatOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [showMetrics, setShowMetrics] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const controls: ControlBarControls = {
    leave: true,
    microphone: true,
    chat: appConfig.supportsChatInput,
    camera: appConfig.supportsVideoInput,
    screenShare: appConfig.supportsVideoInput,
  };

  // Auto-scroll optimization
  useEffect(() => {
    const lastMessage = messages.at(-1);
    const lastMessageIsLocal = lastMessage?.from?.isLocal === true;

    if (scrollAreaRef.current && lastMessageIsLocal) {
      const { scrollTop, scrollHeight, clientHeight } = scrollAreaRef.current;
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;

      if (isNearBottom) {
        scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
      } else {
        scrollAreaRef.current.scrollTo({
          top: scrollAreaRef.current.scrollHeight,
          behavior: 'smooth',
        });
      }
    }
  }, [messages]);

  // Entrance animation
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 300);

    return () => clearTimeout(timer);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isTypingTarget =
        target.tagName === 'INPUT' || target.tagName === 'TEXTAREA';

      // Toggle chat with 'C'
      if (e.key === 'c' && !e.ctrlKey && !e.metaKey && !isTypingTarget) {
        setChatOpen((prev) => !prev);
      }

      // Toggle metrics with 'M'
      if (e.key === 'm' && !e.ctrlKey && !e.metaKey && !isTypingTarget) {
        setShowMetrics((prev) => !prev);
      }

      // Close chat with Escape (matches [ESC] label)
      if (e.key === 'Escape') {
        setChatOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  const hasMessages = messages.length > 0;

  return (
    <section
      className="relative z-10 h-full w-full overflow-hidden"
      {...props}
    >
      {/* Optimized Background Layers */}
      <div className="pointer-events-none absolute inset-0 will-change-transform">
        {/* Base gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950" />

        {/* Glow blobs - GPU accelerated */}
        <div
          className="absolute -top-32 -left-24 h-72 w-72 rounded-full bg-cyan-500/18 blur-3xl transform-gpu"
          style={{ willChange: 'transform' }}
        />
        <div
          className="absolute bottom-[-6rem] right-[-3rem] h-80 w-80 rounded-full bg-purple-500/18 blur-3xl transform-gpu"
          style={{ willChange: 'transform' }}
        />

        {/* Subtle overlays */}
        <div className="absolute inset-0 opacity-[0.06] bg-[radial-gradient(circle_at_top,_#1e293b_0,_transparent_55%),radial-gradient(circle_at_bottom,_#0f172a_0,_transparent_55%)]" />
        <div className="absolute inset-0 opacity-[0.05] bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:80px_80px]" />
      </div>

      {/* Floating particles */}
      <FloatingParticles />

      {/* Performance Metrics (toggleable) */}
      {showMetrics && <PerformanceMetrics />}

      {/* Top Status Bar */}
      <div
        className={cn(
          'fixed top-4 left-1/2 -translate-x-1/2 z-50 transition-all duration-500 ease-out',
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4',
        )}
      >
        <div className="flex items-center gap-3 px-4 py-2 rounded-full border border-white/15 bg-white/8 backdrop-blur-2xl shadow-[0_8px_32px_rgba(0,0,0,0.6)]">
          <StatusIndicator isActive={hasMessages} />
          <div className="h-3 w-px bg-white/20" />
          <AudioVisualizer />
          <div className="h-3 w-px bg-white/20" />
          <span className="text-xs font-mono text-white/60 tracking-wider">
            IMPROV SESSION
          </span>
        </div>
      </div>

      {/* Chat Transcript with optimizations */}
      <div
        className={cn(
          'fixed inset-0 grid grid-cols-1 grid-rows-1 z-20 transition-opacity duration-300',
          chatOpen ? 'opacity-100' : 'opacity-0 pointer-events-none',
        )}
      >
        <Fade top className="absolute inset-x-4 top-0 h-40 z-10" />
        <ScrollArea
          ref={scrollAreaRef}
          className="px-4 pt-40 pb-[150px] md:px-6 md:pb-[180px]"
        >
          <div
            className={cn(
              'mx-auto max-w-2xl transition-all duration-500 ease-out',
              chatOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4',
            )}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent w-12" />
                <span className="text-xs font-mono text-cyan-400/80 tracking-widest uppercase">
                  Transcript
                </span>
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent w-12" />
              </div>
              <button
                onClick={() => setChatOpen(false)}
                className="px-2 py-1 text-xs text-white/50 hover:text-white/80 transition-colors font-mono"
              >
                [ESC]
              </button>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl overflow-hidden">
              <ChatTranscript
                hidden={!chatOpen}
                messages={messages}
                className="p-6 space-y-4"
              />
            </div>
          </div>
        </ScrollArea>
      </div>

      {/* Tile Layout - contains video feeds */}
      <TileLayout chatOpen={chatOpen} />

      {/* Bottom Control Bar */}
      <div
        className={cn(
          'fixed inset-x-3 bottom-0 z-50 md:inset-x-12 transition-all duration-500 ease-out will-change-transform',
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-full',
        )}
        style={{
          transitionDelay: isVisible ? '400ms' : '0ms',
          transform: 'translateZ(0)',
        }}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        {appConfig.isPreConnectBufferEnabled && (
          <PreConnectMessage messages={messages} className="pb-4" />
        )}

        <div className="relative mx-auto max-w-2xl pb-3 md:pb-12">
          <Fade bottom className="absolute inset-x-0 top-0 h-4 -translate-y-full" />

          <div
            className={cn(
              'relative rounded-2xl border border-white/15 bg-white/8 backdrop-blur-2xl shadow-[0_24px_72px_rgba(0,0,0,0.8)] p-3 transition-all duration-300',
              isHovering &&
                'shadow-[0_28px_80px_rgba(0,0,0,0.9)] border-white/25 translate-y-[-2px]',
            )}
          >
            <AgentControlBar controls={controls} onChatOpenChange={setChatOpen} />

            {/* Keyboard shortcuts hint */}
            <div className="mt-3 flex items-center justify-center gap-4 text-[10px] font-mono text-white/40 tracking-wider">
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/20">
                  C
                </kbd>
                Toggle Chat
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/20">
                  M
                </kbd>
                Metrics
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Global animations */}
      <style jsx>{`
        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }

        * {
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
      `}</style>
    </section>
  );
};
