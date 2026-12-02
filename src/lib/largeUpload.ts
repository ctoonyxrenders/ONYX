// Resumable large-file upload (SKP, RVT, DWG, ZIP up to 1 GB), shared by the Admin and Client
// dashboards. The file goes straight to private storage in parts through short-lived links from
// our server; the server checks every part before accepting the upload.
//
// - Parts are sent a few at a time, with progress counted per byte.
// - A failed part is retried with growing pauses; an expired link is simply re-requested.
// - After a dropped connection (or a page reload, once the same file is chosen again) the upload
//   continues from the parts already stored.
// - Cancel stops all transfers and tells the server to discard the upload.
// No React here, so the logic is testable offline with fake transports.

export type UploadPhase = "starting" | "uploading" | "completing" | "done" | "failed" | "cancelled";

export interface UploadState {
  phase: UploadPhase;
  loaded: number;
  total: number;
  fileId?: string;
  error?: string;
}

export interface StartedUpload {
  id: string;
  partSize: number;
  partCount: number;
}

export interface UploadApi {
  start(projectId: string, fileName: string, size: number): Promise<StartedUpload>;
  partLinks(fileId: string, partNumbers: number[]): Promise<{ partNumber: number; url: string }[]>;
  status(fileId: string): Promise<{ status: string; partSize: number; partCount: number; size: number; uploadedParts?: { partNumber: number; size: number }[] }>;
  complete(fileId: string): Promise<{ status: string }>;
  cancel(fileId: string): Promise<unknown>;
}

// Sends one part; must reject with an UploadHttpError carrying the HTTP status (0 = network).
export type PutPart = (url: string, body: Blob, onProgress: (loaded: number) => void, signal: AbortSignal) => Promise<void>;

export class UploadHttpError extends Error {
  status: number;
  code?: string;
  extra?: { missing?: number[]; bad?: number[] };
  constructor(status: number, message: string, code?: string, extra?: { missing?: number[]; bad?: number[] }) {
    super(message);
    this.name = "UploadHttpError";
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}

export interface UploadOptions {
  concurrency?: number;
  maxRetries?: number; // per part, for network/server errors
  linkBatch?: number; // links requested at a time (server allows up to 20)
  sleep?: (ms: number) => Promise<void>;
  backoffMs?: (attempt: number) => number;
  resumeStore?: ResumeStore | null;
}

export interface UploadFile {
  name: string;
  size: number;
  lastModified?: number;
  slice(start: number, end: number): Blob;
}

/* ---------- remembering uploads across reloads (per browser, best effort) ---------- */

export interface ResumeRecord {
  fileId: string;
  name: string;
  size: number;
  lastModified?: number;
}
export interface ResumeStore {
  list(projectId: string): ResumeRecord[];
  save(projectId: string, rec: ResumeRecord): void;
  remove(projectId: string, fileId: string): void;
}
export function localResumeStore(storage: Storage | null = typeof window !== "undefined" ? window.localStorage : null): ResumeStore {
  const key = (projectId: string) => `onyx-large-upload:${projectId}`;
  const read = (projectId: string): ResumeRecord[] => {
    try {
      const v = storage ? JSON.parse(storage.getItem(key(projectId)) || "[]") : [];
      return Array.isArray(v) ? v.filter((r) => r && typeof r.fileId === "string") : [];
    } catch {
      return [];
    }
  };
  const write = (projectId: string, list: ResumeRecord[]) => {
    try {
      if (!storage) return;
      if (list.length) storage.setItem(key(projectId), JSON.stringify(list.slice(-10)));
      else storage.removeItem(key(projectId));
    } catch {
      // storage unavailable (private mode, quota): resuming after reload just won't be offered
    }
  };
  return {
    list: read,
    save: (projectId, rec) => write(projectId, [...read(projectId).filter((r) => r.fileId !== rec.fileId), rec]),
    remove: (projectId, fileId) => write(projectId, read(projectId).filter((r) => r.fileId !== fileId)),
  };
}
export const sameFile = (rec: ResumeRecord, file: UploadFile) => rec.name === file.name && rec.size === file.size && (rec.lastModified === undefined || rec.lastModified === file.lastModified);

/* ---------- the upload ---------- */

const RETRYABLE = (status: number) => status === 0 || status === 408 || status === 429 || status >= 500;

export class LargeUpload {
  state: UploadState;
  private api: UploadApi;
  private putPart: PutPart;
  private projectId: string;
  private file: UploadFile;
  private opts: Required<Omit<UploadOptions, "resumeStore">> & { resumeStore: ResumeStore | null };
  private listeners: ((s: UploadState) => void)[] = [];
  private controllers = new Set<AbortController>();
  private cancelled = false;
  private resumeId?: string;

  constructor(api: UploadApi, putPart: PutPart, projectId: string, file: UploadFile, options: UploadOptions = {}, resumeId?: string) {
    this.api = api;
    this.putPart = putPart;
    this.projectId = projectId;
    this.file = file;
    this.resumeId = resumeId;
    this.opts = {
      concurrency: options.concurrency ?? 3,
      maxRetries: options.maxRetries ?? 5,
      linkBatch: Math.min(20, options.linkBatch ?? 10),
      sleep: options.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms))),
      backoffMs: options.backoffMs ?? ((a) => Math.min(30000, 1000 * 2 ** (a - 1))),
      resumeStore: options.resumeStore === undefined ? null : options.resumeStore,
    };
    this.state = { phase: "starting", loaded: 0, total: file.size };
  }

  onChange(fn: (s: UploadState) => void) {
    this.listeners.push(fn);
    return () => (this.listeners = this.listeners.filter((l) => l !== fn));
  }
  private set(patch: Partial<UploadState>) {
    this.state = { ...this.state, ...patch };
    for (const l of this.listeners) l(this.state);
  }

  async cancel() {
    if (this.cancelled || this.state.phase === "done") return;
    this.cancelled = true;
    for (const c of this.controllers) c.abort();
    if (this.state.fileId) {
      try {
        await this.api.cancel(this.state.fileId);
      } catch {
        // the server expires abandoned uploads anyway
      }
      this.opts.resumeStore?.remove(this.projectId, this.state.fileId);
    }
    this.set({ phase: "cancelled" });
  }

  async run(): Promise<UploadState> {
    try {
      const { fileId, partSize, partCount, stored } = await this.begin();
      this.set({ fileId, phase: "uploading" });
      let todo = Array.from({ length: partCount }, (_, i) => i + 1).filter((n) => !stored.has(n));
      const done = new Map<number, number>();
      for (const [n, size] of stored) done.set(n, size);
      for (let round = 0; ; round++) {
        await this.sendParts(fileId, todo, partSize, done);
        if (this.cancelled) return this.state;
        this.set({ phase: "completing" });
        try {
          await this.withRetries(() => this.api.complete(fileId));
          break;
        } catch (err) {
          // The server lists parts it is missing or that arrived the wrong size: send those again.
          if (err instanceof UploadHttpError && err.code === "incomplete" && round < 3) {
            todo = [...(err.extra?.missing || []), ...(err.extra?.bad || [])];
            for (const n of todo) done.delete(n);
            this.set({ phase: "uploading", loaded: this.sum(done) });
            continue;
          }
          throw err;
        }
      }
      this.opts.resumeStore?.remove(this.projectId, fileId);
      this.set({ phase: "done", loaded: this.file.size });
    } catch (err) {
      if (this.cancelled) return this.state;
      this.set({ phase: "failed", error: err instanceof Error ? err.message : "The upload failed." });
    }
    return this.state;
  }

  private sum(done: Map<number, number>) {
    let n = 0;
    for (const v of done.values()) n += v;
    return n;
  }

  private async begin() {
    if (this.resumeId) {
      const s = await this.withRetries(() => this.api.status(this.resumeId as string));
      if (s.status === "pending" && s.size === this.file.size) {
        const stored = new Map<number, number>();
        for (const p of s.uploadedParts || []) {
          const expected = p.partNumber < s.partCount ? s.partSize : this.file.size - (s.partCount - 1) * s.partSize;
          if (p.size === expected) stored.set(p.partNumber, p.size);
        }
        this.set({ loaded: [...stored.values()].reduce((a, b) => a + b, 0) });
        return { fileId: this.resumeId, partSize: s.partSize, partCount: s.partCount, stored };
      }
      this.opts.resumeStore?.remove(this.projectId, this.resumeId);
    }
    const started = await this.api.start(this.projectId, this.file.name, this.file.size);
    this.opts.resumeStore?.save(this.projectId, { fileId: started.id, name: this.file.name, size: this.file.size, lastModified: this.file.lastModified });
    return { fileId: started.id, partSize: started.partSize, partCount: started.partCount, stored: new Map<number, number>() };
  }

  private async withRetries<T>(fn: () => Promise<T>): Promise<T> {
    for (let attempt = 1; ; attempt++) {
      try {
        return await fn();
      } catch (err) {
        const status = err instanceof UploadHttpError ? err.status : 0;
        if (this.cancelled || !RETRYABLE(status) || attempt > this.opts.maxRetries) throw err;
        await this.opts.sleep(this.opts.backoffMs(attempt));
      }
    }
  }

  private async sendParts(fileId: string, parts: number[], partSize: number, done: Map<number, number>) {
    const queue = [...parts];
    const links = new Map<number, string>();
    const inFlight = new Map<number, number>();
    const report = () => {
      let n = this.sum(done);
      for (const v of inFlight.values()) n += v;
      this.set({ loaded: Math.min(n, this.file.size) });
    };
    const linkFor = async (n: number) => {
      if (!links.has(n)) {
        const want = [n, ...queue.filter((q) => !links.has(q))].slice(0, this.opts.linkBatch);
        for (const l of await this.withRetries(() => this.api.partLinks(fileId, want))) links.set(l.partNumber, l.url);
      }
      return links.get(n) as string;
    };
    let failure: unknown = null;
    const worker = async () => {
      while (queue.length && !this.cancelled && !failure) {
        const n = queue.shift() as number;
        const start = (n - 1) * partSize;
        const body = this.file.slice(start, Math.min(this.file.size, start + partSize));
        let attempts = 0;
        let linkRefreshes = 0;
        for (;;) {
          const ctl = new AbortController();
          this.controllers.add(ctl);
          try {
            const url = await linkFor(n);
            inFlight.set(n, 0);
            await this.putPart(url, body, (loaded) => {
              inFlight.set(n, loaded);
              report();
            }, ctl.signal);
            inFlight.delete(n);
            done.set(n, body.size);
            report();
            break;
          } catch (err) {
            inFlight.delete(n);
            report();
            if (this.cancelled) return;
            const status = err instanceof UploadHttpError ? err.status : 0;
            if (status === 403 && linkRefreshes < 3) {
              // Link expired (e.g. after a long pause): get a fresh one.
              links.delete(n);
              linkRefreshes++;
              continue;
            }
            if (RETRYABLE(status) && ++attempts <= this.opts.maxRetries) {
              await this.opts.sleep(this.opts.backoffMs(attempts));
              continue;
            }
            failure = err;
            return;
          } finally {
            this.controllers.delete(ctl);
          }
        }
      }
    };
    await Promise.all(Array.from({ length: Math.min(this.opts.concurrency, Math.max(1, queue.length)) }, worker));
    if (failure && !this.cancelled) throw failure instanceof Error ? failure : new Error("The upload failed.");
  }
}

// Browser transport: XMLHttpRequest, because fetch can't report upload progress.
export const xhrPutPart: PutPart = (url, body, onProgress, signal) =>
  new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.upload.onprogress = (e) => onProgress(e.loaded);
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new UploadHttpError(xhr.status, "Part upload failed")));
    xhr.onerror = () => reject(new UploadHttpError(0, "Network error"));
    xhr.ontimeout = () => reject(new UploadHttpError(0, "Timed out"));
    signal.addEventListener("abort", () => xhr.abort());
    xhr.onabort = () => reject(new UploadHttpError(0, "Cancelled"));
    xhr.send(body);
  });
