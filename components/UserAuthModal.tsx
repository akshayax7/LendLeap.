'use client';
import { useState } from 'react';
import { supabase } from '../LendLeap/lib/supabase';

export default function UserAuthModal({
  currentUser,
  onUserChange,
}: {
  currentUser: { id: string; name: string; phone: string } | null;
  onUserChange: (user: { id: string; name: string; phone: string } | null) => void;
}) {
  const [mode, setMode] = useState<'login' | 'register' | 'edit'>(currentUser ? 'edit' : 'login');
  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [pin, setPin] = useState('');

  // Login with Phone + PIN
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data } = await supabase
      .from('users')
      .select('*')
      .eq('phone', phone)
      .eq('guardian_pin', pin)
      .single();

    if (data) {
      onUserChange(data);
      alert(`Welcome back, ${data.name}!`);
    } else {
      alert('Invalid Phone Number or 4-Digit PIN.');
    }
  };

  // Register New Account
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, error } = await supabase
      .from('users')
      .insert([{ name, phone, guardian_pin: pin }])
      .select()
      .single();

    if (error) alert('Phone already registered!');
    else if (data) {
      onUserChange(data);
      alert('Account created & logged in!');
    }
  };

  // Update Name or PIN
  const handleUpdateName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    const { data, error } = await supabase
      .from('users')
      .update({ name })
      .eq('id', currentUser.id)
      .select()
      .single();

    if (!error && data) {
      onUserChange(data);
      alert('Name updated!');
    }
  };

  return (
    <div className="p-5 bg-white rounded-2xl border max-w-sm mx-auto space-y-4">
      {currentUser ? (
        <form onSubmit={handleUpdateName} className="space-y-3">
          <h3 className="font-bold text-lg">Edit Profile ({currentUser.phone})</h3>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter new name"
            className="w-full px-3 py-2 border rounded-xl"
            required
          />
          <div className="flex gap-2">
            <button type="submit" className="flex-1 py-2 bg-[#1B4332] text-white rounded-xl font-medium">
              Save Name
            </button>
            <button
              type="button"
              onClick={() => onUserChange(null)}
              className="px-4 py-2 border rounded-xl text-rose-600 font-medium"
            >
              Logout
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="flex gap-2 border-b pb-2">
            <button
              onClick={() => setMode('login')}
              className={`flex-1 py-1.5 rounded-lg text-sm font-semibold ${mode === 'login' ? 'bg-[#1B4332] text-white' : ''}`}
            >
              Login
            </button>
            <button
              onClick={() => setMode('register')}
              className={`flex-1 py-1.5 rounded-lg text-sm font-semibold ${mode === 'register' ? 'bg-[#1B4332] text-white' : ''}`}
            >
              New Reader
            </button>
          </div>

          <form onSubmit={mode === 'login' ? handleLogin : handleRegister} className="space-y-3">
            {mode === 'register' && (
              <input
                type="text"
                placeholder="Child / Parent Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl"
                required
              />
            )}
            <input
              type="tel"
              placeholder="Parent Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 border rounded-xl"
              required
            />
            <input
              type="password"
              maxLength={4}
              placeholder="4-Digit Guardian PIN"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="w-full px-3 py-2 border rounded-xl"
              required
            />
            <button type="submit" className="w-full py-2.5 bg-[#1B4332] text-white rounded-xl font-semibold">
              {mode === 'login' ? 'Login' : 'Create Account'}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
