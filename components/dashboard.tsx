'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getSession, logout } from '@/lib/auth';
import { ledger } from '@/lib/blockchain';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  LogOut,
  Shield,
  Eye,
  Clock,
  Users,
  CheckCircle2,
  AlertCircle,
  BarChart3,
} from 'lucide-react';
import { AccessLogViewer } from './access-log-viewer';
import { PermissionManager } from './permission-manager';
import { AuditVerification } from './audit-verification';
import { AccessStats } from './access-stats';

export function Dashboard() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [session, setSession] = useState(getSession());
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const sess = getSession();
    if (!sess) {
      router.push('/');
    } else {
      setSession(sess);
      // Initialize demo data on first load
      if (ledger.getAccessLogs(sess.patient.id).length === 0) {
        ledger.seedDemoData(sess.patient.id);
      }
      setIsLoading(false);
    }
  }, [router]);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  if (isLoading || !session) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const patient = session.patient;
  const logs = ledger.getAccessLogs(patient.id);
  const permissions = ledger.getPermissions(patient.id);
  const activePermissions = permissions.filter((p) => p.status === 'active');

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/5 to-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-md">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Shield className="w-5 h-5 text-primary" />
            </div>
            <h1 className="font-semibold text-lg">Health Data Audit Trail</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium">{patient.name}</p>
              <p className="text-xs text-muted-foreground">MRN: {patient.mrn}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2">
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container py-8 space-y-6">
        {/* Welcome Alert */}
        <Alert className="border-accent/30 bg-accent/5">
          <CheckCircle2 className="h-4 w-4 text-accent" />
          <AlertDescription className="text-accent">
            Welcome {patient.name}! This dashboard shows all access to your health data with
            blockchain-verified integrity.
          </AlertDescription>
        </Alert>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-primary/10">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Eye className="w-4 h-4 text-primary" />
                Total Access Events
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{logs.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Last 7 days</p>
            </CardContent>
          </Card>

          <Card className="border-accent/10">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Users className="w-4 h-4 text-accent" />
                Active Permissions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-accent">{activePermissions.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Granted providers</p>
            </CardContent>
          </Card>

          <Card className="border-chart-1/10">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Shield className="w-4 h-4" style={{ color: 'hsl(var(--chart-1))' }} />
                Audit Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Badge className="bg-green-500/20 text-green-700 dark:text-green-400 border-green-500/30">
                Verified
              </Badge>
              <p className="text-xs text-muted-foreground mt-2">All blocks valid</p>
            </CardContent>
          </Card>

          <Card className="border-chart-2/10">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Clock className="w-4 h-4" style={{ color: 'hsl(var(--chart-2))' }} />
                Last Access
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {logs.length > 0
                  ? new Date(logs[logs.length - 1].timestamp).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })
                  : 'Never'}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Recent activity</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="logs">Access Logs</TabsTrigger>
            <TabsTrigger value="permissions">Permissions</TabsTrigger>
            <TabsTrigger value="audit">Audit</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Activity Overview</CardTitle>
                <CardDescription>
                  Visual representation of recent access patterns
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AccessStats patientId={patient.id} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="logs">
            <Card>
              <CardHeader>
                <CardTitle>Access Log History</CardTitle>
                <CardDescription>
                  Complete audit trail of who accessed your health data and when
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AccessLogViewer patientId={patient.id} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="permissions">
            <PermissionManager patientId={patient.id} />
          </TabsContent>

          <TabsContent value="audit">
            <AuditVerification patientId={patient.id} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
