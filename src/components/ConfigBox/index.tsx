"use client";

import "./style.css";

type ConfigBoxProps = {
  showConfig: boolean;

  liveAvatarApiKey: string;
  avatarId: string;
  voiceId: string;

  azureSpeechKey: string;
  region: string;
  language: string;

  azureOpenAIEndpoint: string;
  azureOpenAIApiKey: string;
  azureOpenAIDeployment: string;

  setLiveAvatarApiKey: (value: string) => void;
  setAvatarId: (value: string) => void;
  setVoiceId: (value: string) => void;

  setAzureSpeechKey: (value: string) => void;
  setRegion: (value: string) => void;
  setLanguage: (value: string) => void;

  setAzureOpenAIEndpoint: (value: string) => void;
  setAzureOpenAIApiKey: (value: string) => void;
  setAzureOpenAIDeployment: (value: string) => void;

  saveConfig: () => void;
};

export const ConfigBox = ({
  showConfig,
  liveAvatarApiKey,
  avatarId,
  voiceId,
  azureSpeechKey,
  region,
  language,
  azureOpenAIEndpoint,
  azureOpenAIApiKey,
  azureOpenAIDeployment,
  setLiveAvatarApiKey,
  setAvatarId,
  setVoiceId,
  setAzureSpeechKey,
  setRegion,
  setLanguage,
  setAzureOpenAIEndpoint,
  setAzureOpenAIApiKey,
  setAzureOpenAIDeployment,
  saveConfig,
}: ConfigBoxProps) => {
  if (!showConfig) {
    return null;
  }

  return (
    <div className="configBackground">
      <div className="configBox">
        <h2>Configuración FULL</h2>

        <p className="infoText">
          Esta demo usa LiveAvatar FULL Mode con Sandbox Mode. LiveAvatar se
          encarga de hacer hablar al avatar usando repeat().
        </p>

        <label>LiveAvatar API Key</label>
        <input
          type="password"
          value={liveAvatarApiKey}
          onChange={(e) => {
            setLiveAvatarApiKey(e.target.value);
          }}
        />

        <label>Avatar ID</label>
        <input
          value={avatarId}
          onChange={(e) => {
            setAvatarId(e.target.value);
          }}
        />

        <label>Voice ID</label>
        <input
          value={voiceId}
          onChange={(e) => {
            setVoiceId(e.target.value);
          }}
        />

        <label>Azure Speech Key</label>
        <input
          type="password"
          value={azureSpeechKey}
          onChange={(e) => {
            setAzureSpeechKey(e.target.value);
          }}
        />

        <label>Región Azure Speech</label>
        <select
          value={region}
          onChange={(e) => {
            setRegion(e.target.value);
          }}
        >
          <option value="germanywestcentral">Germany West Central</option>
          <option value="westeurope">West Europe</option>
          <option value="northeurope">North Europe</option>
          <option value="eastus">East US</option>
        </select>

        <label>Idioma</label>
        <select
          value={language}
          onChange={(e) => {
            setLanguage(e.target.value);
          }}
        >
          <option value="es-ES">Español</option>
          <option value="en-US">Inglés</option>
          <option value="fr-FR">Francés</option>
        </select>

        <label>Azure OpenAI Endpoint</label>
        <input
          value={azureOpenAIEndpoint}
          onChange={(e) => {
            setAzureOpenAIEndpoint(e.target.value);
          }}
          placeholder="https://mi-recurso.openai.azure.com"
        />

        <label>Azure OpenAI API Key</label>
        <input
          type="password"
          value={azureOpenAIApiKey}
          onChange={(e) => {
            setAzureOpenAIApiKey(e.target.value);
          }}
        />

        <label>Azure OpenAI Deployment</label>
        <input
          value={azureOpenAIDeployment}
          onChange={(e) => {
            setAzureOpenAIDeployment(e.target.value);
          }}
          placeholder="gpt-4o-mini"
        />

        <button onClick={saveConfig}>Guardar configuración</button>
      </div>
    </div>
  );
};