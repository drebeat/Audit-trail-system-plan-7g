'use client';

import { ledger } from '@/lib/blockchain';
import { Card } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface AccessStatsProps {
  patientId: string;
}

export function AccessStats({ patientId }: AccessStatsProps) {
  const logs = ledger.getAccessLogs(patientId);

  // Prepare data for action distribution
  const actionCounts = logs.reduce(
    (acc, log) => {
      const existing = acc.find((item) => item.name === log.action);
      if (existing) {
        existing.value += 1;
      } else {
        acc.push({ name: log.action, value: 1 });
      }
      return acc;
    },
    [] as Array<{ name: string; value: number }>
  );

  // Prepare data for role distribution
  const roleCounts = logs.reduce(
    (acc, log) => {
      const existing = acc.find((item) => item.name === log.accessedByRole);
      if (existing) {
        existing.value += 1;
      } else {
        acc.push({ name: log.accessedByRole, value: 1 });
      }
      return acc;
    },
    [] as Array<{ name: string; value: number }>
  );

  // Prepare data for daily access (last 7 days)
  const today = new Date();
  const dailyAccess = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(today);
    date.setDate(date.getDate() - (6 - i));
    const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    const count = logs.filter((log) => {
      const logDate = new Date(log.timestamp);
      return logDate.toDateString() === date.toDateString();
    }).length;

    return { date: dateStr, accesses: count };
  });

  // Data type distribution
  const dataTypeCounts = logs.reduce(
    (acc, log) => {
      const existing = acc.find((item) => item.name === log.dataType);
      if (existing) {
        existing.value += 1;
      } else {
        acc.push({ name: log.dataType, value: 1 });
      }
      return acc;
    },
    [] as Array<{ name: string; value: number }>
  );

  const COLORS = {
    action: {
      READ: 'hsl(var(--chart-1))',
      WRITE: 'hsl(var(--chart-2))',
      MODIFY: 'hsl(var(--chart-3))',
      DELETE: 'hsl(var(--chart-4))',
    },
    role: {
      provider: 'hsl(var(--chart-1))',
      specialist: 'hsl(var(--chart-2))',
      staff: 'hsl(var(--chart-3))',
    },
  };

  const roleLabels: Record<string, string> = {
    provider: 'Provider',
    specialist: 'Specialist',
    staff: 'Staff',
  };

  if (logs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="text-muted-foreground">
          <p className="font-semibold mb-2">No activity to display</p>
          <p className="text-sm">
            Access logs will appear here as healthcare providers access your data
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Daily Access Chart */}
      <div className="space-y-2">
        <h3 className="font-semibold text-sm">Daily Access (Last 7 Days)</h3>
        <Card className="p-4">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={dailyAccess}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" style={{ fontSize: '12px' }} />
              <YAxis stroke="hsl(var(--muted-foreground))" style={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                }}
                labelStyle={{ color: 'hsl(var(--foreground))' }}
              />
              <Bar dataKey="accesses" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Two-column layout for smaller charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Access Type Distribution */}
        <div className="space-y-2">
          <h3 className="font-semibold text-sm">Access Type Distribution</h3>
          <Card className="p-4">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={actionCounts}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => entry.name}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {actionCounts.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS.action[entry.name as keyof typeof COLORS.action]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Provider Role Distribution */}
        <div className="space-y-2">
          <h3 className="font-semibold text-sm">Access by Provider Role</h3>
          <Card className="p-4">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={roleCounts}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => roleLabels[entry.name] || entry.name}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {roleCounts.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS.role[entry.name as keyof typeof COLORS.role]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </div>
      </div>

      {/* Data Type Summary */}
      <div className="space-y-2">
        <h3 className="font-semibold text-sm">Data Type Access Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {dataTypeCounts.map((item) => (
            <Card key={item.name} className="p-3 text-center">
              <p className="text-2xl font-bold text-primary">{item.value}</p>
              <p className="text-xs text-muted-foreground">{item.name}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
