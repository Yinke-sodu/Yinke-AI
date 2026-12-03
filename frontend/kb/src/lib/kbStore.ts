export interface KbFile {
  name: string;
  size: number;
  date: string;
  text?: string;
  /** 图片文件的 dataURL，用于预览 */
  preview?: string;
  /** 文件夹节点：存在 children 即为文件夹 */
  children?: KbFile[];
}

export interface KnowledgeBase {
  id: string;
  name: string;
  /** 知识库描述 */
  description?: string;
  size: number;
  date: string;
  status: "parsing" | "ready" | "error";
  text: string;
  files: KbFile[];
}

const DB_NAME = "ai-kb";
const STORE = "knowledge";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) {
        req.result.createObjectStore(STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadKbs(): Promise<KnowledgeBase[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE, "readonly").objectStore(STORE).getAll();
    req.onsuccess = () => resolve((req.result as KnowledgeBase[]) ?? []);
    req.onerror = () => reject(req.error);
  });
}

export async function saveKbs(list: KnowledgeBase[]): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    store.clear();
    list.forEach((kb) => store.put(kb, kb.id));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}.${m}.${d}`;
}
