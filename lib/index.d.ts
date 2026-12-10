export declare const BASE_URL: string;
export declare const VERSION: string;
export interface ClientOptions { baseUrl?: string; fetch?: typeof fetch; }
export interface McpOptions extends ClientOptions { server?: 'facts' | 'docs'; sessionId?: string; protocolVersion?: string; }
export declare class StationeryTimesError extends Error { status?: number; code?: string | number; data?: unknown; }
export interface AskResult { '@type': string; url: string; name: string; description: string; articleSection?: string; dateModified?: string; about?: unknown[]; grounding?: unknown; [k: string]: unknown; }
export declare function ask(query: string, opts?: ClientOptions & { maxResults?: number }): Promise<AskResult[]>;
export declare function readPage(pathOrUrl: string, opts?: ClientOptions): Promise<string>;
export declare function postRpc(message: object, opts?: McpOptions): Promise<{ messages: any[]; sessionId: string | null }>;
export declare function listTools(opts?: McpOptions): Promise<Array<{ name: string; title?: string; description?: string; inputSchema: object }>>;
export declare function callTool(name: string, args?: Record<string, unknown>, opts?: McpOptions): Promise<{ content: any[]; structuredContent?: any; isError?: boolean }>;
export declare function toolData(result: unknown): any;
type ToolFn = (args?: Record<string, unknown>, opts?: McpOptions) => Promise<any>;
export declare const searchProducts: ToolFn;
export declare const refillLookup: ToolFn;
export declare const releaseCalendar: ToolFn;
export declare const penShows: ToolFn;
export declare const storesByCity: ToolFn;
export declare const priceIndex: ToolFn;
export declare function createClient(opts?: ClientOptions): {
  ask: typeof ask; readPage: typeof readPage; listTools: typeof listTools; callTool: typeof callTool;
  searchProducts: ToolFn; refillLookup: ToolFn; releaseCalendar: ToolFn; penShows: ToolFn; storesByCity: ToolFn; priceIndex: ToolFn;
};
