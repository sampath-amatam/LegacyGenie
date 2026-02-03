import http from 'http';
import { URL } from 'url';
import { Session, SessConstants, type ISession } from '@zowe/imperative';
import type { ServerConfig } from '../config/index.js';
import { logger } from '../utils/index.js';
import * as datasetOps from '../zowe/datasets/index.js';
import * as jobOps from '../zowe/jobs/index.js';

/**
 * Create a Zowe session from credentials
 */
function createSession(credentials: {
  host: string;
  port: number;
  tokenValue?: string;
  tokenType?: string;
  user?: string;
  password?: string;
  rejectUnauthorized?: boolean;
}): Session {
  const sessionConfig: ISession = {
    hostname: credentials.host,
    port: credentials.port,
    rejectUnauthorized: credentials.rejectUnauthorized ?? false,
    protocol: 'https',
    type: SessConstants.AUTH_TYPE_BASIC,
  };

  if (credentials.tokenType && credentials.tokenValue) {
    sessionConfig.tokenType = credentials.tokenType;
    sessionConfig.tokenValue = credentials.tokenValue;
    sessionConfig.type = SessConstants.AUTH_TYPE_TOKEN;
  } else if (credentials.user && credentials.password) {
    sessionConfig.user = credentials.user;
    sessionConfig.password = credentials.password;
    sessionConfig.type = SessConstants.AUTH_TYPE_BASIC;
  }

  return new Session(sessionConfig);
}

/**
 * Execute a tool by name
 */
async function executeTool(
  toolName: string,
  args: Record<string, unknown>,
  session: Session
): Promise<unknown> {
  switch (toolName) {
    // Dataset operations
    case 'dataset_list':
      return datasetOps.listDatasets(session, {
        pattern: args.pattern as string,
        attributes: args.attributes as boolean | undefined,
      });

    case 'dataset_read':
      return datasetOps.readDataset(session, {
        datasetName: args.datasetName as string,
        binary: args.binary as boolean | undefined,
      });

    case 'dataset_write':
      return datasetOps.writeDataset(session, {
        datasetName: args.datasetName as string,
        content: args.content as string,
        binary: args.binary as boolean | undefined,
      });

    case 'dataset_create':
      return datasetOps.createDataset(session, {
        datasetName: args.datasetName as string,
        datasetType: args.datasetType as 'SEQUENTIAL' | 'PARTITIONED' | 'PARTITIONED_EXTENDED',
        allocationUnit: args.allocationUnit as 'TRK' | 'CYL' | 'BLK' | undefined,
        primary: args.primary as number | undefined,
        secondary: args.secondary as number | undefined,
        recordFormat: args.recordFormat as 'FB' | 'VB' | 'U' | 'F' | 'V' | undefined,
        recordLength: args.recordLength as number | undefined,
        blockSize: args.blockSize as number | undefined,
        directoryBlocks: args.directoryBlocks as number | undefined,
      });

    case 'dataset_delete':
      return datasetOps.deleteDataset(session, {
        datasetName: args.datasetName as string,
        memberName: args.memberName as string | undefined,
      });

    case 'dataset_members_list':
      return datasetOps.listMembers(session, {
        datasetName: args.datasetName as string,
        pattern: args.pattern as string | undefined,
      });

    // Job operations
    case 'job_submit':
      // Handle both formats: args.source (old) or args.datasetName/args.jcl (new simplified)
      if (args.datasetName) {
        return jobOps.submitJob(session, {
          source: { datasetName: args.datasetName as string },
        });
      } else if (args.jcl) {
        return jobOps.submitJob(session, {
          source: { jcl: args.jcl as string },
        });
      } else if (args.source) {
        return jobOps.submitJob(session, {
          source: args.source as jobOps.JobSource,
        });
      } else {
        throw new Error('job_submit requires either datasetName or jcl parameter');
      }

    case 'job_status':
      return jobOps.getJobStatus(session, {
        jobId: args.jobId as string,
        jobName: args.jobName as string,
      });

    case 'job_list':
      return jobOps.listJobs(session, {
        owner: args.owner as string | undefined,
        prefix: args.prefix as string | undefined,
        status: args.status as 'ACTIVE' | 'OUTPUT' | 'INPUT' | '*' | undefined,
        maxJobs: args.maxJobs as number | undefined,
      });

    case 'job_output':
      return jobOps.getJobOutput(session, {
        jobId: args.jobId as string,
        jobName: args.jobName as string,
        spoolFileIds: args.spoolFileIds as number[] | undefined,
      });

    case 'job_cancel':
      return jobOps.cancelJob(session, {
        jobId: args.jobId as string,
        jobName: args.jobName as string,
        purge: args.purge as boolean | undefined,
      });

    default:
      throw new Error(`Unknown tool: ${toolName}`);
  }
}

/**
 * Parse request body as JSON
 */
function parseBody(req: http.IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

/**
 * Send JSON response
 */
function sendJson(res: http.ServerResponse, status: number, data: unknown): void {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

/**
 * Start HTTP server for tool execution
 */
export async function startHttpServer(config: ServerConfig): Promise<http.Server> {
  const server = http.createServer(async (req, res) => {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
      res.writeHead(200);
      res.end();
      return;
    }

    const url = new URL(req.url || '/', `http://${req.headers.host}`);

    try {
      // Health check
      if (url.pathname === '/health' && req.method === 'GET') {
        sendJson(res, 200, {
          status: 'UP',
          service: 'LegacyGenie MCP Server',
          version: config.server.version,
        });
        return;
      }

      // List available tools
      if (url.pathname === '/tools/list' && req.method === 'GET') {
        sendJson(res, 200, {
          tools: [
            'dataset_list',
            'dataset_read',
            'dataset_write',
            'dataset_create',
            'dataset_delete',
            'dataset_members_list',
            'job_submit',
            'job_status',
            'job_list',
            'job_output',
            'job_cancel',
          ],
        });
        return;
      }

      // Execute tool
      if (url.pathname === '/tools/execute' && req.method === 'POST') {
        const body = await parseBody(req);

        const toolName = body.tool as string;
        const args = (body.arguments || {}) as Record<string, unknown>;
        const credentials = body.credentials as {
          host: string;
          port: number;
          tokenValue?: string;
          tokenType?: string;
          user?: string;
          password?: string;
          rejectUnauthorized?: boolean;
        };

        if (!toolName) {
          sendJson(res, 400, { error: 'Missing tool name' });
          return;
        }

        if (!credentials || !credentials.host) {
          sendJson(res, 400, { error: 'Missing credentials' });
          return;
        }

        logger.info('Executing tool', { tool: toolName });

        const session = createSession(credentials);
        const result = await executeTool(toolName, args, session);

        sendJson(res, 200, result);
        return;
      }

      // Not found
      sendJson(res, 404, { error: 'Not found' });
    } catch (error) {
      logger.error('Request error', {
        error: error instanceof Error ? error.message : String(error),
      });
      sendJson(res, 500, {
        error: error instanceof Error ? error.message : 'Internal server error',
      });
    }
  });

  return new Promise((resolve) => {
    server.listen(config.transport.httpPort, config.transport.httpHost, () => {
      logger.info(`MCP HTTP Server listening on http://${config.transport.httpHost}:${config.transport.httpPort}`);
      resolve(server);
    });
  });
}
