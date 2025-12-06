
import React, { useState } from 'react';
import { Card } from '../components/Card';
import { useApp } from '../context/AppContext';
import { THEMES } from '../constants';
import { Palette, Bell, Shield, User, Camera, Upload, Check, X, Lock, Key } from 'lucide-react';

export const SettingsView: React.FC = () => {
  const { 
      currentTheme, 
      setTheme, 
      userProfileImage, 
      updateUserProfileImage, 
      operatorName, 
      setOperatorName,
      settings,
      toggleSetting 
  } = useApp();

  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState('');
  const [showSecurityModal, setShowSecurityModal] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              updateUserProfileImage(reader.result as string);
          };
          reader.readAsDataURL(file);
      }
  };

  const startEditingName = () => {
      setTempName(operatorName);
      setIsEditingName(true);
  };

  const saveName = () => {
      if (tempName.trim()) {
          setOperatorName(tempName);
      }
      setIsEditingName(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      
      {/* Seção de Perfil */}
      <div className="animate-slide-up stagger-1">
        <Card title="Perfil do Operador">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-8">
                <div className="relative group shrink-0">
                    <div className="w-24 h-24 md:w-28 md:h-28 rounded-full border-2 border-nexus-primary overflow-hidden bg-nexus-dark shadow-[0_0_20px_rgb(var(--color-primary))] transition-transform duration-500 group-hover:scale-105">
                        {userProfileImage ? (
                            <img src={userProfileImage} alt="Perfil" className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-nexus-primary bg-nexus-primaryDim">
                                <User size={40} />
                            </div>
                        )}
                    </div>
                    <label className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer rounded-full backdrop-blur-sm">
                        <Camera size={24} className="text-white drop-shadow-lg" />
                        <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                </div>
                
                <div className="flex-1 text-center md:text-left space-y-2">
                    {isEditingName ? (
                        <div className="flex items-center justify-center md:justify-start gap-2 animate-fadeIn">
                            <input 
                                type="text" 
                                value={tempName}
                                onChange={(e) => setTempName(e.target.value)}
                                className="bg-nexus-dark border border-nexus-primary text-white text-xl font-bold px-3 py-1 rounded focus:outline-none w-full max-w-[200px]"
                                autoFocus
                            />
                            <button onClick={saveName} className="p-1.5 bg-green-500/20 text-green-500 rounded hover:bg-green-500 hover:text-white transition-colors"><Check size={18} /></button>
                            <button onClick={() => setIsEditingName(false)} className="p-1.5 bg-red-500/20 text-red-500 rounded hover:bg-red-500 hover:text-white transition-colors"><X size={18} /></button>
                        </div>
                    ) : (
                        <h3 className="text-2xl font-bold text-white tracking-wide">{operatorName}</h3>
                    )}
                    
                    <p className="text-sm text-nexus-primary font-mono opacity-80">Nível 5 Estrategista</p>
                    
                    <div className="flex flex-wrap justify-center md:justify-start gap-3 mt-4">
                        <label className="flex items-center gap-2 text-xs bg-nexus-card border border-nexus-border hover:border-nexus-primary hover:text-white text-gray-400 px-4 py-2 rounded-full cursor-pointer transition-all duration-300 hover:shadow-[0_0_10px_rgba(var(--color-primary),0.2)]">
                            <Upload size={14} /> Alterar Foto
                            <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                        </label>
                        {!isEditingName && (
                             <button onClick={startEditingName} className="flex items-center gap-2 text-xs bg-nexus-card border border-nexus-border hover:border-nexus-primary hover:text-white text-gray-400 px-4 py-2 rounded-full transition-all duration-300">
                                <User size={14} /> Editar Nome
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </Card>
      </div>

      <div className="animate-slide-up stagger-2">
        <Card title="Aparência & Tema">
            <div className="flex flex-col md:flex-row items-start gap-6">
                <div className="p-4 bg-nexus-primaryDim border border-nexus-primary/20 rounded-xl">
                    <Palette className="text-nexus-primary" size={28} />
                </div>
                <div className="flex-1 w-full">
                    <h4 className="text-lg font-medium text-white mb-2">Interface Cognitiva</h4>
                    <p className="text-gray-500 text-sm mb-6">Selecione o espectro de cor que melhor se adapta ao seu foco mental atual.</p>
                    
                    <div className="grid grid-cols-5 gap-3 md:gap-4">
                        {THEMES.map((theme) => (
                            <button
                                key={theme.name}
                                onClick={() => setTheme(theme.name)}
                                className={`group relative aspect-square rounded-xl border-2 flex items-center justify-center transition-all duration-300 ${
                                    currentTheme.name === theme.name 
                                    ? 'border-white scale-110 shadow-[0_0_15px_rgba(255,255,255,0.2)]' 
                                    : 'border-nexus-border hover:border-gray-500 hover:scale-105'
                                }`}
                                style={{ backgroundColor: `rgba(${theme.rgb}, 0.1)` }}
                            >
                                <div 
                                    className={`w-4 h-4 md:w-6 md:h-6 rounded-full shadow-lg transition-transform duration-500 ${currentTheme.name === theme.name ? 'scale-125' : ''}`}
                                    style={{ backgroundColor: theme.hex }}
                                ></div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="animate-slide-up stagger-3">
            <Card title="Sistema de Notificações">
                <div className="space-y-4">
                    <div 
                        onClick={() => toggleSetting('alerts')}
                        className={`flex items-center justify-between p-4 rounded-lg border cursor-pointer transition-all duration-300 ${settings.alerts ? 'bg-nexus-primaryDim border-nexus-primary/30' : 'bg-nexus-dark border-nexus-border hover:border-gray-600'}`}
                    >
                        <div className="flex items-center gap-4">
                            <Bell size={20} className={settings.alerts ? "text-nexus-primary" : "text-gray-500"} />
                            <span className={`text-sm font-medium ${settings.alerts ? "text-white" : "text-gray-400"}`}>Alertas de Prazos</span>
                        </div>
                        <div className={`w-12 h-6 rounded-full relative transition-colors duration-300 ${settings.alerts ? 'bg-nexus-primary' : 'bg-gray-700'}`}>
                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-md transition-all duration-300 ${settings.alerts ? 'left-7' : 'left-1'}`}></div>
                        </div>
                    </div>

                    <div 
                        onClick={() => toggleSetting('aiSummary')}
                        className={`flex items-center justify-between p-4 rounded-lg border cursor-pointer transition-all duration-300 ${settings.aiSummary ? 'bg-nexus-primaryDim border-nexus-primary/30' : 'bg-nexus-dark border-nexus-border hover:border-gray-600'}`}
                    >
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <Bell size={20} className={settings.aiSummary ? "text-nexus-primary" : "text-gray-500"} />
                                <span className="absolute -top-1 -right-1 flex h-2 w-2">
                                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${settings.aiSummary ? 'bg-nexus-primary' : 'hidden'}`}></span>
                                    <span className={`relative inline-flex rounded-full h-2 w-2 ${settings.aiSummary ? 'bg-nexus-primary' : 'hidden'}`}></span>
                                </span>
                            </div>
                            <span className={`text-sm font-medium ${settings.aiSummary ? "text-white" : "text-gray-400"}`}>Resumo Diário IA</span>
                        </div>
                        <div className={`w-12 h-6 rounded-full relative transition-colors duration-300 ${settings.aiSummary ? 'bg-nexus-primary' : 'bg-gray-700'}`}>
                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-md transition-all duration-300 ${settings.aiSummary ? 'left-7' : 'left-1'}`}></div>
                        </div>
                    </div>
                </div>
            </Card>
          </div>

          <div className="animate-slide-up stagger-4">
            <Card title="Segurança & Dados">
                    <div className="space-y-4">
                        <div 
                            onClick={startEditingName}
                            className="flex items-center gap-4 p-4 text-gray-400 hover:text-white cursor-pointer transition-all border border-transparent hover:border-nexus-border rounded-lg hover:bg-white/5 group"
                        >
                            <User size={20} className="group-hover:text-nexus-primary transition-colors" />
                            <span className="text-sm font-medium">Editar Nome de Operador</span>
                        </div>
                        
                        <div 
                            onClick={() => setShowSecurityModal(true)}
                            className="flex items-center gap-4 p-4 text-gray-400 hover:text-white cursor-pointer transition-all border border-transparent hover:border-nexus-border rounded-lg hover:bg-white/5 group"
                        >
                            <Shield size={20} className="group-hover:text-green-500 transition-colors" />
                            <span className="text-sm font-medium">Status de Segurança & API</span>
                        </div>
                    </div>
            </Card>
          </div>
      </div>

      {/* Modal Simulado de Segurança */}
      {showSecurityModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fadeIn p-4">
              <div className="bg-[#0a0a0a] border border-nexus-border w-full max-w-md rounded-xl shadow-2xl overflow-hidden animate-slide-up">
                  <div className="bg-nexus-card/50 p-4 border-b border-nexus-border flex justify-between items-center">
                      <h3 className="text-white font-mono font-bold flex items-center gap-2">
                          <Lock size={16} className="text-nexus-primary" /> Protocolo de Segurança
                      </h3>
                      <button onClick={() => setShowSecurityModal(false)} className="text-gray-500 hover:text-white"><X size={18} /></button>
                  </div>
                  <div className="p-6 space-y-4">
                      <div className="flex items-center justify-between p-3 bg-nexus-dark rounded border border-nexus-border">
                          <span className="text-gray-400 text-xs uppercase">Criptografia</span>
                          <span className="text-green-500 text-xs font-mono font-bold flex items-center gap-1"><Shield size={12}/> ATIVA (AES-256)</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-nexus-dark rounded border border-nexus-border">
                          <span className="text-gray-400 text-xs uppercase">Conexão API Neural</span>
                          <span className="text-nexus-primary text-xs font-mono font-bold flex items-center gap-1"><Key size={12}/> ESTABELECIDA</span>
                      </div>
                      <div className="text-[10px] text-gray-600 text-center mt-4">
                          ID da Sessão: {Math.random().toString(36).substring(7).toUpperCase()}-{Math.random().toString(36).substring(7).toUpperCase()}
                      </div>
                  </div>
                  <div className="p-4 bg-nexus-card/30 border-t border-nexus-border flex justify-center">
                      <button onClick={() => setShowSecurityModal(false)} className="px-6 py-2 bg-nexus-primary text-nexus-dark font-bold rounded text-xs hover:bg-white transition-colors">
                          FECHAR DIAGNÓSTICO
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
