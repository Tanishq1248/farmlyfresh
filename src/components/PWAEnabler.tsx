'use client'
import { useEffect, useState } from 'react'
import { Download, X } from 'lucide-react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed', platform: string }>;
}

export function PWAEnabler() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('/sw.js').then(
          function (registration) {
            console.log('PWA Service Worker registered successfully', registration.scope)
          },
          function (err) {
            console.log('PWA Service Worker registration failed ', err)
          }
        )
      })
    }

    const handler = (e: Event) => {
      // Prevent Chrome 67 and earlier from automatically showing the prompt
      e.preventDefault();
      // Stash the event so it can be triggered later.
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setIsReady(true);
    };

    window.addEventListener('beforeinstallprompt', handler);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
    }
  }, [])

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
      setDeferredPrompt(null);
      setIsReady(false);
    }
  };

  if (!isReady || dismissed) return null;

  return (
    <div className="fixed bottom-[90px] lg:bottom-6 left-1/2 -translate-x-1/2 z-[100] w-[92%] max-w-sm">
      <div className="bg-gray-900/95 backdrop-blur-md rounded-2xl p-4 shadow-2xl border border-white/10 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center shrink-0">
            <Download className="text-white w-5 h-5" />
          </div>
          <div>
            <h4 className="text-white font-bold text-sm tracking-wide">Install App</h4>
            <p className="text-gray-300 text-[10px] font-medium">Add to your home screen for easy access</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleInstallClick}
            className="bg-primary hover:bg-primary-dark active:scale-95 transition-all text-white text-xs font-bold py-2 px-4 rounded-xl shadow-sm whitespace-nowrap"
          >
            Install
          </button>
          <button onClick={() => setDismissed(true)} className="p-2 text-gray-400 hover:text-white transition-colors rounded-xl hover:bg-white/10">
            <X size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}