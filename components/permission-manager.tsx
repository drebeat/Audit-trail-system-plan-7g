'use client';

import { useState } from 'react';
import { ledger } from '@/lib/blockchain';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Plus, Check, X, Clock, Shield, AlertCircle } from 'lucide-react';

interface PermissionManagerProps {
  patientId: string;
}

export function PermissionManager({ patientId }: PermissionManagerProps) {
  const [permissions, setPermissions] = useState(() => ledger.getPermissions(patientId));
  const [isOpen, setIsOpen] = useState(false);
  const [newProvider, setNewProvider] = useState('');
  const [newRole, setNewRole] = useState<'provider' | 'specialist' | 'staff'>('provider');
  const [newDuration, setNewDuration] = useState('30');
  const [selectedDataTypes, setSelectedDataTypes] = useState<string[]>(['MEDICAL_RECORDS']);

  const dataTypes = ['MEDICAL_RECORDS', 'LAB_RESULTS', 'IMAGING', 'PRESCRIPTIONS', 'ALLERGY_INFO'];

  const handleGrantPermission = () => {
    if (!newProvider.trim()) return;

    const permission = ledger.grantPermission(
      patientId,
      newProvider,
      newRole,
      selectedDataTypes,
      parseInt(newDuration) || undefined
    );

    setPermissions([permission, ...permissions]);
    setNewProvider('');
    setNewRole('provider');
    setNewDuration('30');
    setSelectedDataTypes(['MEDICAL_RECORDS']);
    setIsOpen(false);
  };

  const handleRevokePermission = (permissionId: string) => {
    ledger.revokePermission(patientId, permissionId);
    setPermissions(ledger.getPermissions(patientId));
  };

  const toggleDataType = (dataType: string) => {
    setSelectedDataTypes((prev) =>
      prev.includes(dataType) ? prev.filter((d) => d !== dataType) : [...prev, dataType]
    );
  };

  const isExpired = (expiresAt: number | null) => {
    return expiresAt !== null && expiresAt < Date.now();
  };

  const daysUntilExpiry = (expiresAt: number | null) => {
    if (!expiresAt) return null;
    const days = Math.ceil((expiresAt - Date.now()) / (24 * 60 * 60 * 1000));
    return days > 0 ? days : null;
  };

  const active = permissions.filter((p) => p.status === 'active');
  const revoked = permissions.filter((p) => p.status === 'revoked');

  return (
    <div className="space-y-4">
      {/* Grant New Permission */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button className="gap-2 bg-primary hover:bg-primary/90">
            <Plus className="w-4 h-4" />
            Grant New Permission
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Grant Data Access Permission</DialogTitle>
            <DialogDescription>
              Allow a healthcare provider to access your medical records
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Provider Name</label>
              <Input
                placeholder="e.g., Dr. Davis"
                value={newProvider}
                onChange={(e) => setNewProvider(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Provider Role</label>
              <Select value={newRole} onValueChange={(v) => setNewRole(v as typeof newRole)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="provider">Primary Care Provider</SelectItem>
                  <SelectItem value="specialist">Specialist</SelectItem>
                  <SelectItem value="staff">Administrative Staff</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Access Duration (Days)</label>
              <Input
                type="number"
                placeholder="30"
                value={newDuration}
                onChange={(e) => setNewDuration(e.target.value)}
                min="1"
                max="365"
              />
              <p className="text-xs text-muted-foreground">
                Leave empty for permanent access
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Data Types</label>
              <div className="grid grid-cols-2 gap-2">
                {dataTypes.map((type) => (
                  <button
                    key={type}
                    onClick={() => toggleDataType(type)}
                    className={`p-2 rounded text-xs font-medium transition-colors ${
                      selectedDataTypes.includes(type)
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                    }`}
                  >
                    {type.replace(/_/g, ' ')}
                  </button>
                ))}
              </div>
            </div>

            <Button
              onClick={handleGrantPermission}
              className="w-full bg-primary hover:bg-primary/90"
              disabled={!newProvider.trim() || selectedDataTypes.length === 0}
            >
              Grant Permission
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Active Permissions */}
      {active.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold text-sm">Active Permissions ({active.length})</h3>
          {active.map((perm) => {
            const expiresIn = daysUntilExpiry(perm.expiresAt);
            const isExpiringSoon = expiresIn !== null && expiresIn <= 7;

            return (
              <Card key={perm.id} className="border-green-200 dark:border-green-900">
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <p className="font-semibold">{perm.grantedTo}</p>
                        <div className="flex gap-2 flex-wrap">
                          <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200 text-xs">
                            {perm.role.replace(/_/g, ' ')}
                          </Badge>
                          {isExpiringSoon && (
                            <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 text-xs gap-1">
                              <Clock className="w-3 h-3" />
                              Expiring Soon
                            </Badge>
                          )}
                          {!perm.expiresAt && (
                            <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 text-xs">
                              Permanent
                            </Badge>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRevokePermission(perm.id)}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>

                    <div className="text-sm text-muted-foreground space-y-1">
                      <p>
                        <span className="font-medium text-foreground">Data Access: </span>
                        {perm.dataTypes.join(', ')}
                      </p>
                      <p>
                        <span className="font-medium text-foreground">Granted: </span>
                        {new Date(perm.grantedAt).toLocaleDateString()}
                      </p>
                      {perm.expiresAt && (
                        <p>
                          <span className="font-medium text-foreground">Expires: </span>
                          {new Date(perm.expiresAt).toLocaleDateString()} ({expiresIn} days)
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Revoked Permissions */}
      {revoked.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold text-sm text-muted-foreground">Revoked Permissions ({revoked.length})</h3>
          {revoked.map((perm) => (
            <Card key={perm.id} className="opacity-60 border-muted">
              <CardContent className="pt-6">
                <div className="space-y-2">
                  <p className="font-semibold line-through">{perm.grantedTo}</p>
                  <div className="flex gap-2">
                    <Badge variant="outline" className="text-xs">
                      {perm.role}
                    </Badge>
                    <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 text-xs gap-1">
                      <X className="w-3 h-3" />
                      Revoked
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Revoked on {new Date(perm.revokedAt!).toLocaleDateString()}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {active.length === 0 && revoked.length === 0 && (
        <Alert className="border-muted">
          <Shield className="h-4 w-4" />
          <AlertDescription>
            No permissions granted yet. Click "Grant New Permission" to authorize access to your health data.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
