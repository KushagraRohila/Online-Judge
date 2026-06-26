import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, ListChecks, PencilLine, PlusCircle, ShieldCheck, Trash2 } from 'lucide-react';
import { api } from '../lib/axios';
import { useAuth } from '../store/AuthContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import type { Problem } from '../types';

interface ProblemFormState {
  title: string;
  statement: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  executionMode: 'STANDARD' | 'SPECIAL' | 'FLOATING_POINT' | 'INTERACTIVE';
  timeLimit: string;
  memoryLimit: string;
  precision: string;
  validatorCode: string;
}

const emptyForm: ProblemFormState = {
  title: '',
  statement: '',
  difficulty: 'EASY',
  inputFormat: '',
  outputFormat: '',
  constraints: '',
  executionMode: 'STANDARD',
  timeLimit: '1000',
  memoryLimit: '256',
  precision: '',
  validatorCode: '',
};

export const AdminPage: React.FC = () => {
  const { user } = useAuth();
  const [problems, setProblems] = useState<Problem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingProblemId, setEditingProblemId] = useState<string | null>(null);
  const [form, setForm] = useState<ProblemFormState>(emptyForm);
  const [activeProblemId, setActiveProblemId] = useState<string | null>(null);
  const [testCaseInput, setTestCaseInput] = useState('');
  const [testCaseOutput, setTestCaseOutput] = useState('');
  const [isHidden, setIsHidden] = useState(false);
  const [submittingTestCase, setSubmittingTestCase] = useState(false);

  const selectedProblem = useMemo(
    () => problems.find((problem) => problem.id === activeProblemId) ?? null,
    [activeProblemId, problems]
  );

  useEffect(() => {
    if (user?.role !== 'ADMIN') {
      return;
    }

    void loadProblems();
  }, [user]);

  const loadProblems = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get('/problems', { params: { page: 1, limit: 100 } });
      setProblems(response.data.data || []);
      if (!activeProblemId && response.data.data?.length) {
        setActiveProblemId(response.data.data[0].id);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to load problems right now.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingProblemId(null);
  };

  const handleFieldChange = (field: keyof ProblemFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmitProblem = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!form.title.trim() || !form.statement.trim()) {
      setError('Title and statement are required.');
      return;
    }

    setSaving(true);
    setError(null);

    const payload = {
      title: form.title.trim(),
      statement: form.statement.trim(),
      difficulty: form.difficulty,
      inputFormat: form.inputFormat.trim(),
      outputFormat: form.outputFormat.trim(),
      constraints: form.constraints.trim(),
      judgeType: form.executionMode,
      timeLimit: Number(form.timeLimit) || 1000,
      memoryLimit: Number(form.memoryLimit) || 256,
      precision: form.precision ? Number(form.precision) : null,
      validatorCode: form.validatorCode.trim() || null,
    };

    try {
      if (editingProblemId) {
        await api.patch(`/problems/${editingProblemId}`, payload);
      } else {
        await api.post('/problems', payload);
      }

      await loadProblems();
      resetForm();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Problem save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleEditProblem = (problem: Problem) => {
    setEditingProblemId(problem.id);
    setForm({
      title: problem.title,
      statement: problem.statement,
      difficulty: problem.difficulty,
      inputFormat: problem.inputFormat,
      outputFormat: problem.outputFormat,
      constraints: problem.constraints,
      executionMode: problem.judgeType ?? 'STANDARD',
      timeLimit: String(problem.timeLimit),
      memoryLimit: String(problem.memoryLimit),
      precision: problem.precision ? String(problem.precision) : '',
      validatorCode: problem.statement || '',
    });
    setActiveProblemId(problem.id);
  };

  const handleDeleteProblem = async (problemId: string) => {
    if (!window.confirm('Delete this problem and its related records?')) {
      return;
    }

    try {
      await api.delete(`/problems/${problemId}`);
      await loadProblems();
      if (activeProblemId === problemId) {
        setActiveProblemId(null);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Delete failed.');
    }
  };

  const handleCreateTestCase = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!activeProblemId) {
      setError('Select a problem before adding a test case.');
      return;
    }

    setSubmittingTestCase(true);
    setError(null);

    try {
      await api.post(`/testcases/problems/${activeProblemId}`, {
        input: testCaseInput.trim(),
        output: testCaseOutput.trim(),
        isHidden,
      });
      setTestCaseInput('');
      setTestCaseOutput('');
      setIsHidden(false);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Test case creation failed.');
    } finally {
      setSubmittingTestCase(false);
    }
  };

  if (!user) {
    return null;
  }

  if (user.role !== 'ADMIN') {
    return (
      <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-6 text-sm text-red-300">
        <div className="flex items-center gap-2 font-semibold">
          <ShieldCheck className="h-4 w-4" />
          Admin access required
        </div>
        <p className="mt-2 text-red-200/80">This workspace is reserved for administrators.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-primary/20 bg-gradient-to-br from-violet-500/15 via-slate-900/80 to-slate-950/70 p-6 shadow-[0_20px_80px_rgba(2,6,23,0.35)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.25em] text-primary/80">
              <ShieldCheck className="h-4 w-4" />
              Admin workspace
            </div>
            <h1 className="text-3xl font-black tracking-tight text-white">Problem Studio</h1>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Create problems, update existing ones, and attach test cases directly from the dashboard.
            </p>
          </div>
          <div className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-sm font-semibold text-emerald-400">
            {problems.length} active problems
          </div>
        </div>
      </div>

      {error ? (
        <div className="flex items-start gap-2 rounded-2xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">Create or update a problem</h2>
              <p className="text-sm text-muted-foreground">This uses the protected admin endpoints for problem management.</p>
            </div>
            <div className="rounded-full border border-white/10 bg-white/5 p-2 text-primary">
              <PlusCircle className="h-4 w-4" />
            </div>
          </div>

          <form className="space-y-4" onSubmit={handleSubmitProblem}>
            <Input
              placeholder="Problem title"
              value={form.title}
              onChange={(event) => handleFieldChange('title', event.target.value)}
            />
            <textarea
              className="min-h-28 w-full rounded-2xl border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-white placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              placeholder="Problem statement"
              value={form.statement}
              onChange={(event) => handleFieldChange('statement', event.target.value)}
            />
            <div className="grid gap-4 md:grid-cols-2">
              <select
                className="h-11 w-full rounded-xl border border-white/10 bg-slate-900/70 px-3 text-sm text-white"
                value={form.difficulty}
                onChange={(event) => handleFieldChange('difficulty', event.target.value)}
              >
                <option value="EASY">EASY</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HARD">HARD</option>
              </select>
              <select
                className="h-11 w-full rounded-xl border border-white/10 bg-slate-900/70 px-3 text-sm text-white"
                value={form.executionMode}
                onChange={(event) => handleFieldChange('executionMode', event.target.value)}
              >
                <option value="STANDARD">STANDARD</option>
                <option value="SPECIAL">SPECIAL</option>
                <option value="FLOATING_POINT">FLOATING_POINT</option>
                <option value="INTERACTIVE">INTERACTIVE</option>
              </select>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <Input
                placeholder="Time limit (ms)"
                value={form.timeLimit}
                onChange={(event) => handleFieldChange('timeLimit', event.target.value)}
              />
              <Input
                placeholder="Memory limit (MB)"
                value={form.memoryLimit}
                onChange={(event) => handleFieldChange('memoryLimit', event.target.value)}
              />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <Input
                placeholder="Input format"
                value={form.inputFormat}
                onChange={(event) => handleFieldChange('inputFormat', event.target.value)}
              />
              <Input
                placeholder="Output format"
                value={form.outputFormat}
                onChange={(event) => handleFieldChange('outputFormat', event.target.value)}
              />
            </div>
            <Input
              placeholder="Constraints"
              value={form.constraints}
              onChange={(event) => handleFieldChange('constraints', event.target.value)}
            />
            <Input
              placeholder="Precision"
              value={form.precision}
              onChange={(event) => handleFieldChange('precision', event.target.value)}
            />
            <textarea
              className="min-h-20 w-full rounded-2xl border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-white placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              placeholder="Validator code (optional)"
              value={form.validatorCode}
              onChange={(event) => handleFieldChange('validatorCode', event.target.value)}
            />
            <div className="flex flex-wrap gap-3">
              <Button type="submit" isLoading={saving}>
                {editingProblemId ? 'Update problem' : 'Create problem'}
              </Button>
              <Button type="button" variant="ghost" onClick={resetForm}>
                Reset
              </Button>
            </div>
          </form>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">Problem list</h2>
                <p className="text-sm text-muted-foreground">Edit or remove problems quickly.</p>
              </div>
              <div className="rounded-full border border-white/10 bg-white/5 p-2 text-primary">
                <ListChecks className="h-4 w-4" />
              </div>
            </div>

            {loading ? (
              <div className="text-sm text-muted-foreground">Loading problems…</div>
            ) : problems.length === 0 ? (
              <div className="text-sm text-muted-foreground">No problems found yet.</div>
            ) : (
              <div className="space-y-2">
                {problems.map((problem) => (
                  <div
                    key={problem.id}
                    className={`flex items-center justify-between rounded-2xl border px-3 py-3 ${activeProblemId === problem.id ? 'border-primary/25 bg-primary/10' : 'border-white/10 bg-white/5'}`}
                  >
                    <div>
                      <p className="font-medium text-white">{problem.title}</p>
                      <p className="text-xs text-muted-foreground">{problem.difficulty} • {problem.judgeType}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="ghost" onClick={() => handleEditProblem(problem)}>
                        <PencilLine className="mr-1 h-4 w-4" />
                        Edit
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setActiveProblemId(problem.id)}>
                        Select
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => handleDeleteProblem(problem.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">Attach test cases</h2>
                <p className="text-sm text-muted-foreground">Use the active problem to seed test inputs and outputs.</p>
              </div>
              <div className="rounded-full border border-white/10 bg-white/5 p-2 text-primary">
                <ListChecks className="h-4 w-4" />
              </div>
            </div>

            <div className="mb-3 text-sm text-muted-foreground">
              Active problem: <span className="font-medium text-white">{selectedProblem?.title || 'None selected'}</span>
            </div>

            <form className="space-y-3" onSubmit={handleCreateTestCase}>
              <textarea
                className="min-h-24 w-full rounded-2xl border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-white placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                placeholder="Input"
                value={testCaseInput}
                onChange={(event) => setTestCaseInput(event.target.value)}
              />
              <textarea
                className="min-h-24 w-full rounded-2xl border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-white placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                placeholder="Expected output"
                value={testCaseOutput}
                onChange={(event) => setTestCaseOutput(event.target.value)}
              />
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <input type="checkbox" checked={isHidden} onChange={() => setIsHidden((prev) => !prev)} />
                Hidden test case
              </label>
              <Button type="submit" isLoading={submittingTestCase}>
                Add test case
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
