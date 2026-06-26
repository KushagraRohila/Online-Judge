import React from 'react';
import MonacoEditor from '@monaco-editor/react';
import type { Submission } from '../../../types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/Card';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { Clock, Cpu, Calendar, Code2, AlertTriangle, FileCode } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { useNavigate } from 'react-router-dom';

interface SubmissionDetailCardProps {
  submission: Submission;
}

export const SubmissionDetailCard: React.FC<SubmissionDetailCardProps> = ({ submission }) => {
  const navigate = useNavigate();

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleString();
    } catch {
      return dateString;
    }
  };

  return (
    <div className="space-y-6">
      {/* Return button and Title details */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <FileCode className="h-6 w-6 text-primary" />
            Submission Details
          </h2>
          <CardDescription>
            ID: <span className="font-mono text-xs">{submission.id}</span>
          </CardDescription>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => navigate(`/problems/${submission.problemId}`)}
          className="cursor-pointer font-semibold"
        >
          View Problem Workspace
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Side: Summary Metadata Info */}
        <Card className="bg-card/50 border-border md:col-span-1 h-fit">
          <CardHeader>
            <CardTitle className="text-lg">Execution Report</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Status */}
            <div className="flex justify-between items-center pb-3 border-b border-border">
              <span className="text-sm text-muted-foreground font-medium">Status</span>
              <StatusBadge status={submission.status} />
            </div>

            {/* Language */}
            <div className="flex justify-between items-center pb-3 border-b border-border">
              <span className="text-sm text-muted-foreground font-medium">Language</span>
              <span className="text-sm font-semibold flex items-center gap-1.5 text-foreground">
                <Code2 className="h-4 w-4 text-primary" />
                {submission.language}
              </span>
            </div>

            {/* Runtime speed */}
            <div className="flex justify-between items-center pb-3 border-b border-border">
              <span className="text-sm text-muted-foreground font-medium">Runtime</span>
              <span className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-muted-foreground" />
                {submission.executionTime !== null ? `${submission.executionTime} ms` : 'N/A'}
              </span>
            </div>

            {/* Memory footprint */}
            <div className="flex justify-between items-center pb-3 border-b border-border">
              <span className="text-sm text-muted-foreground font-medium">Memory Used</span>
              <span className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                <Cpu className="h-4 w-4 text-muted-foreground" />
                {submission.memoryUsed !== null ? `${submission.memoryUsed} KB` : 'N/A'}
              </span>
            </div>

            {/* Test cases passed */}
            <div className="flex justify-between items-center pb-3 border-b border-border">
              <span className="text-sm text-muted-foreground font-medium">Passed Cases</span>
              <span className="text-sm font-semibold text-emerald-400">
                {submission.passedTestCases} cases
              </span>
            </div>

            {/* Created timestamp */}
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground font-medium">Timestamp</span>
              <span className="text-xs text-muted-foreground font-medium flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                {formatDate(submission.createdAt)}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Right Side: Stacktrace Errors or Source Code */}
        <div className="md:col-span-2 space-y-6">
          {/* Error Message Box if failure */}
          {submission.errorMessage && (
            <Card className="border-rose-950 bg-rose-950/10 text-rose-300">
              <CardHeader className="flex flex-row items-center gap-2 pb-2">
                <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0" />
                <CardTitle className="text-base text-rose-400 font-semibold">Compiler/Runtime Output log</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-xs font-mono bg-red-950/20 border border-rose-950 p-4 rounded-lg overflow-x-auto whitespace-pre-wrap max-h-48 leading-relaxed">
                  {submission.errorMessage}
                </pre>
              </CardContent>
            </Card>
          )}

          {/* Solution Editor */}
          <Card className="bg-card/40 border-border overflow-hidden">
            <CardHeader className="py-3 px-6 bg-muted/20 border-b border-border">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Code2 className="h-4.5 w-4.5 text-primary" />
                Submitted Solution Code
              </CardTitle>
            </CardHeader>
            <div className="h-[400px] border-b border-border bg-[#1e1e1e]">
              <MonacoEditor
                height="100%"
                language={submission.language.toLowerCase() === 'cpp' ? 'cpp' : submission.language.toLowerCase()}
                theme="vs-dark"
                value={submission.code}
                options={{
                  readOnly: true,
                  fontSize: 13,
                  minimap: { enabled: false },
                  automaticLayout: true,
                  scrollBeyondLastLine: false,
                  fontFamily: 'Fira Code, Consolas, monospace',
                  domReadOnly: true,
                }}
              />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
export default SubmissionDetailCard;
