import { useState, useEffect, useRef, useCallback } from 'react';
import MonacoEditor, { type Monaco } from '@monaco-editor/react';
import type { editor as MonacoEditorNS } from 'monaco-editor';
import type { Problem, Language, SubmissionStatus } from '../../../types';
import { Button } from '../../../components/ui/Button';
import { Select } from '../../../components/ui/Select';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { useAuth } from '../../../store/AuthContext';
import { useAdminProblemSubmissions, useProblemSubmissions, useSubmissionDetails } from '../../submissions/hooks';
import { SubmissionDetailCard } from '../../submissions/components/SubmissionDetailCard';
import {
  Play,
  Send,
  Settings,
  ChevronUp,
  ChevronDown,
  Terminal,
  AlertCircle,
  CheckCircle,
  Gauge,
  Cpu,
  ArrowLeft,
} from 'lucide-react';

interface CodeWorkspaceProps {
  problem: Problem;
  onBack?: () => void;
  onSubmit: (language: Language, code: string) => Promise<{ id: string }>;
  onRun?: (language: Language, code: string) => Promise<any>;
  submissionResult?: {
    id?: string;
    status: SubmissionStatus;
    executionTime?: number | null;
    memoryUsed?: number | null;
    errorMessage?: string | null;
    passedTestCases?: number;
    totalTestCases?: number;
  } | null;
  isSubmitting?: boolean;
}

const DEFAULT_TEMPLATES: Record<Language, string> = {
  CPP: `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    // Write your code here\n    return 0;\n}`,
  JAVA: `import java.util.*;\n\npublic class Solution {\n    public static void main(String[] args) {\n        // Write your code here\n    }\n}`,
  PYTHON: `# Write your code here\ndef solve():\n    pass\n\nif __name__ == "__main__":\n    solve()`,
};

export const CodeWorkspace: React.FC<CodeWorkspaceProps> = ({
  problem,
  onBack,
  onSubmit,
  onRun,
  submissionResult,
  isSubmitting,
}) => {
  const [language, setLanguage] = useState<Language>('CPP');
  const [fontSize, setFontSize] = useState<number>(14);
  const [code, setCode] = useState<string>('');
  const [showResultPanel, setShowResultPanel] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'description' | 'submissions'>('description');
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<string | null>(null);
  const { user } = useAuth();
  // Custom split pane resizing
  const [leftWidth, setLeftWidth] = useState(45); // percentage
  const containerRef = useRef<HTMLDivElement>(null);
  const isResizing = useRef(false);
  const editorInstanceRef = useRef<MonacoEditorNS.IStandaloneCodeEditor | null>(null);

  const { data: userSubmissionsRes, isLoading: loadingUserSubmissions } = useProblemSubmissions(
    problem.id,
    1,
    10,
    user?.role !== 'ADMIN'
  );
  const { data: adminSubmissionsRes, isLoading: loadingAdminSubmissions } = useAdminProblemSubmissions(
    problem.id,
    1,
    10,
    user?.role === 'ADMIN'
  );
  const submissionsRes = user?.role === 'ADMIN' ? adminSubmissionsRes : userSubmissionsRes;
  const loadingSubmissions = user?.role === 'ADMIN' ? loadingAdminSubmissions : loadingUserSubmissions;

  const { data: selectedSubmissionRes, isLoading: loadingSelectedSubmission } = useSubmissionDetails(selectedSubmissionId || '');

  useEffect(() => {
    setSelectedSubmissionId(null);
  }, [problem.id]);

  // Restore code on refresh / language change
  useEffect(() => {
    const savedCode = localStorage.getItem(`code-${problem.id}-${language}`);
    if (savedCode) {
      setCode(savedCode);
    } else {
      setCode(DEFAULT_TEMPLATES[language]);
    }
  }, [problem.id, language]);

  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Handle code change
  const handleEditorChange = (value: string | undefined) => {
    const newCode = value || '';
    setCode(newCode);
    // Debounce the localStorage write. Writing synchronously on every
    // keystroke blocks the main thread briefly, which was compounding
    // the cursor-desync issue during fast typing.
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      localStorage.setItem(`code-${problem.id}-${language}`, newCode);
    }, 400);
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLanguage(e.target.value as Language);
  };

  // Drag resizer mechanics
  const startResize = useCallback(() => {
    isResizing.current = true;
    document.addEventListener('mousemove', resize);
    document.addEventListener('mouseup', stopResize);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, []);

  const resize = useCallback((e: MouseEvent) => {
    if (!isResizing.current || !containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    const newWidth = ((e.clientX - containerRect.left) / containerRect.width) * 100;
    if (newWidth > 25 && newWidth < 75) {
      setLeftWidth(newWidth);
      // Force Monaco to re-measure its container synchronously instead of
      // waiting for its internal automaticLayout polling interval.
      // Without this, the cursor's rendered position and the actual text
      // hit-testing offset fall out of sync during a fast drag, causing
      // clicks/typing to land at the wrong character position.
      editorInstanceRef.current?.layout();
    }
  }, []);

  const stopResize = useCallback(() => {
    isResizing.current = false;
    document.removeEventListener('mousemove', resize);
    document.removeEventListener('mouseup', stopResize);
    document.body.style.cursor = 'default';
    document.body.style.userSelect = 'auto';
    // Final forced layout pass once the container has settled at its
    // final width — automaticLayout's polling can lag behind by one
    // frame, which is enough to leave the cursor mispositioned.
    requestAnimationFrame(() => {
      editorInstanceRef.current?.layout();
      editorInstanceRef.current?.focus();
    });
  }, [resize]);

  const handleSubmissionSelect = (submissionId: string) => {
    setSelectedSubmissionId(submissionId);
  };

  const handleSubmit = async () => {
    setShowResultPanel(true);
    try {
      await onSubmit(language, code);
    } catch (e) {
      console.error(e);
    }
  };

  const handleRun = async () => {
    setShowResultPanel(true);
    if (onRun) {
      await onRun(language, code);
    }
  };

  return (
    <div 
      ref={containerRef} 
      className="flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-slate-950/70 shadow-[0_25px_80px_rgba(2,6,23,0.45)] md:flex-row"
      style={{ height: 'calc(100vh - 5rem)' }}
    >
      {/* Left panel - Problem statement */}
      <div 
        style={{ width: `${leftWidth}%` }}
        className="flex h-full shrink-0 flex-col overflow-hidden border-r border-white/10 bg-slate-900/80"
      >
        <div className="flex items-center border-b border-white/10 bg-white/5">
          {onBack && (
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 px-4 py-3 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground cursor-pointer shrink-0"
              title="Back to problem list"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Problems</span>
            </button>
          )}
          <button
            onClick={() => setActiveTab('description')}
            className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'description'
                ? 'border-primary text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Description
          </button>
          <button
            onClick={() => setActiveTab('submissions')}
            className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'submissions'
                ? 'border-primary text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Submissions
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {activeTab === 'description' ? (
            <>
              {/* Header metadata */}
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground mb-2">
                  {problem.title}
                </h1>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                    problem.difficulty === 'EASY' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' :
                    problem.difficulty === 'MEDIUM' ? 'text-amber-400 bg-amber-500/10 border-amber-500/20' :
                    'text-rose-400 bg-rose-500/10 border-rose-500/20'
                  }`}>
                    {problem.difficulty}
                  </span>
                  <span className="text-xs text-muted-foreground bg-muted border px-2 py-0.5 rounded">
                    Limits: {problem.timeLimit}ms / {problem.memoryLimit}MB
                  </span>
                </div>
              </div>

              {/* Statement */}
              <div className="prose prose-invert max-w-none text-sm text-muted-foreground/90 space-y-4">
                <h3 className="text-foreground font-semibold text-base">Statement</h3>
                <p className="whitespace-pre-wrap leading-relaxed">{problem.statement}</p>
              </div>

              {/* Input format */}
              <div className="space-y-2">
                <h3 className="text-foreground font-semibold text-base">Input Format</h3>
                <p className="text-sm text-muted-foreground/90 whitespace-pre-wrap">{problem.inputFormat}</p>
              </div>

              {/* Output format */}
              <div className="space-y-2">
                <h3 className="text-foreground font-semibold text-base">Output Format</h3>
                <p className="text-sm text-muted-foreground/90 whitespace-pre-wrap">{problem.outputFormat}</p>
              </div>

              {/* Constraints */}
              <div className="space-y-2">
                <h3 className="text-foreground font-semibold text-base">Constraints</h3>
                <code className="block text-xs bg-muted/60 text-foreground p-3 rounded-lg border leading-relaxed whitespace-pre">
                  {problem.constraints}
                </code>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              {loadingSubmissions ? (
                <div className="py-12 text-center text-sm text-muted-foreground">Loading submissions…</div>
              ) : (submissionsRes?.data?.length || 0) === 0 ? (
                <div className="py-12 text-center text-sm text-muted-foreground">
                  {user?.role === 'ADMIN' ? 'No submissions have been recorded for this problem yet.' : 'You do not have submissions for this problem yet.'}
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    {(submissionsRes?.data || []).map((submission) => (
                      <button
                        key={submission.id}
                        onClick={() => handleSubmissionSelect(submission.id)}
                        className={`w-full rounded-2xl border px-3 py-3 text-left transition-all ${
                          selectedSubmissionId === submission.id
                            ? 'border-primary/25 bg-primary/10'
                            : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-sm font-semibold text-foreground">
                              {submission.user?.username || 'User'}
                            </div>
                            <div className="mt-1 text-xs text-muted-foreground">
                              {submission.language} • {new Date(submission.createdAt).toLocaleString()}
                            </div>
                          </div>
                          <StatusBadge status={submission.status} />
                        </div>
                      </button>
                    ))}
                  </div>

                  {selectedSubmissionId ? (
                    loadingSelectedSubmission ? (
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-muted-foreground">
                        Loading submission details…
                      </div>
                    ) : selectedSubmissionRes?.data ? (
                      <SubmissionDetailCard submission={selectedSubmissionRes.data} />
                    ) : null
                  ) : (
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-muted-foreground">
                      Choose a submission to inspect its details.
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Resize handle */}
      <div 
        onMouseDown={startResize}
        className="hidden md:flex w-1.5 hover:w-2 bg-border hover:bg-primary/50 transition-all cursor-col-resize self-stretch shrink-0 items-center justify-center relative group"
      >
        <div className="w-0.5 h-10 bg-muted-foreground/30 group-hover:bg-primary/70 rounded-full" />
      </div>

      {/* Right panel - Code Editor and run triggers */}
      <div className="flex h-full flex-1 flex-col overflow-hidden bg-slate-900/70">
        {/* Editor controls navbar */}
        <div className="flex shrink-0 items-center justify-between border-b border-white/10 bg-white/5 px-4 py-2.5">
          <div className="flex items-center gap-3">
            <Select 
              value={language} 
              onChange={handleLanguageChange}
              className="h-8.5 py-0 px-2.5 text-xs font-semibold w-32 border bg-card/60"
            >
              <option value="CPP">C++</option>
              <option value="JAVA">Java</option>
              <option value="PYTHON">Python</option>
            </Select>

            {/* Font size selectors */}
            <div className="flex items-center border border-border rounded-md bg-card/60 p-0.5 gap-0.5">
              <Button 
                variant="ghost" 
                size="icon" 
                className="w-7 h-7 hover:bg-muted"
                onClick={() => setFontSize(Math.max(10, fontSize - 1))}
                title="Decrease font size"
              >
                A-
              </Button>
              <span className="text-[11px] font-bold px-1.5 text-muted-foreground">{fontSize}px</span>
              <Button 
                variant="ghost" 
                size="icon" 
                className="w-7 h-7 hover:bg-muted"
                onClick={() => setFontSize(Math.min(24, fontSize + 1))}
                title="Increase font size"
              >
                A+
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-8.5 w-8.5 hover:bg-muted">
              <Settings className="h-4.5 w-4.5 text-muted-foreground" />
            </Button>
          </div>
        </div>

        {/* Monaco Editor workspace */}
        <div className="relative min-h-0 flex-1 bg-[#0f172a]">
          <MonacoEditor
            height="100%"
            language={language.toLowerCase() === 'cpp' ? 'cpp' : language.toLowerCase()}
            theme="vs-dark"
            value={code}
            onChange={handleEditorChange}
            onMount={(editorInstance, monaco: Monaco) => {
              editorInstanceRef.current = editorInstance;

              // automaticLayout polls on a fixed interval (~100ms) which is
              // too slow during an active drag and leaves a window where
              // the cursor renders at a stale position. A ResizeObserver
              // fires synchronously on every actual size change instead,
              // so the editor's hit-testing layer never falls out of sync
              // with the DOM, regardless of how fast the user drags.
              const container = editorInstance.getDomNode()?.parentElement;
              if (container) {
                const ro = new ResizeObserver(() => {
                  editorInstance.layout();
                });
                ro.observe(container);
                // Clean up when the editor unmounts
                editorInstance.onDidDispose(() => ro.disconnect());
              }
              void monaco;
            }}
            beforeMount={(monaco) => {
              monaco.editor.defineTheme('kodeeval-dark', {
                base: 'vs-dark',
                inherit: true,
                rules: [],
                colors: {
                  'editor.background': '#0f172a',
                  'editorLineNumber.foreground': '#64748b',
                  'editorLineNumber.activeForeground': '#f8fafc',
                },
              });
            }}
            options={{
              fontSize,
              minimap: { enabled: false },
              automaticLayout: false,
              scrollBeyondLastLine: false,
              cursorBlinking: 'smooth',
              cursorSmoothCaretAnimation: 'on',
              fontFamily: 'Fira Code, Consolas, monospace',
              tabSize: 4,
              padding: { top: 14, bottom: 14 },
              wordWrap: 'on',
              smoothScrolling: true,
              autoClosingBrackets: 'always',
              autoClosingQuotes: 'always',
              inlineSuggest: { enabled: true },
              cursorStyle: 'line',
              cursorWidth: 2,
              renderLineHighlight: 'all',
            }}
          />
        </div>

        {/* Console Slide-up Result Drawer Panel */}
        {showResultPanel && (
          <div className="border-t border-border bg-[#0d0e12] shrink-0 max-h-[45%] flex flex-col overflow-hidden transition-all duration-300">
            {/* Console tab toggles */}
            <div className="flex items-center justify-between bg-muted/40 px-4 py-2 border-b border-border shrink-0">
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <Terminal className="h-4 w-4 text-primary" />
                <span>Test Execution Results</span>
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-7 w-7" 
                onClick={() => setShowResultPanel(false)}
              >
                <ChevronDown className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {submissionResult ? (
                <div className="space-y-4">
                  {/* Status row details */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">Status:</span>
                      <StatusBadge status={submissionResult.status} />
                    </div>
                    {submissionResult.status !== 'PENDING' && submissionResult.status !== 'RUNNING' && (
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <Gauge className="h-3.5 w-3.5" />
                          Time: {submissionResult.executionTime !== null ? `${submissionResult.executionTime} ms` : 'N/A'}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Cpu className="h-3.5 w-3.5" />
                          Memory: {submissionResult.memoryUsed !== null ? `${submissionResult.memoryUsed} KB` : 'N/A'}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Summary outcome states */}
                  {submissionResult.status === 'ACCEPTED' ? (
                    <div className="flex items-center gap-3 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400 text-sm">
                      <CheckCircle className="h-5 w-5 shrink-0" />
                      <div>
                        <p className="font-semibold">All Test Cases Passed!</p>
                        <p className="text-xs text-emerald-400/80">Passed: {submissionResult.passedTestCases}/{submissionResult.totalTestCases || 10}</p>
                      </div>
                    </div>
                  ) : submissionResult.status === 'PENDING' || submissionResult.status === 'RUNNING' ? (
                    <div className="text-sm text-muted-foreground animate-pulse p-2">
                      Queue state: {submissionResult.status.toLowerCase()}... Please wait for execution output report.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {(() => {
                        const statusCopy: Record<string, { title: string; hint: string }> = {
                          WRONG_ANSWER: {
                            title: 'Wrong Answer',
                            hint: 'Your output did not match the expected output for a test case.',
                          },
                          TIME_LIMIT_EXCEEDED: {
                            title: 'Time Limit Exceeded',
                            hint: 'Your program took too long to finish on a test case.',
                          },
                          MEMORY_LIMIT_EXCEEDED: {
                            title: 'Memory Limit Exceeded',
                            hint: 'Your program used more memory than allowed.',
                          },
                          RUNTIME_ERROR: {
                            title: 'Runtime Error',
                            hint: 'Your program crashed while running (e.g. segfault, exception, division by zero).',
                          },
                          COMPILATION_ERROR: {
                            title: 'Compilation Error',
                            hint: 'Your code did not compile. See the compiler output below.',
                          },
                        };
                        const copy = statusCopy[submissionResult.status] ?? {
                          title: 'Submission Failed',
                          hint: 'The submission did not pass.',
                        };
                        return (
                          <div className="flex items-center gap-3 p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg text-rose-400 text-sm">
                            <AlertCircle className="h-5 w-5 shrink-0" />
                            <div>
                              <p className="font-semibold">{copy.title}</p>
                              <p className="text-xs text-rose-400/85">{copy.hint}</p>
                              {submissionResult.status !== 'COMPILATION_ERROR' && (
                                <p className="text-xs text-rose-400/85 mt-0.5">
                                  Passed cases: {submissionResult.passedTestCases ?? 0} / {submissionResult.totalTestCases || 10}
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      })()}
                      
                      {submissionResult.errorMessage && (
                        <div className="space-y-1">
                          <span className="text-xs text-muted-foreground font-semibold">
                            {submissionResult.status === 'COMPILATION_ERROR' ? 'Compiler Output:' : 'Error Message:'}
                          </span>
                          <pre className="text-xs bg-red-950/20 text-rose-300 p-3 rounded-lg border border-rose-950 overflow-x-auto font-mono max-h-32">
                            {submissionResult.errorMessage}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-sm text-muted-foreground text-center py-6">
                  No execution outcomes. Click Run or Submit to see results.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Action triggers bottom bar */}
        <div className="flex shrink-0 items-center justify-between border-t border-white/10 bg-white/5 px-6 py-3.5">
          <Button
            variant="outline"
            className="flex items-center gap-2 text-xs"
            onClick={() => setShowResultPanel(!showResultPanel)}
          >
            Console
            {showResultPanel ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </Button>

          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              className="flex items-center gap-2 font-semibold"
              onClick={handleRun}
              disabled={isSubmitting || !onRun}
            >
              <Play className="h-4 w-4 text-foreground/80 fill-foreground/80" />
              Run Code
            </Button>
            <Button
              className="flex items-center gap-2 font-semibold"
              onClick={handleSubmit}
              isLoading={isSubmitting}
            >
              <Send className="h-4 w-4" />
              Submit
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default CodeWorkspace;