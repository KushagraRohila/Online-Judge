import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { Submission } from '../../../types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/Table';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { EmptyState } from '../../../components/common/EmptyState';
import { Pagination } from '../../../components/common/Pagination';
import { Calendar, Cpu, Clock, Code } from 'lucide-react';

interface SubmissionListProps {
  submissions: Submission[];
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const SubmissionList: React.FC<SubmissionListProps> = ({
  submissions,
  currentPage,
  totalPages,
  onPageChange,
}) => {
  const navigate = useNavigate();

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleString();
    } catch {
      return dateString;
    }
  };

  const handleRowClick = (submissionId: string) => {
    navigate(`/submissions/${submissionId}`);
  };

  if (submissions.length === 0) {
    return <EmptyState title="No submissions found" message="You haven't submitted any solutions yet." />;
  }

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/70 shadow-[0_20px_80px_rgba(2,6,23,0.3)]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Problem</TableHead>
              <TableHead className="font-semibold">Status</TableHead>
              <TableHead className="font-semibold">Language</TableHead>
              <TableHead className="font-semibold">Execution Time</TableHead>
              <TableHead className="font-semibold">Memory</TableHead>
              <TableHead className="font-semibold">Submitted At</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {submissions.map((sub) => (
              <TableRow
                key={sub.id}
                onClick={() => handleRowClick(sub.id)}
                className="hover:bg-muted/30 cursor-pointer transition-colors active:bg-muted/50"
                title="Click to view submission details"
              >
                <TableCell className="font-semibold text-foreground">
                  {sub.problem?.title || 'Unknown Problem'}
                </TableCell>
                <TableCell>
                  <StatusBadge status={sub.status} />
                </TableCell>
                <TableCell className="text-muted-foreground font-medium flex items-center gap-1.5 py-4">
                  <Code className="h-4 w-4 text-primary" />
                  {sub.language}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {sub.executionTime !== null ? (
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {sub.executionTime} ms
                    </span>
                  ) : (
                    'N/A'
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {sub.memoryUsed !== null ? (
                    <span className="flex items-center gap-1">
                      <Cpu className="h-3.5 w-3.5" />
                      {sub.memoryUsed} KB
                    </span>
                  ) : (
                    'N/A'
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground text-xs">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-muted-foreground/60" />
                    {formatDate(sub.createdAt)}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {totalPages > 1 && (
          <div className="border-t border-white/10 bg-white/5 p-4">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={onPageChange}
            />
          </div>
        )}
      </div>
    </div>
  );
};
export default SubmissionList;
