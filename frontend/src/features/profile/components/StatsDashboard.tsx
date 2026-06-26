import type { UserStats, Submission } from '../../../types';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { CheckCircle2, Percent, FileCode2, History } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface StatsDashboardProps {
  stats: UserStats;
  recentSubmissions: Submission[];
}

export const StatsDashboard = ({ stats, recentSubmissions }: StatsDashboardProps) => {
  const navigate = useNavigate();

  const pieData = [
    { name: 'Accepted', value: stats.acceptedSubmissions },
    { name: 'Wrong Answer', value: stats.statusDistribution.WRONG_ANSWER },
    { name: 'Other Errors', value: stats.totalSubmissions - (stats.acceptedSubmissions + stats.statusDistribution.WRONG_ANSWER) }
  ].filter(item => item.value > 0);

  const COLORS = ['#10b981', '#f43f5e', '#f59e0b'];

  const barData = [
    { name: 'Easy', count: stats.difficultyDistribution.EASY, fill: '#10b981' },
    { name: 'Medium', count: stats.difficultyDistribution.MEDIUM, fill: '#f59e0b' },
    { name: 'Hard', count: stats.difficultyDistribution.HARD, fill: '#f43f5e' }
  ];

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return dateString;
    }
  };

  return (
    <div className="space-y-6">
      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-white/10 bg-slate-900/70 shadow-[0_10px_40px_rgba(2,6,23,0.25)]">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1.5">
              <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Solved Problems</span>
              <h2 className="text-3xl font-extrabold text-foreground">{stats.solvedCount}</h2>
            </div>
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl">
              <CheckCircle2 className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-white/10 bg-slate-900/70 shadow-[0_10px_40px_rgba(2,6,23,0.25)]">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1.5">
              <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Total Submissions</span>
              <h2 className="text-3xl font-extrabold text-foreground">{stats.totalSubmissions}</h2>
            </div>
            <div className="p-3 bg-primary/10 border border-primary/20 text-primary rounded-xl">
              <FileCode2 className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-white/10 bg-slate-900/70 shadow-[0_10px_40px_rgba(2,6,23,0.25)]">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1.5">
              <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Accepted Runs</span>
              <h2 className="text-3xl font-extrabold text-foreground">{stats.acceptedSubmissions}</h2>
            </div>
            <div className="p-3 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-xl">
              <CheckCircle2 className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-white/10 bg-slate-900/70 shadow-[0_10px_40px_rgba(2,6,23,0.25)]">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1.5">
              <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Acceptance Rate</span>
              <h2 className="text-3xl font-extrabold text-foreground">{stats.acceptanceRate}%</h2>
            </div>
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl">
              <Percent className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-white/10 bg-slate-900/70 shadow-[0_10px_40px_rgba(2,6,23,0.25)]">
          <CardHeader>
            <CardTitle className="text-base font-bold text-foreground">Difficulty Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {stats.solvedCount === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-muted-foreground font-medium">
                Solve a problem to populate graph
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="#6b7280" fontSize={11} tickLine={false} />
                  <YAxis stroke="#6b7280" fontSize={11} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a' }}
                    labelStyle={{ color: '#fff', fontSize: 12 }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {barData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="border-white/10 bg-slate-900/70 shadow-[0_10px_40px_rgba(2,6,23,0.25)]">
          <CardHeader>
            <CardTitle className="text-base font-bold text-foreground">Submission Outcomes</CardTitle>
          </CardHeader>
          <CardContent className="h-64 flex flex-col justify-center">
            {stats.totalSubmissions === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-muted-foreground font-medium">
                Submit solutions to populate graph
              </div>
            ) : (
              <div className="h-full flex items-center justify-center gap-4">
                <div className="w-1/2 h-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={75}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {pieData.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a' }}
                        itemStyle={{ fontSize: 12 }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="w-1/2 space-y-2">
                  {pieData.map((entry, index) => (
                    <div key={entry.name} className="flex items-center gap-2 text-xs">
                      <div className="w-3 h-3 rounded" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                      <span className="text-muted-foreground">{entry.name}:</span>
                      <span className="font-bold text-foreground">{entry.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Submissions */}
      <Card className="border-white/10 bg-slate-900/70 shadow-[0_10px_40px_rgba(2,6,23,0.25)]">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
            <History className="h-4 w-4 text-primary" />
            Recent Submissions
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentSubmissions.length === 0 ? (
            <div className="text-sm text-muted-foreground text-center py-6">
              No recent submissions available.
            </div>
          ) : (
            <div className="space-y-3">
              {recentSubmissions.slice(0, 5).map((sub) => (
                <div 
                  key={sub.id} 
                  onClick={() => navigate(`/submissions/${sub.id}`)}
                  className="flex items-center justify-between p-3 rounded-lg border border-border bg-card/60 hover:bg-muted/30 cursor-pointer transition-colors"
                >
                  <div className="space-y-1">
                    <span className="text-sm font-semibold text-foreground hover:text-primary">
                      {sub.problem?.title || 'Problem'}
                    </span>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{sub.language}</span>
                      <span>•</span>
                      <span>{formatDate(sub.createdAt)}</span>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                    sub.status === 'ACCEPTED' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' :
                    sub.status === 'WRONG_ANSWER' ? 'text-rose-400 bg-rose-500/10 border-rose-500/20' :
                    'text-amber-400 bg-amber-500/10 border-amber-500/20'
                  }`}>
                    {sub.status.replace(/_/g, ' ')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
export default StatsDashboard;
