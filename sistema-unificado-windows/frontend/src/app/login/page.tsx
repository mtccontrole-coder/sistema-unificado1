'use client';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { LogIn, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('admin@itc.local');
  const [senha, setSenha] = useState('admin123');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, senha);
      toast.success('Bem-vindo!');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Credenciais inválidas');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-700 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8 text-white">
          <h1 className="text-4xl font-bold mb-2">MTC · ITC</h1>
          <p className="text-slate-300">Sistema Unificado de Gestão</p>
        </div>

        <form onSubmit={onSubmit} className="card space-y-4">
          <h2 className="text-xl font-semibold mb-2">Acessar</h2>

          <div>
            <label className="block text-sm font-medium mb-1">E-mail</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Senha</label>
            <input
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400"
              required
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
            {loading ? <Loader2 className="animate-spin" size={18} /> : <LogIn size={18} />}
            Entrar
          </button>

          <div className="text-xs text-slate-500 pt-2 border-t mt-4">
            <p className="font-semibold mb-1">Contas de teste:</p>
            <p>admin@itc.local / admin123 (ITC)</p>
            <p>admin@mtc.local / admin123 (MTC)</p>
            <p>coord@itc.local / coord123</p>
            <p>prof@itc.local / prof123</p>
          </div>
        </form>
      </div>
    </div>
  );
}
