import { groupVariants, sizeLabel } from './asset-variants.js';
import { furniture } from './furniture.js';
import { Furniture } from './Furniture.jsx';
import { memo, useState } from 'react';
import { assetCategories } from './asset-categories.js';
import { catalogGroups } from './catalog-groups.js';
import { legacyAssets } from './legacy-assets.js';
import { AssetSymbol } from './Assets.jsx';
export const AssetCatalog = memo(function AssetCatalog({ items, search, selected, onSelect }) {
  const [expanded, setExpanded] = useState([]),
    matches = new Map(items.filter(([id]) => !Object.hasOwn(legacyAssets, id)));
  const other = {
    id: 'other',
    name: 'Outros',
    items: [...matches.keys()].filter((id) => !assetCategories.some((c) => c.items.includes(id))),
  };
  const categories = [...assetCategories, other];
  const toggle = (id) => (event) => {
    if (search.trim() || event.target !== event.currentTarget) return;
    const open = event.currentTarget.open;
    setExpanded((old) => (open ? [...new Set([...old, id])] : old.filter((k) => k !== id)));
  };
  const itemButton = (id, compact = false) => (
    <button
      key={id}
      type="button"
      aria-pressed={selected === id}
      aria-label={compact ? matches.get(id) + ' · ' + sizeLabel(id) : matches.get(id)}
      title={matches.get(id)}
      onClick={() => onSelect(id)}
    >
      <svg
        viewBox={compact ? `0 0 ${furniture[id].w} ${furniture[id].h}` : '0 0 100 100'}
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      >
        {compact ? <Furniture type={id} /> : <AssetSymbol type={id} />}
      </svg>
      {compact ? sizeLabel(id) : matches.get(id)}
    </button>
  );
  const category = (c) => {
    const visible = c.items.filter((id) => matches.has(id));
    if (!visible.length) return null;
    const open = !!search.trim() || expanded.includes(c.id);
    return (
      <details className="blueprint-asset-category" key={c.id} open={open} onToggle={toggle(c.id)}>
        <summary>
          {c.name} <span className="muted">({visible.length})</span>
        </summary>
        {open && (
          <div className="blueprint-assets">
            {groupVariants(visible).map(({ name, ids }) =>
              name ? (
                <div key={name} className="blueprint-size-family" role="group" aria-label={name}>
                  <strong>{name}</strong>
                  <div>{ids.map((id) => itemButton(id, true))}</div>
                </div>
              ) : (
                itemButton(ids[0])
              ),
            )}
          </div>
        )}
      </details>
    );
  };
  const groups = [
    ...catalogGroups,
    {
      id: 'other-group',
      name: 'Outros',
      categories: categories
        .filter((c) => !catalogGroups.some((g) => g.categories.includes(c.id)))
        .map((c) => c.id),
    },
  ];
  return (
    <div className="blueprint-asset-categories">
      {groups.map((g) => {
        const children = categories.filter(
          (c) => g.categories.includes(c.id) && c.items.some((id) => matches.has(id)),
        );
        if (!children.length) return null;
        const open = !!search.trim() || expanded.includes('group-' + g.id);
        return (
          <details
            className="blueprint-asset-family"
            key={g.id}
            open={open}
            onToggle={toggle('group-' + g.id)}
          >
            <summary>{g.name}</summary>
            {open && <div className="blueprint-asset-children">{children.map(category)}</div>}
          </details>
        );
      })}
    </div>
  );
});
