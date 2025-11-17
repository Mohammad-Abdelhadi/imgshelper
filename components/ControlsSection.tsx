import React from 'react';
import { CompressionSettings } from '../types';
import { RocketIcon, TrashIcon } from './Icons';

interface ControlsSectionProps {
  settings: CompressionSettings;
  setSettings: React.Dispatch<React.SetStateAction<CompressionSettings>>;
  onProcess: () => void;
  isProcessing: boolean;
  clearAll: () => void;
}

const ControlCard: React.FC<{ children: React.ReactNode, label: string, htmlFor?: string }> = ({ children, label, htmlFor }) => (
    <div className="bg-slate-900 p-4 rounded-lg border border-slate-700 shadow-sm">
        <label htmlFor={htmlFor} className="block mb-2 font-semibold text-slate-200 text-sm">
            {label}
        </label>
        {children}
    </div>
);

const ControlsSection: React.FC<ControlsSectionProps> = ({ settings, setSettings, onProcess, isProcessing, clearAll }) => {
    
    const handleSettingChange = <K extends keyof CompressionSettings>(key: K, value: CompressionSettings[K]) => {
        setSettings(prev => ({ ...prev, [key]: value }));
    };
    
    return (
        <div className="bg-slate-800 rounded-xl p-6">
            <div className="mb-5 text-center">
                <h2 className="text-xl font-semibold text-white">Compression Settings</h2>
                <p className="text-sm text-slate-400">Adjust format and quality for all images</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 max-w-2xl mx-auto">
                <ControlCard label="Output Format" htmlFor="outputFormat">
                    <select
                        id="outputFormat"
                        className="w-full p-2 border border-slate-600 rounded-md bg-slate-700 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        value={settings.format}
                        onChange={(e) => handleSettingChange('format', e.target.value as CompressionSettings['format'])}
                    >
                        <option value="webp">WebP (Best compression)</option>
                        <option value="jpeg">JPEG (Best for photos)</option>
                        <option value="png">PNG (Best for graphics)</option>
                    </select>
                </ControlCard>
                <ControlCard label="Quality">
                    <div className="flex justify-between items-center mb-1">
                        <span className="text-sm text-slate-300">Adjust quality</span>
                        <span className="font-bold text-indigo-400 text-sm">{settings.quality}%</span>
                    </div>
                    <input
                        type="range"
                        id="quality"
                        className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                        min="10" max="100" value={settings.quality}
                        onChange={(e) => handleSettingChange('quality', parseInt(e.target.value, 10))}
                    />
                </ControlCard>
            </div>

            <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mt-6">
                 <button
                    onClick={clearAll}
                    className="w-full sm:w-auto bg-slate-700 text-white font-semibold py-2.5 px-6 rounded-lg border border-slate-600 shadow-sm hover:bg-slate-600 transition-all duration-300 inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <TrashIcon className="w-5 h-5"/>
                    Clear All
                </button>
                <button
                    onClick={onProcess}
                    className="w-full sm:w-auto bg-gradient-to-br from-emerald-500 to-emerald-600 text-white font-semibold py-2.5 px-6 rounded-lg shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-wait"
                >
                    
                     
                        <>
                            <RocketIcon className="w-5 h-5" />
                            Process Images
                        </>
                    
                </button>
            </div>
        </div>
    );
};

export default ControlsSection;