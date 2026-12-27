import { uid } from './ids.js';

export const legacyKey = 'alien-blueprint-recovery-v1';
const prefix = 'alien-blueprint-recovery-v2:';

// Each editing session owns its own copy, even when two tabs open the same file.
export const newRecoveryKey = () => prefix + uid();
export const isRecoveryKey = (key) => key === legacyKey || !!key?.startsWith(prefix);

export function saveRecovery(storage, key, project) {
  if (!key.startsWith(prefix)) throw new Error('Destino de recuperação inválido.');
  const savedAt = Date.now();
  storage.setItem(key, JSON.stringify({ savedAt, project }));
  return { key, savedAt, name: project.name };
}

function read(storage, key) {
  if (!isRecoveryKey(key)) throw new Error('Cópia inválida.');
  const raw = storage.getItem(key);
  if (!raw) throw new Error('Esta cópia não está mais disponível.');
  const value = JSON.parse(raw);
  return key === legacyKey ? { project: value, savedAt: 0 } : value;
}

export function loadRecovery(storage, key, parseProject) {
  const { project } = read(storage, key);
  return parseProject(JSON.stringify(project));
}

export function listRecoveries(storage) {
  const copies = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!isRecoveryKey(key)) continue;
    try {
      const { project, savedAt } = read(storage, key);
      if (typeof project?.name !== 'string' || !Number.isFinite(savedAt)) throw new Error();
      copies.push({ key, name: project.name, savedAt });
    } catch {
      copies.push({ key, name: 'Cópia ilegível', savedAt: 0 });
    }
  }
  return copies.sort((a, b) => b.savedAt - a.savedAt);
}
