import React, { useState, useEffect, useRef } from 'react';

export function SettingsPanel({ ai, progressObj }) {
  const [isOpen, setIsOpen] = useState(false);
  const [tempKey, setTempKey] = useState(ai.apiKeys[ai.provider] || '');
  const [tempModel, setTempModel] = useState(ai.openRouterModel);
  const [tempDailyGoal, setTempDailyGoal] = useState(progressObj?.dailyGoal || 10);

  const [models, setModels] = useState([]);
  const [modelSearch, setModelSearch] = useState('');
  const [isFetchingModels, setIsFetchingModels] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  
  const [testStatus, setTestStatus] = useState('idle');
  const [testError, setTestError] = useState('');

  const dropdownRef = useRef(null);

  useEffect(() => {
    setTempKey(ai.apiKeys[ai.provider] || '');
    setTestStatus('idle');
    setTestError('');
  }, [ai.provider, ai.apiKeys]);

  useEffect(() => {
    setTestStatus('idle');
    setTestError('');
  }, [tempKey]);

  useEffect(() => {
    if (isOpen && ai.provider === ai.PROVIDERS.OPENROUTER && models.length === 0) {
      setIsFetchingModels(true);
      fetch('https://openrouter.ai/api/v1/models')
        .then(r => r.json())
        .then(d => setModels(d.data || []))
        .catch(console.error)
        .finally(() => setIsFetchingModels(false));
    }
  }, [isOpen, ai.provider, models.length, ai.PROVIDERS.OPENROUTER]);

  // Handle clicking outside the dropdown to close it
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleProviderChange = (e) => {
    const p = e.target.value;
    ai.setProvider(p);
  };

  const handleSave = () => {
    ai.setKey(ai.provider, tempKey);
    if (ai.provider === ai.PROVIDERS.OPENROUTER) {
      ai.setOpenRouterModel(tempModel);
    }
    if (progressObj && tempDailyGoal > 0) {
      progressObj.setDailyGoal(tempDailyGoal);
    }
    setIsOpen(false);
  };

  const handleTestConnection = async () => {
    setTestStatus('testing');
    setTestError('');
    try {
      await ai.testConnection(ai.provider, tempKey);
      setTestStatus('success');
    } catch (err) {
      setTestStatus('error');
      setTestError(err.message);
    }
  };

  const filteredModels = models.filter(m => 
    m.id.toLowerCase().includes(modelSearch.toLowerCase()) || 
    (m.name && m.name.toLowerCase().includes(modelSearch.toLowerCase()))
  ).slice(0, 50); // limit to 50 for performance

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-surface-variant transition-colors"
        title="Settings"
      >
        <span className="material-symbols-outlined text-on-surface-variant hover:text-primary">settings</span>
      </button>

      {isOpen && (
        <div className="absolute right-0 top-12 mt-2 w-80 sm:w-96 bg-surface-container-lowest border border-surface-variant rounded-xl restful-shadow p-md z-50">
          <h3 className="text-headline-sm text-on-surface mb-md">AI Provider Settings</h3>
          
          <div className="mb-sm">
            <label className="block text-label-sm text-on-surface-variant mb-xs uppercase tracking-wider">Provider</label>
            <select 
              value={ai.provider} 
              onChange={handleProviderChange}
              className="w-full p-sm rounded-lg border border-outline-variant bg-surface-container-low text-body-md focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value={ai.PROVIDERS.ANTHROPIC}>Anthropic (Claude 3.5 Sonnet)</option>
              <option value={ai.PROVIDERS.OPENAI}>OpenAI (GPT-4o)</option>
              <option value={ai.PROVIDERS.GEMINI}>Google (Gemini 1.5 Pro)</option>
              <option value={ai.PROVIDERS.OPENROUTER}>OpenRouter</option>
            </select>
          </div>

          {ai.provider === ai.PROVIDERS.OPENROUTER && (
            <div className="mb-sm relative" ref={dropdownRef}>
              <label className="block text-label-sm text-on-surface-variant mb-xs uppercase tracking-wider flex justify-between">
                <span>Model ID</span>
                {isFetchingModels && <span className="text-primary animate-pulse text-xs">Loading...</span>}
              </label>
              <input 
                type="text" 
                value={tempModel}
                onChange={(e) => {
                  setTempModel(e.target.value);
                }}
                onFocus={() => setShowDropdown(true)}
                placeholder="e.g. anthropic/claude-3.5-sonnet"
                className="w-full p-sm rounded-lg border border-outline-variant bg-surface-container-low text-body-md focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              
              {showDropdown && (
                <div className="absolute z-50 w-full mt-1 bg-surface-container-lowest border border-surface-variant rounded-lg shadow-lg max-h-60 flex flex-col overflow-hidden">
                  <div className="p-2 border-b border-surface-variant bg-surface-container-low">
                    <input 
                      type="text" 
                      placeholder="Search models..." 
                      value={modelSearch}
                      onChange={(e) => setModelSearch(e.target.value)}
                      className="w-full p-xs text-sm rounded border border-outline-variant focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                  <ul className="overflow-y-auto custom-scrollbar">
                    {filteredModels.map(m => (
                      <li 
                        key={m.id} 
                        onClick={() => {
                          setTempModel(m.id);
                          setShowDropdown(false);
                          setModelSearch('');
                        }}
                        className="p-sm hover:bg-surface-variant cursor-pointer border-b border-surface-variant/30 last:border-0"
                      >
                        <div className="text-body-sm font-semibold">{m.name || m.id}</div>
                        <div className="text-label-sm text-outline font-mono truncate">{m.id}</div>
                      </li>
                    ))}
                    {filteredModels.length === 0 && !isFetchingModels && (
                      <li className="p-sm text-label-sm text-outline text-center">No models found</li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          )}

          <div className="mb-md mt-sm">
            <label className="block text-label-sm text-on-surface-variant mb-xs uppercase tracking-wider">API Key</label>
            <input 
              type="password" 
              value={tempKey}
              onChange={(e) => setTempKey(e.target.value)}
              placeholder={`Enter ${ai.provider} API Key`}
              className="w-full p-sm rounded-lg border border-outline-variant bg-surface-container-low text-body-md focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <p className="text-label-sm text-outline mt-xs">Key is stored securely in your browser's local storage.</p>
          </div>

          <div className="mb-md">
            <label className="block text-label-sm text-on-surface-variant mb-xs uppercase tracking-wider">Daily Word Goal</label>
            <input 
              type="number" 
              min="1"
              max="100"
              value={tempDailyGoal}
              onChange={(e) => setTempDailyGoal(parseInt(e.target.value, 10) || 1)}
              className="w-full p-sm rounded-lg border border-outline-variant bg-surface-container-low text-body-md focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <p className="text-label-sm text-outline mt-xs">Target number of words to learn per day.</p>
          </div>

          <div className="flex justify-between items-center mt-md pt-sm border-t border-surface-variant/50">
            <div className="flex items-center gap-2">
              <button 
                onClick={handleTestConnection}
                disabled={testStatus === 'testing' || !tempKey}
                className="px-sm py-1 rounded border border-outline-variant text-label-sm text-on-surface-variant hover:bg-surface-variant transition-colors disabled:opacity-50"
              >
                {testStatus === 'testing' ? 'Testing...' : 'Test Connection'}
              </button>
              {testStatus === 'success' && <span className="material-symbols-outlined text-[18px] text-secondary">check_circle</span>}
              {testStatus === 'error' && <span className="material-symbols-outlined text-[18px] text-error" title={testError}>error</span>}
            </div>
            <div className="flex gap-sm">
              <button 
                onClick={() => setIsOpen(false)}
                className="px-md py-sm rounded-lg text-label-lg text-on-surface-variant hover:bg-surface-variant transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleSave}
                className="px-md py-sm rounded-lg text-label-lg bg-primary text-on-primary hover:opacity-90 transition-opacity"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
