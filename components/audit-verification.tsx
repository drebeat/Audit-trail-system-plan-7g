'use client';

import { useState, useEffect } from 'react';
import { ledger } from '@/lib/blockchain';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CheckCircle2, AlertTriangle, Shield, Copy, CheckIcon } from 'lucide-react';

interface AuditVerificationProps {
  patientId: string;
}

export function AuditVerification({ patientId }: AuditVerificationProps) {
  const [verificationResult, setVerificationResult] = useState(
    ledger.verifyIntegrity(patientId)
  );
  const [blockchain, setBlockchain] = useState(ledger.getBlockchain());
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  const handleVerify = () => {
    const result = ledger.verifyIntegrity(patientId);
    setVerificationResult(result);
    setBlockchain(ledger.getBlockchain());
  };

  const copyToClipboard = (text: string, hash: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  return (
    <div className="space-y-4">
      <Tabs defaultValue="verification" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="verification">Verification</TabsTrigger>
          <TabsTrigger value="blockchain">Blockchain</TabsTrigger>
        </TabsList>

        <TabsContent value="verification" className="space-y-4">
          {/* Verification Status */}
          <Card className={verificationResult.isValid ? 'border-green-200' : 'border-red-200'}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {verificationResult.isValid ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                    Audit Trail Verified
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                    Verification Issues Detected
                  </>
                )}
              </CardTitle>
              <CardDescription>
                {verificationResult.isValid
                  ? 'All blockchain records are valid and tamper-proof'
                  : 'Some issues were found during verification'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert
                className={
                  verificationResult.isValid
                    ? 'border-green-200 bg-green-50 text-green-900'
                    : 'border-red-200 bg-red-50 text-red-900'
                }
              >
                <Shield className="h-4 w-4" />
                <AlertDescription>
                  {verificationResult.isValid
                    ? 'Your health data access audit trail is secure and immutable. No tampering detected.'
                    : 'The audit trail has been compromised. Contact support immediately.'}
                </AlertDescription>
              </Alert>

              {verificationResult.issues.length > 0 && (
                <div className="space-y-2">
                  <p className="font-semibold text-sm">Issues Found:</p>
                  <ul className="space-y-1">
                    {verificationResult.issues.map((issue, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        <span>{issue}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <Button
                onClick={handleVerify}
                variant="outline"
                className="w-full gap-2 bg-transparent"
              >
                <CheckCircle2 className="w-4 h-4" />
                Run Verification
              </Button>
            </CardContent>
          </Card>

          {/* Security Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">How Verification Works</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="space-y-2">
                <p className="font-semibold flex items-center gap-2">
                  <Shield className="w-4 h-4 text-primary" />
                  Cryptographic Hashing
                </p>
                <p className="text-muted-foreground">
                  Each access log is hashed using SHA-256. Any modification to a log would change its hash, making tampering immediately visible.
                </p>
              </div>

              <div className="space-y-2">
                <p className="font-semibold flex items-center gap-2">
                  <Shield className="w-4 h-4 text-primary" />
                  Block Chain
                </p>
                <p className="text-muted-foreground">
                  Each block contains a reference to the previous block's hash. If any past block is modified, all subsequent blocks become invalid.
                </p>
              </div>

              <div className="space-y-2">
                <p className="font-semibold flex items-center gap-2">
                  <Shield className="w-4 h-4 text-primary" />
                  Immutable Record
                </p>
                <p className="text-muted-foreground">
                  Once recorded, audit logs cannot be deleted or modified. All access events are permanently preserved.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="blockchain" className="space-y-4">
          {/* Blockchain Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Blockchain Ledger</CardTitle>
              <CardDescription>
                Complete chain of blocks containing your audit trail ({blockchain.length} blocks)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 max-h-[700px] overflow-y-auto">
              {blockchain.map((block, idx) => (
                <div
                  key={block.index}
                  className="border border-border rounded-lg p-4 space-y-2 hover:bg-secondary/30 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">Block #{block.index}</p>
                    <Badge variant="outline" className="text-xs">
                      {block.accessLogs.length} logs
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                    <div className="bg-muted/50 p-2 rounded font-mono space-y-1">
                      <p className="text-muted-foreground">Block Hash:</p>
                      <div className="flex items-center justify-between gap-2">
                        <code className="text-foreground break-all">
                          {block.hash.substring(0, 20)}...
                        </code>
                        <button
                          onClick={() => copyToClipboard(block.hash, block.hash)}
                          className="hover:bg-muted p-1 rounded"
                        >
                          {copiedHash === block.hash ? (
                            <CheckIcon className="w-3 h-3 text-green-600" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="bg-muted/50 p-2 rounded font-mono space-y-1">
                      <p className="text-muted-foreground">Previous Hash:</p>
                      <code className="text-foreground text-xs break-all">
                        {block.previousHash.substring(0, 20)}...
                      </code>
                    </div>
                  </div>

                  <div className="text-xs text-muted-foreground space-y-1">
                    <p>
                      Timestamp: {new Date(block.timestamp).toLocaleString()}
                    </p>
                    <p>
                      Nonce: {block.nonce}
                    </p>
                  </div>

                  {block.accessLogs.length > 0 && (
                    <div className="border-t pt-2 mt-2 space-y-1">
                      <p className="text-xs font-medium text-muted-foreground">Access Events:</p>
                      <ul className="text-xs space-y-1">
                        {block.accessLogs.slice(0, 3).map((log) => (
                          <li key={log.id} className="text-muted-foreground">
                            • {log.accessedBy} - {log.dataType} ({log.action})
                          </li>
                        ))}
                        {block.accessLogs.length > 3 && (
                          <li className="text-muted-foreground">
                            • ... and {block.accessLogs.length - 3} more
                          </li>
                        )}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription className="text-xs">
              This blockchain is simulated for demonstration. In production, this would use a real blockchain network with distributed consensus and cryptographic proofs.
            </AlertDescription>
          </Alert>
        </TabsContent>
      </Tabs>
    </div>
  );
}
