'use client';

import { useState, useEffect } from 'react';
import { UserCircle } from 'lucide-react';
import { LendLeapApp } from '@/components/shelf/shelf-share-app';
import UserAuthModal from '@/components/UserAuthModal';

export default function Page() {
  const [currentUser, setCurrentUser] = useState<{ id: string; name: string; phone: string } | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('shelfshare_user');
    if (saved) setCurrentUser(JSON.parse(saved));
  }, []);

  const handleUserChange = (user: { id: string; name: string; phone: string } | null) => {
    setCurrentUser(user);
    if (user) localStorage.setItem('shelfshare_user', JSON.stringify(user));
    else localStorage.removeItem('shelfshare_user');
    setShowAuthModal(false);
  };

  return (
    <div className="relative min-h-screen">
      {/* Floating Login / Profile Button */}
      <button
        onClick={() => setShowAuthModal(true)}
        className="fixed top-3.5 right-4 z-50 flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#1B4332] text-white shadow-md text-xs font-semibold hover:bg-[#143326] transition"
      >
        <UserCircle className="w-4 h-4" />
        <span>{currentUser ? currentUser.name : 'Login / Profile'}</span>
      </button>

      {/* Main v0 App */}
      <LendLeapApp />

      {/* Login & Edit Name Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="relative w-full max-w-sm">
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute -top-9 right-0 text-white text-sm font-semibold underline"
            >
              Close ✕
            </button>
            <UserAuthModal
              currentUser={currentUser}
              onUserChange={handleUserChange}
            />
          </div>
        </div>
      )}
    </div>
  );
}
