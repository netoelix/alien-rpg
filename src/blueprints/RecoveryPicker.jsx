import { useEffect, useRef, useState } from 'react';
import { parseProject } from './model.js';
import {
  newRecoveryKey,
  isRecoveryKey,
  legacyKey,
  listRecoveries,
  loadRecovery,
  saveRecovery,
} from './recovery.js';

export function useRecovery(project, setMessage) {
  const [enabled, setEnabled] = useState(false);
  const [copies, setCopies] = useState([]);
  const [selected, select] = useState('');
  const [key, setKey] = useState(newRecoveryKey);
  const pending = useRef(null);
  const current = copies.find((c) => c.key === selected);

  useEffect(() => {
    function refresh(event) {
      if (event?.key && !isRecoveryKey(event.key)) return;
      try {
        const entries = listRecoveries(localStorage);
        setCopies(entries);
        setSelectedIfAvailable(entries);
      } catch {
        setMessage('Armazenamento local indisponível. Use Salvar projeto.');
      }
    }
    function setSelectedIfAvailable(entries) {
      select((old) => (entries.some((c) => c.key === old) ? old : entries[0]?.key || ''));
    }
    function flush() {
      pending.current?.();
    }
    refresh();
    window.addEventListener('storage', refresh);
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [setMessage]);

  useEffect(() => {
    if (!enabled) return;
    function save() {
      clearTimeout(timer);
      pending.current = null;
      try {
        const copy = saveRecovery(localStorage, key, project);
        setCopies((old) => [copy, ...old.filter((c) => c.key !== key)]);
        select((old) => old || key);
      } catch {
        setMessage('Falha na recuperação local. Baixe o projeto para preservar seu trabalho.');
        setEnabled(false);
      }
    }
    const timer = setTimeout(save, 500);
    pending.current = save;
    return () => {
      clearTimeout(timer);
      pending.current = null;
    };
  }, [project, enabled, key, setMessage]);

  function beginDocument() {
    pending.current?.();
    const next = newRecoveryKey();
    setKey(next);
    if (enabled) select(next);
  }
  function remove() {
    if (!current || !window.confirm('Apagar apenas a cópia local de “' + current.name + '”?'))
      return;
    try {
      localStorage.removeItem(selected);
      if (selected === key) {
        setEnabled(false);
        pending.current = null;
      }
      const remaining = copies.filter((c) => c.key !== selected);
      setCopies(remaining);
      select(remaining[0]?.key || '');
    } catch {
      setMessage('Não foi possível apagar a cópia local.');
    }
  }
  return {
    enabled,
    setEnabled,
    copies,
    current,
    select,
    remove,
    beginDocument,
    load: () => loadRecovery(localStorage, selected, parseProject),
  };
}

export function RecoveryPicker({ recovery, onRestore }) {
  const { enabled, setEnabled, copies, current, select, remove } = recovery;
  return (
    <>
      <label>
        <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
        Guardar automaticamente neste navegador
      </label>
      <p>Uma cópia por sessão de edição. Para guardar em outro dispositivo, baixe o projeto.</p>
      {copies.length > 0 && (
        <label>
          Cópias locais
          <select value={current?.key || ''} onChange={(e) => select(e.target.value)}>
            {!current && <option value="">Selecione uma cópia</option>}
            {copies.map((c) => (
              <option key={c.key} value={c.key}>
                {c.name} ·{' '}
                {c.key === legacyKey
                  ? 'versão anterior'
                  : new Date(c.savedAt).toLocaleString('pt-BR') + ' · ' + c.key.slice(-5)}
              </option>
            ))}
          </select>
        </label>
      )}
      <button disabled={!current} onClick={onRestore}>
        RECUPERAR CÓPIA LOCAL
      </button>
      <button disabled={!current} onClick={remove}>
        APAGAR CÓPIA LOCAL
      </button>
    </>
  );
}
