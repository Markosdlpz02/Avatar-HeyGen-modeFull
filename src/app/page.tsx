"use client";

import { useState } from "react";
import * as SpeechSDK from "microsoft-cognitiveservices-speech-sdk";
import { LiveAvatarSession } from "@heygen/liveavatar-web-sdk";
import { ConfigBox } from "@/components/ConfigBox";
import { AvatarControls } from "@/components/Avatar";
import "./page.css";

let avatarSession: any = null;
let speechRecognizer: any = null;
let conversationHistory: any[] = [];

const defaultAvatarId = "dd73ea75-1218-4ef3-92ce-606d5f7fbc0a";

const HomePage = () => {
  const [liveAvatarApiKey, setLiveAvatarApiKey] = useState("");
  const [avatarId, setAvatarId] = useState(defaultAvatarId);
  const [voiceId, setVoiceId] = useState("");

  const [azureSpeechKey, setAzureSpeechKey] = useState("");
  const [region, setRegion] = useState("germanywestcentral");
  const [language, setLanguage] = useState("es-ES");

  const [azureOpenAIEndpoint, setAzureOpenAIEndpoint] = useState("");
  const [azureOpenAIApiKey, setAzureOpenAIApiKey] = useState("");
  const [azureOpenAIDeployment, setAzureOpenAIDeployment] = useState("");

  const [text, setText] = useState("");
  const [showConfig, setShowConfig] = useState(true);
  const [sessionActive, setSessionActive] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const hasConfig = () => {
    return (
      liveAvatarApiKey.trim() !== "" &&
      avatarId.trim() !== "" &&
      voiceId.trim() !== "" &&
      azureSpeechKey.trim() !== "" &&
      region.trim() !== "" &&
      language.trim() !== "" &&
      azureOpenAIEndpoint.trim() !== "" &&
      azureOpenAIApiKey.trim() !== "" &&
      azureOpenAIDeployment.trim() !== ""
    );
  };

  const saveConfig = () => {
    if (!hasConfig()) {
      alert("Faltan datos de configuración.");
      return;
    }

    setShowConfig(false);
  };

  const getLiveAvatarLanguage = () => {
    if (language.startsWith("es")) {
      return "es";
    }

    if (language.startsWith("fr")) {
      return "fr";
    }

    return "en";
  };

  const createLiveAvatarToken = async () => {
    const response = await fetch("https://api.liveavatar.com/v1/sessions/token", {
      method: "POST",
      headers: {
        "X-API-KEY": liveAvatarApiKey,
        "Content-Type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        mode: "FULL",
        is_sandbox: true,
        avatar_id: avatarId,
        avatar_persona: {
          voice_id: voiceId,
          context_id: null,
          language: getLiveAvatarLanguage(),
        },
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data?.data?.[0]?.message ||
          data?.message ||
          data?.error ||
          "Error creando token de LiveAvatar."
      );
    }

    const token = data?.session_token || data?.data?.session_token;

    if (!token) {
      throw new Error("LiveAvatar no devolvió session_token.");
    }

    return token;
  };

  const startSession = async () => {
    if (!hasConfig()) {
      alert("Completa primero la configuración.");
      setShowConfig(true);
      return;
    }

    if (sessionActive) {
      return;
    }

    try {
      const token = await createLiveAvatarToken();

      avatarSession = new LiveAvatarSession(token, {
        apiUrl: "https://api.liveavatar.com",
      });

      await avatarSession.start();

      setTimeout(() => {
        const video = document.getElementById("avatarVideo") as HTMLVideoElement;

        if (video && avatarSession) {
          try {
            avatarSession.attach(video);
            video.play();
            setSessionActive(true);
          } catch (error) {
            console.log("El stream todavía no está listo.");
          }
        }
      }, 2000);
    } catch (error: any) {
      alert("Error al iniciar sesión: " + error.message);
    }
  };

  const closeSession = async () => {
    if (isListening) {
      stopListening();
    }

    if (!avatarSession) {
      setSessionActive(false);
      return;
    }

    try {
      await avatarSession.stop();

      avatarSession = null;
      setSessionActive(false);
      setIsListening(false);

      const video = document.getElementById("avatarVideo") as HTMLVideoElement;

      if (video) {
        video.pause();
        video.srcObject = null;
        video.removeAttribute("src");
        video.load();
      }
    } catch (error) {
      alert("Error al cerrar la sesión.");
    }
  };

  const askAzureOpenAI = async (message: string) => {
    const endpoint = azureOpenAIEndpoint.replace(/\/$/, "");
    const url = `${endpoint}/openai/v1/chat/completions`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": azureOpenAIApiKey,
      },
      body: JSON.stringify({
        model: azureOpenAIDeployment,
        messages: [
          {
            role: "developer",
            content:
              "Eres un asistente virtual conversacional para un avatar en tiempo real. Responde en el idioma del usuario, de forma breve, clara y natural. No uses markdown.",
          },
          ...conversationHistory,
          {
            role: "user",
            content: message,
          },
        ],
        temperature: 0.7,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data?.error?.message || "Error al llamar a Azure OpenAI."
      );
    }

    const reply = data?.choices?.[0]?.message?.content?.trim();

    if (!reply) {
      throw new Error("Azure OpenAI no devolvió texto.");
    }

    return reply;
  };

  const sendMessageToAvatar = async (message: string) => {
    if (message.trim() === "") {
      return;
    }

    if (!avatarSession) {
      alert("Primero inicia el avatar.");
      return;
    }

    try {
      const reply = await askAzureOpenAI(message);

      conversationHistory.push(
        {
          role: "user",
          content: message,
        },
        {
          role: "assistant",
          content: reply,
        }
      );

      if (conversationHistory.length > 12) {
        conversationHistory = conversationHistory.slice(-12);
      }

      try {
        avatarSession.interrupt();
      } catch (error) {
        console.log("No se pudo interrumpir el avatar.");
      }

      avatarSession.repeat(reply);

      setText("");
    } catch (error: any) {
      alert("Error al procesar mensaje: " + error.message);
    }
  };

  const sendText = () => {
    sendMessageToAvatar(text);
  };

  const initializeSpeechRecognizer = () => {
    try {
      const speechConfig = SpeechSDK.SpeechConfig.fromSubscription(
        azureSpeechKey,
        region
      );

      speechConfig.speechRecognitionLanguage = language;

      const audioConfig = SpeechSDK.AudioConfig.fromDefaultMicrophoneInput();

      speechRecognizer = new SpeechSDK.SpeechRecognizer(
        speechConfig,
        audioConfig
      );

      speechRecognizer.recognizing = (s: any, e: any) => {
        setText(e.result.text || "");
      };

      speechRecognizer.recognized = (s: any, e: any) => {
        if (e.result.reason === SpeechSDK.ResultReason.RecognizedSpeech) {
          const recognizedText = e.result.text.trim();

          if (recognizedText !== "") {
            setText(recognizedText);
            sendMessageToAvatar(recognizedText);
          }
        }
      };

      speechRecognizer.canceled = () => {
        stopListening();
      };
    } catch (error) {
      alert("Error al configurar Azure Speech.");
    }
  };

  const startListening = () => {
    if (!avatarSession) {
      alert("Primero inicia el avatar.");
      return;
    }

    if (!speechRecognizer) {
      initializeSpeechRecognizer();
    }

    if (!speechRecognizer) {
      return;
    }

    speechRecognizer.startContinuousRecognitionAsync(
      () => {
        setIsListening(true);
      },
      () => {
        alert("Error al iniciar escucha.");
      }
    );
  };

  const stopListening = () => {
    if (!speechRecognizer) {
      return;
    }

    speechRecognizer.stopContinuousRecognitionAsync(
      () => {
        setIsListening(false);
      },
      () => {
        alert("Error al detener escucha.");
      }
    );
  };

  return (
    <div className="page">
      <div className="videoStage">
        <video id="avatarVideo" autoPlay playsInline></video>

        <AvatarControls
          text={text}
          sessionActive={sessionActive}
          isListening={isListening}
          setText={setText}
          sendText={sendText}
          startSession={startSession}
          closeSession={closeSession}
          startListening={startListening}
          stopListening={stopListening}
          openConfig={() => {
            setShowConfig(true);
          }}
        />
      </div>

      <ConfigBox
        showConfig={showConfig}
        liveAvatarApiKey={liveAvatarApiKey}
        avatarId={avatarId}
        voiceId={voiceId}
        azureSpeechKey={azureSpeechKey}
        region={region}
        language={language}
        azureOpenAIEndpoint={azureOpenAIEndpoint}
        azureOpenAIApiKey={azureOpenAIApiKey}
        azureOpenAIDeployment={azureOpenAIDeployment}
        setLiveAvatarApiKey={setLiveAvatarApiKey}
        setAvatarId={setAvatarId}
        setVoiceId={setVoiceId}
        setAzureSpeechKey={setAzureSpeechKey}
        setRegion={setRegion}
        setLanguage={setLanguage}
        setAzureOpenAIEndpoint={setAzureOpenAIEndpoint}
        setAzureOpenAIApiKey={setAzureOpenAIApiKey}
        setAzureOpenAIDeployment={setAzureOpenAIDeployment}
        saveConfig={saveConfig}
      />
    </div>
  );
};

export default HomePage;