'use client';

import { useState } from 'react';
import { ledger } from '@/lib/blockchain';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Eye, Lock, Edit, Trash2, Search } from 'lucide-react';

interface AccessLogViewerProps {
  patientId: string;
}

export function AccessLogViewer({ patientId }: AccessLogViewerProps) {
  const logs = ledger.getAccessLogs(patientId);
  const [filterRole, setFilterRole] = useState('all');
  const [filterAction, setFilterAction] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredLogs = logs.filter((log) => {
    const matchesRole = filterRole === 'all' || log.accessedByRole === filterRole;
    const matchesAction = filterAction === 'all' || log.action === filterAction;
    const matchesSearch =
      log.accessedBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.dataType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.reason.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesRole && matchesAction && matchesSearch;
  });

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'READ':
        return <Eye className="w-4 h-4" />;
      case 'WRITE':
        return <Lock className="w-4 h-4" />;
      case 'MODIFY':
        return <Edit className="w-4 h-4" />;
      case 'DELETE':
        return <Trash2 className="w-4 h-4" />;
      default:
        return null;
    }
  };

  const getActionBadgeColor = (action: string) => {
    switch (action) {
      case 'READ':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 border-blue-300';
      case 'WRITE':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 border-green-300';
      case 'MODIFY':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 border-yellow-300';
      case 'DELETE':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 border-red-300';
      default:
        return '';
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'provider':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      case 'specialist':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case 'staff':
        return 'bg-slate-100 text-slate-800 dark:bg-slate-900 dark:text-slate-200';
      default:
        return '';
    }
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, data type, or reason..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <Select value={filterRole} onValueChange={setFilterRole}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            <SelectItem value="provider">Provider</SelectItem>
            <SelectItem value="specialist">Specialist</SelectItem>
            <SelectItem value="staff">Staff</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filterAction} onValueChange={setFilterAction}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by action" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Actions</SelectItem>
            <SelectItem value="READ">Read</SelectItem>
            <SelectItem value="WRITE">Write</SelectItem>
            <SelectItem value="MODIFY">Modify</SelectItem>
            <SelectItem value="DELETE">Delete</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Logs List */}
      <div className="space-y-2 max-h-[600px] overflow-y-auto">
        {filteredLogs.length === 0 ? (
          <Card className="p-8 text-center text-muted-foreground">
            <Eye className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No access logs match your filters</p>
          </Card>
        ) : (
          filteredLogs.map((log) => (
            <Card
              key={log.id}
              className="p-4 hover:bg-secondary/30 transition-colors border-l-4 border-l-primary"
            >
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm">{log.accessedBy}</span>
                    <Badge className={`text-xs ${getRoleColor(log.accessedByRole)}`}>
                      {log.accessedByRole}
                    </Badge>
                    <Badge className={`text-xs gap-1 ${getActionBadgeColor(log.action)}`}>
                      {getActionIcon(log.action)}
                      {log.action}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">{log.dataType}</span> • {log.reason}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span>
                      {new Date(log.timestamp).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <span>Duration: {(log.duration / 60).toFixed(1)} min</span>
                    <span>IP: {log.ipAddress}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    {log.id.substring(0, 8)}...
                  </Badge>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      <div className="text-xs text-muted-foreground pt-4 border-t">
        Showing {filteredLogs.length} of {logs.length} access events • All records are immutably
        stored on the audit trail blockchain
      </div>
    </div>
  );
}
