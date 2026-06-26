import React, { useState } from 'react';
import type { Problem } from '../../../types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/Table';
import { DifficultyBadge } from '../../../components/common/DifficultyBadge';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Pagination } from '../../../components/common/Pagination';
import { EmptyState } from '../../../components/common/EmptyState';
import { Link } from 'react-router-dom';
import { CheckCircle2, CircleAlert, Circle, Search, ArrowUpDown } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

interface ProblemTableProps {
  problems: Problem[];
  solvedIds?: string[];
  attemptedIds?: string[];
  acceptanceRates?: Record<string, number>;
}

export const ProblemTable: React.FC<ProblemTableProps> = ({
  problems,
  solvedIds = [],
  attemptedIds = [],
  acceptanceRates = {},
}) => {
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState<string>('ALL');
  const [status, setStatus] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState<'title' | 'difficulty'>('title');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  
  const itemsPerPage = 10;

  // Helper to check status
  const getProblemStatus = (problemId: string): 'Solved' | 'Attempted' | 'Not Attempted' => {
    if (solvedIds.includes(problemId)) return 'Solved';
    if (attemptedIds.includes(problemId)) return 'Attempted';
    return 'Not Attempted';
  };

  const getStatusIcon = (probStatus: 'Solved' | 'Attempted' | 'Not Attempted') => {
    switch (probStatus) {
      case 'Solved':
        return <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500 fill-emerald-500/10" />;
      case 'Attempted':
        return <CircleAlert className="h-4.5 w-4.5 text-amber-500 fill-amber-500/10" />;
      default:
        return <Circle className="h-4.5 w-4.5 text-muted-foreground/30" />;
    }
  };

  // Filter problems
  const filteredProblems = problems.filter((problem) => {
    const matchesSearch = problem.title.toLowerCase().includes(search.toLowerCase()) ||
      problem.statement.toLowerCase().includes(search.toLowerCase());
    const matchesDifficulty = difficulty === 'ALL' || problem.difficulty === difficulty;
    
    const probStatus = getProblemStatus(problem.id);
    const matchesStatus = status === 'ALL' || probStatus === status;

    return matchesSearch && matchesDifficulty && matchesStatus;
  });

  // Sort problems
  const sortedProblems = [...filteredProblems].sort((a, b) => {
    let fieldA = sortField === 'title' ? a.title.toLowerCase() : a.difficulty;
    let fieldB = sortField === 'title' ? b.title.toLowerCase() : b.difficulty;
    
    if (fieldA < fieldB) return sortOrder === 'asc' ? -1 : 1;
    if (fieldA > fieldB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  // Paginate
  const totalPages = Math.ceil(sortedProblems.length / itemsPerPage);
  const paginatedProblems = sortedProblems.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const toggleSort = (field: 'title' | 'difficulty') => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search problems..."
            className="pl-9 bg-card/40 border-border"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        {/* Difficulty Selector */}
        <Select
          value={difficulty}
          onChange={(e) => {
            setDifficulty(e.target.value);
            setCurrentPage(1);
          }}
          className="bg-card/40 border-border"
        >
          <option value="ALL">All Difficulties</option>
          <option value="EASY">Easy</option>
          <option value="MEDIUM">Medium</option>
          <option value="HARD">Hard</option>
        </Select>

        {/* Status Selector */}
        <Select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setCurrentPage(1);
          }}
          className="bg-card/40 border-border"
        >
          <option value="ALL">All Statuses</option>
          <option value="Solved">Solved</option>
          <option value="Attempted">Attempted</option>
          <option value="Not Attempted">Not Attempted</option>
        </Select>
      </div>

      {/* Problems Table */}
      {paginatedProblems.length === 0 ? (
        <EmptyState
          title="No problems found"
          message="Adjust your filters or try search keywords."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/70 shadow-[0_20px_80px_rgba(2,6,23,0.3)]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12 text-center">Status</TableHead>
                <TableHead className="min-w-[200px]">
                  <Button
                    variant="ghost"
                    onClick={() => toggleSort('title')}
                    className="flex items-center gap-1 p-0 hover:bg-transparent text-muted-foreground hover:text-foreground font-semibold cursor-pointer"
                  >
                    Title
                    <ArrowUpDown className="h-3 w-3" />
                  </Button>
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    onClick={() => toggleSort('difficulty')}
                    className="flex items-center gap-1 p-0 hover:bg-transparent text-muted-foreground hover:text-foreground font-semibold cursor-pointer"
                  >
                    Difficulty
                    <ArrowUpDown className="h-3 w-3" />
                  </Button>
                </TableHead>
                <TableHead className="text-right">Acceptance Rate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedProblems.map((problem) => {
                const probStatus = getProblemStatus(problem.id);
                const acceptRate = acceptanceRates[problem.id] ?? problem.acceptanceRate ?? 0;

                return (
                  <TableRow key={problem.id} className="hover:bg-muted/30">
                    <TableCell className="text-center justify-center flex py-4">
                      {getStatusIcon(probStatus)}
                    </TableCell>
                    <TableCell className="font-semibold text-foreground">
                      <Link
                        to={`/problems/${problem.id}`}
                        className="hover:text-primary transition-colors block py-0.5"
                      >
                        {problem.title}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <DifficultyBadge difficulty={problem.difficulty} />
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground font-medium">
                      {acceptRate}%
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          {/* Pagination */}
          <div className="border-t border-white/10 bg-white/5 p-4">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </div>
        </div>
      )}
    </div>
  );
};
export default ProblemTable;
