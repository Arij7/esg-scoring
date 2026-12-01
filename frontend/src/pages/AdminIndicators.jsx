import { useEffect, useRef, useState } from 'react';
import { api, errorMessage } from '../api.js';
import { useI18n } from '../i18n/index.jsx';

const EMPTY = {
  code: '',
  label: '',
  pillar: 'E',
  unit: '',
  direction: 'HIGHER_IS_BETTER',
  minThreshold: '0',
  maxThreshold: '100',
  weight: '1',
  active: true,
};

const DIRECTIONS = ['HIGHER_IS_BETTER', 'LOWER_IS_BETTER', 'BOOLEAN'];

function num(value) {
  return String(Number(value));
}

export default function AdminIndicators() {
  const { t } = useI18n();
  const [list, setList] = useState(null);
  const [editor, setEditor] = useState(null); // { id, inUse, form }
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const editorRef = useRef(null);

  function load() {
    return api
      .get('/admin/indicators')
      .then(({ data }) => setList(data))
      .catch((err) => setError(errorMessage(err, t)));
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openEditor(next) {
    setEditor(next);
    setError('');
    setInfo('');
    setTimeout(() => editorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  }

  function openNew() {
    openEditor({ id: null, inUse: false, form: { ...EMPTY } });
  }

  function openEdit(row) {
    openEditor({
      id: row.id,
      inUse: row.inUse,
      form: {
        code: row.code,
        label: row.label,
        pillar: row.pillar,
        unit: row.unit,
        direction: row.direction,
        minThreshold: num(row.minThreshold),
        maxThreshold: num(row.maxThreshold),
        weight: num(row.weight),
        active: row.active,
      },
    });
  }

  function setField(name, value) {
    setEditor((ed) => ({ ...ed, form: { ...ed.form, [name]: value } }));
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setSaving(true);
    const f = editor.form;
    const isBoolean = f.direction === 'BOOLEAN';
    const payload = {
      code: f.code.trim().toUpperCase(),
      label: f.label,
      pillar: f.pillar,
      unit: f.unit,
      direction: f.direction,
      minThreshold: isBoolean ? 0 : Number(f.minThreshold),
      maxThreshold: isBoolean ? 1 : Number(f.maxThreshold),
      weight: Number(f.weight),
      active: f.active,
    };
    try {
      if (editor.id === null) {
        await api.post('/admin/indicators', payload);
      } else {
        await api.put(`/admin/indicators/${editor.id}`, payload);
      }
      await load();
      setEditor(null);
      setInfo(t('adm.ind.saved'));
    } catch (err) {
      setError(errorMessage(err, t));
    } finally {
      setSaving(false);
    }
  }

  const f = editor?.form;
  const isBoolean = f?.direction === 'BOOLEAN';

  return (
    <div>
      <div className="page-head">
        <h1 className="page-title">{t('adm.ind.title')}</h1>
        <button className="btn btn-primary" onClick={openNew}>+ {t('adm.ind.new')}</button>
      </div>
      <p className="muted">{t('adm.ind.intro')}</p>
      <p className="muted small">{t('adm.ind.labelNote')}</p>

      {error && <div className="alert alert-error">{error}</div>}
      {info && <div className="alert alert-ok">{info}</div>}

      {editor && (
        <form className="card" onSubmit={handleSave} ref={editorRef}>
          <h3 className="card-heading">{editor.id === null ? t('adm.ind.newTitle') : t('adm.ind.editTitle')}</h3>

          <div className="row">
            <label>
              {t('adm.ind.code')}
              <input
                value={f.code}
                onChange={(e) => setField('code', e.target.value.toUpperCase())}
                pattern="[A-Z][A-Z0-9_]{2,39}"
                maxLength={40}
                disabled={editor.id !== null}
                required
              />
              <span className="muted small">{t('adm.ind.codeHint')}</span>
            </label>
            <label>
              {t('adm.ind.label')}
              <input value={f.label} onChange={(e) => setField('label', e.target.value)} maxLength={200} required />
            </label>
          </div>

          <div className="row">
            <label>
              {t('adm.ind.pillar')}
              <select value={f.pillar} onChange={(e) => setField('pillar', e.target.value)}>
                {['E', 'S', 'G'].map((p) => (
                  <option key={p} value={p}>{t(`pillar.${p}`)}</option>
                ))}
              </select>
            </label>
            <label>
              {t('adm.ind.unit')}
              <input value={f.unit} onChange={(e) => setField('unit', e.target.value)} maxLength={40} required />
            </label>
          </div>

          <div className="row">
            <label>
              {t('adm.ind.direction')}
              <select value={f.direction} onChange={(e) => setField('direction', e.target.value)} disabled={editor.inUse}>
                {DIRECTIONS.map((d) => (
                  <option key={d} value={d}>{t(`dir.${d}`)}</option>
                ))}
              </select>
            </label>
            <label>
              {t('adm.ind.weight')}
              <input
                type="number"
                min="0.001"
                max="99.999"
                step="any"
                value={f.weight}
                onChange={(e) => setField('weight', e.target.value)}
                required
              />
            </label>
          </div>
          {editor.inUse && <p className="muted small">{t('adm.ind.inUse')}</p>}

          {isBoolean ? (
            <p className="muted small">{t('adm.ind.booleanHint')}</p>
          ) : (
            <>
              <div className="row">
                <label>
                  {t('adm.ind.min')}
                  <input type="number" min="0" step="any" value={f.minThreshold} onChange={(e) => setField('minThreshold', e.target.value)} required />
                </label>
                <label>
                  {t('adm.ind.max')}
                  <input type="number" min="0" step="any" value={f.maxThreshold} onChange={(e) => setField('maxThreshold', e.target.value)} required />
                </label>
              </div>
              <p className="muted small">{t('adm.ind.numericHint')}</p>
            </>
          )}

          <label className="check-row">
            <input type="checkbox" checked={f.active} onChange={(e) => setField('active', e.target.checked)} />
            {t('adm.ind.active')}
          </label>

          <div className="actions">
            <button type="button" className="btn" onClick={() => setEditor(null)}>{t('adm.ind.cancel')}</button>
            <button className="btn btn-primary" disabled={saving}>{saving ? t('adm.ind.saving') : t('adm.ind.save')}</button>
          </div>
        </form>
      )}

      <div className="card">
        {list === null ? (
          <p className="muted">{t('common.loading')}</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{t('adm.ind.code')}</th>
                  <th>{t('adm.ind.label')}</th>
                  <th>{t('adm.ind.pillar')}</th>
                  <th>{t('adm.ind.direction')}</th>
                  <th>{t('adm.ind.thresholds')}</th>
                  <th>{t('adm.ind.weight')}</th>
                  <th>{t('adm.col.status')}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {list.map((i) => (
                  <tr key={i.id} className={i.active ? '' : 'row-off'}>
                    <td><code>{i.code}</code></td>
                    <td>{i.label}</td>
                    <td><span className={`pillar-dot pillar-${i.pillar}`} /> {t(`pillar.${i.pillar}`)}</td>
                    <td className="small">{t(`dir.${i.direction}`)}</td>
                    <td>
                      {i.direction === 'BOOLEAN' ? (
                        <span className="muted">{t('common.yes')} / {t('common.no')}</span>
                      ) : (
                        `${Number(i.minThreshold)} – ${Number(i.maxThreshold)} ${i.unit}`
                      )}
                    </td>
                    <td>{Number(i.weight)}</td>
                    <td><span className={`badge ${i.active ? 'badge-scored' : 'badge-off'}`}>{i.active ? t('adm.active') : t('adm.inactive')}</span></td>
                    <td className="right"><button className="btn btn-outline btn-sm" onClick={() => openEdit(i)}>{t('adm.ind.edit')}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
