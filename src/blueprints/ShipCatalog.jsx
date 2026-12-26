import { useState } from 'react';
import { moduleFolders } from './ship-catalog.js';
import { ModuleThumbnail } from './ModulePreview.jsx';

export function ShipCatalog({ disabled, onPlace }) {
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState([]);
  const folders = moduleFolders(search);
  return (
    <>
      <input
        type="search"
        aria-label="Buscar módulos"
        placeholder="Buscar módulos ou categorias"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {!folders.length && <p role="status">Nenhum módulo encontrado.</p>}
      {folders.map(({ name, items }) => {
        const open = !!search.trim() || expanded.includes(name);
        return (
          <details
            key={name}
            className="blueprint-asset-category"
            open={open}
            onToggle={(event) => {
              if (search.trim() || event.target !== event.currentTarget) return;
              const show = event.currentTarget.open;
              setExpanded((old) =>
                show ? [...new Set([...old, name])] : old.filter((k) => k !== name),
              );
            }}
          >
            <summary>
              {name} <span className="muted">({items.length})</span>
            </summary>
            {open && (
              <div className="blueprint-ship-cards">
                {items.map((module) => (
                  <button
                    key={module.selectedId}
                    disabled={disabled}
                    onClick={() => onPlace(module)}
                  >
                    <ModuleThumbnail module={module} />
                    <span>{module.name}</span>
                  </button>
                ))}
              </div>
            )}
          </details>
        );
      })}
    </>
  );
}
