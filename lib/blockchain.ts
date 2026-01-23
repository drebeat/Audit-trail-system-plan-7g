// Simulated blockchain for immutable audit trail
// This mimics blockchain behavior with hash chains and cryptographic proofs

import crypto from 'crypto';

export interface AccessLog {
  id: string;
  patientId: string;
  accessedBy: string;
  accessedByRole: 'provider' | 'specialist' | 'staff';
  dataType: string;
  action: 'READ' | 'WRITE' | 'MODIFY' | 'DELETE';
  reason: string;
  timestamp: number;
  ipAddress: string;
  duration: number; // in seconds
}

export interface BlockchainBlock {
  index: number;
  timestamp: number;
  previousHash: string;
  transactionHash: string;
  hash: string;
  nonce: number;
  accessLogs: AccessLog[];
}

export interface AccessPermission {
  id: string;
  patientId: string;
  grantedTo: string;
  role: 'provider' | 'specialist' | 'staff';
  dataTypes: string[];
  grantedAt: number;
  expiresAt: number | null;
  status: 'active' | 'revoked';
  revokedAt?: number;
}

// Simulated blockchain ledger (in-memory storage)
export class BlockchainLedger {
  private blocks: BlockchainBlock[] = [];
  private accessLogs: Map<string, AccessLog[]> = new Map();
  private permissions: Map<string, AccessPermission[]> = new Map();
  private blockIndex: number = 0;

  constructor() {
    // Initialize with genesis block
    this.createGenesisBlock();
  }

  private createGenesisBlock(): void {
    const genesisBlock: BlockchainBlock = {
      index: 0,
      timestamp: Date.now(),
      previousHash: '0',
      transactionHash: this.generateHash('GENESIS'),
      hash: this.generateHash('GENESIS_BLOCK'),
      nonce: 0,
      accessLogs: [],
    };
    this.blocks.push(genesisBlock);
    this.blockIndex = 1;
  }

  private generateHash(data: string): string {
    // Simulate SHA-256 hash
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(16).padStart(64, '0');
  }

  private calculateBlockHash(block: Omit<BlockchainBlock, 'hash'>): string {
    const data = JSON.stringify({
      index: block.index,
      timestamp: block.timestamp,
      previousHash: block.previousHash,
      transactionHash: block.transactionHash,
      nonce: block.nonce,
      logsHash: this.generateHash(JSON.stringify(block.accessLogs)),
    });
    return this.generateHash(data);
  }

  recordAccess(log: Omit<AccessLog, 'id'>): AccessLog {
    const id = `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const accessLog: AccessLog = { ...log, id };

    // Store in memory
    const patientLogs = this.accessLogs.get(log.patientId) || [];
    patientLogs.push(accessLog);
    this.accessLogs.set(log.patientId, patientLogs);

    // Create new block every 5 logs
    if (patientLogs.length % 5 === 0) {
      this.createNewBlock(patientLogs);
    }

    return accessLog;
  }

  private createNewBlock(logs: AccessLog[]): void {
    const previousBlock = this.blocks[this.blocks.length - 1];
    const newBlock: BlockchainBlock = {
      index: this.blockIndex++,
      timestamp: Date.now(),
      previousHash: previousBlock.hash,
      transactionHash: this.generateHash(JSON.stringify(logs)),
      hash: '', // Will be calculated
      nonce: 0,
      accessLogs: [...logs],
    };

    newBlock.hash = this.calculateBlockHash(newBlock);
    this.blocks.push(newBlock);
  }

  grantPermission(
    patientId: string,
    grantedTo: string,
    role: 'provider' | 'specialist' | 'staff',
    dataTypes: string[],
    durationDays?: number
  ): AccessPermission {
    const id = `perm_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const now = Date.now();

    const permission: AccessPermission = {
      id,
      patientId,
      grantedTo,
      role,
      dataTypes,
      grantedAt: now,
      expiresAt: durationDays ? now + durationDays * 24 * 60 * 60 * 1000 : null,
      status: 'active',
    };

    const permissions = this.permissions.get(patientId) || [];
    permissions.push(permission);
    this.permissions.set(patientId, permissions);

    // Record the permission grant as an access log
    this.recordAccess({
      patientId,
      accessedBy: grantedTo,
      accessedByRole: role,
      dataType: 'PERMISSION_GRANT',
      action: 'WRITE',
      reason: `Permission granted for ${dataTypes.join(', ')}`,
      timestamp: now,
      ipAddress: '192.168.1.1', // Simulated
      duration: 0,
    });

    return permission;
  }

  revokePermission(patientId: string, permissionId: string): boolean {
    const permissions = this.permissions.get(patientId);
    if (!permissions) return false;

    const permission = permissions.find((p) => p.id === permissionId);
    if (!permission) return false;

    permission.status = 'revoked';
    permission.revokedAt = Date.now();

    // Record the revocation
    this.recordAccess({
      patientId,
      accessedBy: 'system',
      accessedByRole: 'staff',
      dataType: 'PERMISSION_REVOKE',
      action: 'MODIFY',
      reason: `Permission revoked: ${permissionId}`,
      timestamp: Date.now(),
      ipAddress: '192.168.1.1',
      duration: 0,
    });

    return true;
  }

  getAccessLogs(patientId: string): AccessLog[] {
    return this.accessLogs.get(patientId) || [];
  }

  getPermissions(patientId: string): AccessPermission[] {
    const permissions = this.permissions.get(patientId) || [];
    return permissions.sort((a, b) => b.grantedAt - a.grantedAt);
  }

  verifyIntegrity(patientId: string): {
    isValid: boolean;
    issues: string[];
  } {
    const issues: string[] = [];

    // Verify block chain integrity
    for (let i = 1; i < this.blocks.length; i++) {
      const currentBlock = this.blocks[i];
      const previousBlock = this.blocks[i - 1];

      if (currentBlock.previousHash !== previousBlock.hash) {
        issues.push(`Block ${i}: Previous hash mismatch`);
      }

      const recalculatedHash = this.calculateBlockHash({
        index: currentBlock.index,
        timestamp: currentBlock.timestamp,
        previousHash: currentBlock.previousHash,
        transactionHash: currentBlock.transactionHash,
        nonce: currentBlock.nonce,
        accessLogs: currentBlock.accessLogs,
      });

      if (currentBlock.hash !== recalculatedHash) {
        issues.push(`Block ${i}: Hash verification failed`);
      }
    }

    return {
      isValid: issues.length === 0,
      issues,
    };
  }

  getBlockchain(): BlockchainBlock[] {
    return this.blocks;
  }

  // Mock data generation for demo
  seedDemoData(patientId: string): void {
    const now = Date.now();
    const providers = [
      { name: 'Dr. Smith', role: 'provider' as const },
      { name: 'Dr. Johnson', role: 'specialist' as const },
      { name: 'Nurse Williams', role: 'staff' as const },
    ];

    const dataTypes = ['MEDICAL_RECORDS', 'LAB_RESULTS', 'IMAGING', 'PRESCRIPTIONS'];
    const reasons = [
      'Routine checkup',
      'Treatment review',
      'Lab analysis',
      'Prescription refill',
      'Post-operative care',
    ];

    // Create demo access logs
    for (let i = 0; i < 8; i++) {
      const provider = providers[i % providers.length];
      this.recordAccess({
        patientId,
        accessedBy: provider.name,
        accessedByRole: provider.role,
        dataType: dataTypes[i % dataTypes.length],
        action: ['READ', 'WRITE', 'MODIFY'][i % 3] as 'READ' | 'WRITE' | 'MODIFY',
        reason: reasons[i % reasons.length],
        timestamp: now - (7 - i) * 24 * 60 * 60 * 1000,
        ipAddress: `192.168.1.${100 + i}`,
        duration: Math.floor(Math.random() * 3600) + 300,
      });
    }

    // Create demo permissions
    this.grantPermission(
      patientId,
      'Dr. Smith',
      'provider',
      ['MEDICAL_RECORDS', 'LAB_RESULTS'],
      30
    );
    this.grantPermission(
      patientId,
      'Specialist Team',
      'specialist',
      ['IMAGING', 'MEDICAL_RECORDS'],
      7
    );
  }
}

// Export singleton instance
export const ledger = new BlockchainLedger();
