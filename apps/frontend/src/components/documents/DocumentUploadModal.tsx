import { useState, useRef } from 'react';
import { HiOutlineUpload, HiOutlineDocument, HiOutlineX } from 'react-icons/hi';
import Modal from '../common/Modal';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

const AREA_FOLDERS: Record<string, string[]> = {
  MINTIC: ['SER', 'HECAA', 'CRC', 'Poliza', 'Auditorias', 'Implementacion CUN', 'Mapa de cobertura', 'Pagina web normativa'],
  ACCOUNTING: ['RUT', 'Camara de Comercio', 'CC Representante Legal', 'CC Socio 1', 'CC Socio 2', 'CC Socio 3', 'Contrato', 'Facturas', 'Estados financieros', 'Declaraciones', 'Nomina electronica', 'Exogena'],
  LEGAL: ['Estatutos', 'Actas', 'Contratos', 'Requerimientos', 'PQRS'],
  SST: ['SG-SST', 'Matriz de riesgos', 'Politicas y procedimientos', 'Capacitaciones', 'Examenes medicos', 'Actas COPASST', 'Reporte de incidentes'],
  COMMERCIAL: ['Propuestas', 'Cotizaciones', 'Ordenes de servicio'],
  TECHNICAL: ['Mapas de cobertura', 'Paginas web', 'Soportes tecnicos'],
};

interface Props {
  open: boolean;
  onClose: () => void;
  onUploaded: () => void;
  clientId: string;
}

export default function DocumentUploadModal({ open, onClose, onUploaded, clientId }: Props) {
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [saving, setSaving] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [form, setForm] = useState({
    name: '',
    area: 'MINTIC',
    folder: 'SER',
    expirationDate: '',
  });

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleAreaChange = (area: string) => {
    const firstFolder = AREA_FOLDERS[area]?.[0] || '';
    setForm(f => ({ ...f, area, folder: firstFolder }));
  };

  const handleFile = (f: File) => {
    setFile(f);
    if (!form.name) set('name', f.name.replace(/\.[^.]+$/, ''));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return toast.error('Selecciona un archivo');
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('name', form.name || file.name);
      formData.append('area', form.area);
      formData.append('folder', form.folder);
      formData.append('clientId', clientId);
      formData.append('uploadedById', user!.id);
      if (form.expirationDate) formData.append('expirationDate', form.expirationDate);

      await api.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Documento subido correctamente');
      onUploaded();
      onClose();
      setFile(null);
      setForm({ name: '', area: 'MINTIC', folder: 'SER', expirationDate: '' });
    } catch {
      toast.error('Error al subir documento');
    } finally {
      setSaving(false);
    }
  };

  const folders = AREA_FOLDERS[form.area] || [];

  return (
    <Modal open={open} onClose={onClose} title="Subir Documento" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Drop zone */}
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 transition-colors ${
            dragging
              ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/10'
              : 'border-gray-300 hover:border-brand-400 dark:border-dark-300'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
          {file ? (
            <div className="flex items-center gap-3">
              <HiOutlineDocument className="h-8 w-8 text-brand-500" />
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{file.name}</p>
                <p className="text-sm text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
              </div>
              <button
                type="button"
                onClick={e => { e.stopPropagation(); setFile(null); }}
                className="ml-2 text-red-400 hover:text-red-600"
              >
                <HiOutlineX className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <>
              <HiOutlineUpload className="h-8 w-8 text-gray-400" />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Arrastra un archivo o <span className="text-brand-500 font-medium">haz clic aqui</span>
              </p>
              <p className="text-xs text-gray-400">PDF, Word, Excel, imágenes hasta 20MB</p>
            </>
          )}
        </div>

        {/* Nombre */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Nombre del documento
          </label>
          <input
            className="input"
            value={form.name}
            onChange={e => set('name', e.target.value)}
            placeholder="Nombre descriptivo (opcional)"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Area */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Area *</label>
            <select className="input" value={form.area} onChange={e => handleAreaChange(e.target.value)}>
              <option value="MINTIC">MinTIC</option>
              <option value="ACCOUNTING">Contabilidad</option>
              <option value="LEGAL">Juridico</option>
              <option value="COMMERCIAL">Comercial</option>
              <option value="TECHNICAL">Tecnico</option>
            </select>
          </div>

          {/* Carpeta */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Carpeta *</label>
            <select className="input" value={form.folder} onChange={e => set('folder', e.target.value)}>
              {folders.map(f => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          {/* Vencimiento */}
          <div className="col-span-2">
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Fecha de vencimiento (opcional)
            </label>
            <input
              type="date"
              className="input"
              value={form.expirationDate}
              onChange={e => set('expirationDate', e.target.value)}
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">Cancelar</button>
          <button type="submit" disabled={saving || !file} className="btn-primary disabled:opacity-50">
            {saving ? 'Subiendo...' : 'Subir Documento'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
