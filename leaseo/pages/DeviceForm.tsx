import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import Button from '../components/ui/Button';
import { ArrowLeft, Upload, X, Image as ImageIcon } from 'lucide-react';
import { Device } from '../types';

const DeviceForm: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useI18n();
  const { user } = useAuth();
  const { devices, addDevice, updateDevice } = useStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<Partial<Device>>({
    name: '',
    brand: '',
    description: '',
    pricePerHour: 0,
    pricePerDay: 0,
    pricePerMonth: 0,
    imageUrl: '',
    status: 'AVAILABLE'
  });

  const [dragActive, setDragActive] = useState(false);
  const backPath = user?.role === 'ADMIN' ? '/admin/devices' : '/lessor/devices';

  useEffect(() => {
    if (id) {
      const device = devices.find(d => d.id === id);
      if (device) setFormData(device);
    }
  }, [id, devices]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (id) {
      updateDevice(id, formData);
    } else {
      addDevice({ 
        ...formData, 
        id: Math.random().toString(), 
        lessorId: user?.id || 'admin', // Assign to current user
        imageUrl: formData.imageUrl || 'https://via.placeholder.com/400x300?text=No+Image' 
      } as Device);
    }
    navigate(backPath);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) : value
    }));
  };

  // Image Handling
  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData(prev => ({ ...prev, imageUrl: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const onDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const removeImage = () => {
    setFormData(prev => ({ ...prev, imageUrl: '' }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const inputClass = "w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-colors";

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Button variant="ghost" onClick={() => navigate(backPath)} className="pl-0">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Devices
      </Button>

      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
        {id ? 'Edit Device' : 'New Device'}
      </h1>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm space-y-6">
        
        {/* Image Upload Section */}
        <div className="space-y-2">
          <label className="block text-sm font-medium dark:text-gray-300">Device Image</label>
          
          {!formData.imageUrl ? (
            <div 
              className={`relative h-48 rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-colors
                ${dragActive 
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/10' 
                  : 'border-gray-300 dark:border-gray-700 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              onDragEnter={onDrag}
              onDragLeave={onDrag}
              onDragOver={onDrag}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input 
                ref={fileInputRef}
                type="file" 
                className="hidden" 
                accept="image/*"
                onChange={onFileChange}
              />
              <Upload className="h-8 w-8 text-gray-400 mb-2" />
              <p className="text-sm text-gray-500 font-medium">Click to upload or drag and drop</p>
              <p className="text-xs text-gray-400 mt-1">SVG, PNG, JPG or GIF</p>
            </div>
          ) : (
            <div className="relative rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 group h-64 bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
              <img 
                src={formData.imageUrl} 
                alt="Preview" 
                className="h-full w-full object-contain" 
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Button type="button" variant="danger" onClick={removeImage}>
                  <X className="mr-2 h-4 w-4" /> Remove Image
                </Button>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">{t('name')}</label>
            <input name="name" value={formData.name} onChange={handleChange} required className={inputClass} placeholder="e.g. PlayStation 5" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">{t('brand')}</label>
            <input name="brand" value={formData.brand} onChange={handleChange} required className={inputClass} placeholder="e.g. Sony" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1 dark:text-gray-300">Description</label>
          <textarea 
            name="description" 
            value={formData.description} 
            onChange={handleChange} 
            className={inputClass} 
            rows={3} 
            placeholder="Describe the condition and specs..."
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">Price/Hour</label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-gray-500">$</span>
              <input type="number" name="pricePerHour" value={formData.pricePerHour} onChange={handleChange} required className={`${inputClass} pl-7`} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">Price/Day</label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-gray-500">$</span>
              <input type="number" name="pricePerDay" value={formData.pricePerDay} onChange={handleChange} required className={`${inputClass} pl-7`} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">Price/Month</label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-gray-500">$</span>
              <input type="number" name="pricePerMonth" value={formData.pricePerMonth} onChange={handleChange} required className={`${inputClass} pl-7`} />
            </div>
          </div>
        </div>

        <div>
           <label className="block text-sm font-medium mb-1 dark:text-gray-300">Status</label>
           <select name="status" value={formData.status} onChange={handleChange} className={inputClass}>
             <option value="AVAILABLE">Available</option>
             <option value="MAINTENANCE">Maintenance</option>
             <option value="RENTED">Rented</option>
           </select>
        </div>

        <div className="flex justify-end pt-4">
          <Button type="submit">{t('save')}</Button>
        </div>
      </form>
    </div>
  );
};

export default DeviceForm;