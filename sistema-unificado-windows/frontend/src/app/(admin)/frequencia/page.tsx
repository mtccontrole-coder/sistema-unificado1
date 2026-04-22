'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import { Loader2, Save, Check, X, Clock, AlertCircle } from 'lucide-react';

type Status = 'PRESENTE' | 'FALTA' | 'FALTA_JUSTIFICADA' | 'ATRASO';

const statusBtn = {
  PRESENTE: { icon: Check, color: 'bg-green-600 hover:bg-green-700', label: 'Presente' },
  FALTA: { icon: X, color: 'bg-red-600 hover:bg-red-700', label: 'Falta' },
  FALTA_JUSTIFICADA: { icon: AlertCircle, color: 'bg-yellow-600 hover:bg-yellow-700', label: 'Justif.' },
  ATRASO: { icon: Clock, color: 'bg-orange-500 hover:bg-orange-600', label: 'Atraso' },
};

export default function FrequenciaPage() {
  const [turmas, setTurmas] = useState<any[]>([]);
  const [turmaId, setTurmaId] = useState('');
  const [data, setData] = useState(() => new Date().toISOString().split('T')[0]);
  const [alunos, setAlunos] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [summary, setSummary] = useState<any>(null);

  async function loadTurmas() {
    // Usa filtros do dashboard como fonte de turmas via polos/projetos
    try {
      const { data: f } = await api.get('/dashboard/filtros');
      // Como não temos endpoint público de turmas ainda, pegamos indiretamente
      // via summary ou deixamos o usuário inserir o ID. Para este BETA:
      // inferimos a primeira turma a partir de uma matrícula
      const { data: m } = await api.get('/matriculas');
      const unique: any = {};
      m.forEach((x: any) => { if (x.turma) unique[x.turma.id] = x.turma; });
      setTurmas(Object.values(unique));
      if (Object.keys(unique).length && !turmaId) {
        setTurmaId(Object.keys(unique)[0]);
      }
    } catch {}
  }

  async function loadChamada() {
    if (!turmaId) return;
    setLoading(true);
    try {
      const { data: lista } = await api.get('/frequencias/chamada', {
        params: { turmaId, data },
      });
      setAlunos(lista);
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Erro ao carregar chamada');
    } finally {
      setLoading(false);
    }
  }

  async function loadSummary() {
    try {
      const { data: s } = await api.get('/frequencias/summary');
      setSummary(s);
    } catch {}
  }

  useEffect(() => { loadTurmas(); loadSummary(); }, []);
  useEffect(() => { loadChamada(); }, [turmaId, data]);

  function setStatus(alunoId: string, status: Status) {
    setAlunos((prev) => prev.map((a) => a.alunoId === alunoId ? { ...a, status } : a));
  }

  async function salvar() {
    const registros = alunos
      .filter((a) => a.status)
      .map((a) => ({ alunoId: a.alunoId, status: a.status, justificativa: a.justificativa }));

    if (!registros.length) { toast.error('Marque ao menos um aluno'); return; }

    setSaving(true);
    try {
      await api.post('/frequencias/chamada', { turmaId, data, registros });
      toast.success('Chamada salva');
      loadSummary();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Erro ao salvar');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Frequência · Chamada</h1>
        <p className="text-sm text-slate-500">3 faltas consecutivas geram pendência crítica automaticamente</p>
      </div>

      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <MiniKPI label="Presenças hoje" value={summary.presencasHoje} color="text-green-700" />
          <MiniKPI label="Faltas hoje" value={summary.faltasHoje} color="text-red-700" />
          <MiniKPI label="Atrasos hoje" value={summary.atrasosHoje} color="text-orange-700" />
          <MiniKPI label="Taxa presença" value={`${summary.taxaPresenca}%`} color="text-blue-700" />
        </div>
      )}

      <div className="card space-y-4">
        <div className="flex flex-wrap gap-3 items-end">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Turma</label>
            <select
              value={turmaId} onChange={(e) => setTurmaId(e.target.value)}
              className="px-3 py-2 border rounded-lg text-sm min-w-[220px]"
            >
              <option value="">Selecione</option>
              {turmas.map((t: any) => <option key={t.id} value={t.id}>{t.nome}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Data</label>
            <input
              type="date" value={data} onChange={(e) => setData(e.target.value)}
              className="px-3 py-2 border rounded-lg text-sm"
            />
          </div>
          <button onClick={salvar} disabled={saving || !turmaId} className="btn-primary flex items-center gap-2">
            {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
            Salvar chamada
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-8"><Loader2 className="animate-spin" size={28} /></div>
        ) : !turmaId ? (
          <div className="text-center py-8 text-slate-500">Selecione uma turma para iniciar a chamada</div>
        ) : alunos.length === 0 ? (
          <div className="text-center py-8 text-slate-500">Nenhum aluno ativo nesta turma</div>
        ) : (
          <div className="space-y-2">
            {alunos.map((a) => (
              <div key={a.alunoId} className="flex items-center justify-between gap-3 p-3 border rounded-lg hover:bg-slate-50">
                <div className="font-medium">{a.nome}</div>
                <div className="flex gap-1.5">
                  {(Object.keys(statusBtn) as Status[]).map((s) => {
                    const { icon: Icon, color, label } = statusBtn[s];
                    const active = a.status === s;
                    return (
                      <button
                        key={s}
                        onClick={() => setStatus(a.alunoId, s)}
                        className={`px-3 py-1.5 text-xs text-white rounded-lg flex items-center gap-1 transition ${
                          active ? color : 'bg-slate-300 hover:bg-slate-400'
                        }`}
                      >
                        <Icon size={14} /> {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function MiniKPI({ label, value, color = 'text-slate-800' }: any) {
  return (
    <div className="card py-4">
      <div className="text-xs text-slate-500">{label}</div>
      <div className={`text-2xl font-bold ${color}`}>{value}</div>
    </div>
  );
}
