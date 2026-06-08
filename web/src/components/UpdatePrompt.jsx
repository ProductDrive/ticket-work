import { useRegisterSW } from 'virtual:pwa-register/react';

export default function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r) {
      console.log('SW registered:', r);
    },
    onRegisterError(error) {
      console.error('SW registration failed:', error);
    },
  });

  if (!needRefresh) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 bg-indigo-600 text-white rounded-xl shadow-xl p-4 pr-12 max-w-sm animate-slide-up">
      <p className="font-semibold text-sm">Update Available</p>
      <p className="text-indigo-200 text-xs mt-1">A new version is ready. Refresh to get the latest features.</p>
      <button
        onClick={() => updateServiceWorker(true)}
        className="mt-3 bg-white text-indigo-700 px-4 py-1.5 rounded-lg text-xs font-semibold hover:bg-indigo-50 transition"
      >
        Refresh Now
      </button>
      <button
        onClick={() => setNeedRefresh(false)}
        className="absolute top-2 right-2 text-indigo-200 hover:text-white text-lg leading-none"
        aria-label="Dismiss"
      >
        &times;
      </button>
    </div>
  );
}
