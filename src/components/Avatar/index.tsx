"use client";

import "./style.css";

type AvatarControlsProps = {
  text: string;
  sessionActive: boolean;
  isListening: boolean;

  setText: (value: string) => void;
  sendText: () => void;
  startSession: () => void;
  closeSession: () => void;
  startListening: () => void;
  stopListening: () => void;
  openConfig: () => void;
};

export const AvatarControls = ({
  text,
  sessionActive,
  isListening,
  setText,
  sendText,
  startSession,
  closeSession,
  startListening,
  stopListening,
  openConfig,
}: AvatarControlsProps) => {
  return (
    <div className="controlsBox">
      <input
        value={text}
        onChange={(e) => {
          setText(e.target.value);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            sendText();
          }
        }}
        placeholder="Escribe o habla al avatar..."
      />

      <div className="buttonsBox">
        <button onClick={sendText}>Enviar</button>

        <button
          className="primaryButton"
          disabled={sessionActive}
          onClick={startSession}
        >
          Iniciar avatar
        </button>

        <button onClick={closeSession}>Cerrar avatar</button>

        <button
          className="successButton"
          disabled={!sessionActive || isListening}
          onClick={startListening}
        >
          Hablar
        </button>

        <button
          className="dangerButton"
          disabled={!isListening}
          onClick={stopListening}
        >
          Parar voz
        </button>

        <button onClick={openConfig}>Configuración</button>
      </div>
    </div>
  );
};