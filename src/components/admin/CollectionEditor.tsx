'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, isVideoUrl } from './api';
import { Field, fromFormValues, toFormValues, type FieldDef, type FormValues } from './fields';

type Item = Record<string, unknown> & { id: string };

export type CollectionConfig = {
  resource: 'projects' | 'certificates' | 'gallery';
  singular: string;
  fields: FieldDef[];
  defaults: Record<string, unknown>;
  titleField: string;
  subtitle: (item: Item) => string;
  thumbField: string;
};

export function CollectionEditor({ config, notify }: { config: CollectionConfig; notify: (msg: string, error?: boolean) => void }) {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<{ id: string | null; values: FormValues } | null>(null);
  const [saving, setSaving] = useState(false);
  const base = `/api/admin/${config.resource}`;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await api<Item[]>(base));
    } catch (e) {
      notify((e as Error).message, true);
    } finally {
      setLoading(false);
    }
  }, [base, notify]);

  useEffect(() => {
    load();
  }, [load]);

  const startNew = () => setEditing({ id: null, values: toFormValues(config.fields, config.defaults) });
  const startEdit = (item: Item) => setEditing({ id: item.id, values: toFormValues(config.fields, item) });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const payload = fromFormValues(config.fields, editing.values);
      if (editing.id) {
        const updated = await api<Item>(`${base}/${editing.id}`, { method: 'PUT', json: payload });
        setItems((list) => list.map((i) => (i.id === updated.id ? updated : i)));
      } else {
        const created = await api<Item>(base, { method: 'POST', json: payload });
        setItems((list) => [...list, created]);
      }
      setEditing(null);
      notify(`${config.singular} saved`);
    } catch (err) {
      notify((err as Error).message, true);
    } finally {
      setSaving(false);
    }
  }

  async function remove(item: Item) {
    if (!window.confirm(`Delete “${String(item[config.titleField])}”? This cannot be undone.`)) return;
    try {
      await api(`${base}/${item.id}`, { method: 'DELETE' });
      setItems((list) => list.filter((i) => i.id !== item.id));
      notify(`${config.singular} deleted`);
    } catch (err) {
      notify((err as Error).message, true);
    }
  }

  async function move(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const prev = items;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
    try {
      await api(`${base}/reorder`, { method: 'POST', json: { ids: next.map((i) => i.id) } });
    } catch (err) {
      setItems(prev);
      notify((err as Error).message, true);
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-zinc-400">{loading ? 'Loading…' : `${items.length} item${items.length === 1 ? '' : 's'} • order here = order on the site`}</p>
        <button onClick={startNew} className="btn-neon px-5 py-2.5 text-xs">
          + Add {config.singular.toLowerCase()}
        </button>
      </div>

      <ul className="space-y-2">
        {items.map((item, i) => {
          const thumb = String(item[config.thumbField] ?? '');
          return (
            <li key={item.id} className="glass flex items-center gap-4 rounded-2xl p-3">
              <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-black">
                {thumb &&
                  (isVideoUrl(thumb) ? (
                    <video src={thumb} muted className="h-full w-full object-cover" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={thumb} alt="" className="h-full w-full object-cover" />
                  ))}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-white">{String(item[config.titleField])}</p>
                <p className="truncate text-xs text-zinc-500">{config.subtitle(item)}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" className="rounded-lg px-2 py-1.5 text-zinc-400 hover:bg-white/5 hover:text-white disabled:opacity-25">
                  ↑
                </button>
                <button onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move down" className="rounded-lg px-2 py-1.5 text-zinc-400 hover:bg-white/5 hover:text-white disabled:opacity-25">
                  ↓
                </button>
                <button onClick={() => startEdit(item)} className="rounded-lg px-3 py-1.5 text-xs text-neon-cyan hover:bg-neon-cyan/10">
                  Edit
                </button>
                <button onClick={() => remove(item)} className="rounded-lg px-3 py-1.5 text-xs text-pink-300 hover:bg-pink-400/10">
                  Delete
                </button>
              </div>
            </li>
          );
        })}
        {!loading && items.length === 0 && <li className="rounded-2xl border border-dashed border-white/10 p-10 text-center text-sm text-zinc-500">Nothing here yet.</li>}
      </ul>

      {editing && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm" onClick={() => !saving && setEditing(null)}>
          <form onSubmit={save} onClick={(e) => e.stopPropagation()} className="glass-strong h-full w-full max-w-2xl overflow-y-auto p-6 md:p-8">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold text-white">
                {editing.id ? 'Edit' : 'New'} {config.singular.toLowerCase()}
              </h3>
              <button type="button" onClick={() => setEditing(null)} className="text-sm text-zinc-400 hover:text-white">
                Cancel
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {config.fields.map((f) => (
                <Field key={f.name} field={f} value={editing.values[f.name] ?? ''} onChange={(v) => setEditing((s) => (s ? { ...s, values: { ...s.values, [f.name]: v } } : s))} />
              ))}
            </div>
            <div className="mt-8 flex gap-3">
              <button type="submit" disabled={saving} className="btn-neon disabled:opacity-60">
                {saving ? 'Saving…' : 'Save'}
              </button>
              <button type="button" onClick={() => setEditing(null)} className="btn-ghost">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
