'use client';

import type { ReceivedChatMessage } from '@livekit/components-react';
import { ShimmerText } from '@/components/livekit/shimmer-text';
import { cn } from '@/lib/utils';

interface PreConnectMessageProps {
  messages?: ReceivedChatMessage[];
  className?: string;
}

export function PreConnectMessage({ className, messages = [] }: PreConnectMessageProps) {
  const showMessage = messages.length === 0;

  return (
    <>
      {showMessage && (
        <p
          aria-hidden={!showMessage}
          className={cn(
            'pointer-events-none text-center preconnect-fade-in',
            className,
          )}
        >
          <ShimmerText className="text-sm font-semibold">
            Agent is listening, ask it a question
          </ShimmerText>
        </p>
      )}

      <style jsx>{`
        @keyframes preconnectFadeIn {
          0% {
            opacity: 0;
          }
          100% {
            opacity: 1;
          }
        }

        .preconnect-fade-in {
          animation: preconnectFadeIn 0.5s ease-in 0.8s both;
        }
      `}</style>
    </>
  );
}
