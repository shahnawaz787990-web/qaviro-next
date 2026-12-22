'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const cleanEmail = email.trim().toLowerCase();
      const cleanPhone = phone.trim();

      if (cleanPhone) {
        const { data: existingPhone } = await supabase
          .from('profiles')
          .select('id')
          .eq('phone', cleanPhone)
          .maybeSingle();

        if (existingPhone) {
          setError('This phone number is already registered.');
          setLoading(false);
          return;
        }
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            phone: cleanPhone,
            role: 'buyer',
          },
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        setLoading(false);
        return;
      }

      if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        setError('This email is already registered. Please log in.');
        setLoading(false);
        return;
      }

      if (data?.user) {
        const { error: profileError } = await supabase.from('profiles').upsert({
          id: data.user.id,
          email: cleanEmail,
          full_name: fullName.trim(),
          phone: cleanPhone,
          role: 'buyer',
          is_seller: false,
        });

        if (profileError) {
          setError(profileError.message);
          setLoading(false);
          return;
        }
      }

      setMessage('Buyer account created! Go to the profile menu to become a seller.');
    } catch (err) {
      setError(err?.message || 'Something went wrong during sign up. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setError('');
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (oauthError) setError(oauthError.message);
  };

  return (
    <div style={{ maxWidth: 420, margin: '60px auto', padding: 24, border: '1px solid #ddd', borderRadius: 12 }}>
      <h1 style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 16 }}>Sign Up</h1>

      <form onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <input
          type="text"
          placeholder="Full Name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
          style={{ padding: 10, border: '1px solid #ccc', borderRadius: 6 }}
        />
        <input
          type="tel"
          placeholder="Phone Number (e.g. 03001234567)"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
          style={{ padding: 10, border: '1px solid #ccc', borderRadius: 6 }}
        />
        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ padding: 10, border: '1px solid #ccc', borderRadius: 6 }}
        />
        <input
          type="password"
          placeholder="Password (min 6 chars)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          style={{ padding: 10, border: '1px solid #ccc', borderRadius: 6 }}
        />

        {error && <p style={{ color: 'red', fontSize: 14 }}>{error}</p>}
        {message && <p style={{ color: 'green', fontSize: 14 }}>{message}</p>}

        <button
          type="submit"
          disabled={loading}
          style={{ padding: 12, background: '#000', color: '#fff', borderRadius: 6, cursor: 'pointer' }}
        >
          {loading ? 'Creating account...' : 'Create Buyer Account'}
        </button>
      </form>

      <button
        type="button"
        onClick={handleGoogleSignup}
        style={{ width: '100%', marginTop: 12, padding: 12, background: '#fff', border: '1px solid #333', borderRadius: 6, cursor: 'pointer' }}
      >
        Continue with Google
      </button>

      <p style={{ marginTop: 14, fontSize: 14 }}>
        Already have an account?{' '}
        <button
          type="button"
          onClick={() => router.push('/login')}
          style={{ color: 'blue', textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer' }}
        >
          Log in
        </button>
      </p>
    </div>
  );
}
