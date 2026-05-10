# Avatar HeyGen modo FULL con Next.js

Este proyecto es una práctica en la que he desarrollado un avatar interactivo utilizando **Next.js**, **LiveAvatar en modo FULL**, **Azure Speech** y **Azure OpenAI**.

La idea principal es que el usuario pueda hablar o escribir a un avatar. El texto se envía a Azure OpenAI, se genera una respuesta y esa respuesta se manda al avatar para que la reproduzca usando LiveAvatar.

---

## Instalación y arranque

Para instalar las dependencias:

```bash
npm install
```

Para arrancar el proyecto:

```bash
npm run dev
```

La aplicación se ejecuta normalmente en:

```txt
http://localhost:3000
```

---

## Dependencias utilizadas

Para esta práctica se han utilizado principalmente:

```bash
npm install microsoft-cognitiveservices-speech-sdk @heygen/liveavatar-web-sdk
```

- `microsoft-cognitiveservices-speech-sdk` → se usa para reconocer la voz del usuario mediante Azure Speech.
- `@heygen/liveavatar-web-sdk` → se usa para crear la sesión del avatar, mostrar el vídeo y hacer que el avatar hable.

---

## Funcionamiento general

El flujo de la aplicación es el siguiente:

```txt
Usuario habla o escribe
        ↓
Azure Speech reconoce el texto si se usa voz
        ↓
Azure OpenAI genera una respuesta
        ↓
La respuesta se envía a LiveAvatar
        ↓
El avatar reproduce la respuesta
```

En este proyecto se utiliza **LiveAvatar FULL Mode**, por lo que LiveAvatar simplifica bastante la reproducción de la respuesta mediante el método `repeat()`.

---

## Estructura del proyecto

La estructura principal del proyecto es:

```txt
src
├── app
│   ├── globals.css
│   ├── page.css
│   └── page.tsx
│
├── components
│   ├── Avatar
│   │   ├── index.tsx
│   │   └── style.css
│   │
│   └── ConfigBox
│       ├── index.tsx
│       └── style.css

```

---

## Componentes principales

### `page.tsx`

Es la página principal de la aplicación.

Aquí se gestiona:

- la configuración del avatar
- la creación de la sesión de LiveAvatar
- la conexión del vídeo del avatar
- el reconocimiento de voz con Azure Speech
- la llamada a Azure OpenAI
- el envío de la respuesta al avatar
- el cierre de sesión

---

### `ConfigBox`

Este componente muestra el formulario de configuración inicial.

Permite introducir:

- LiveAvatar API Key
- Avatar ID
- Voice ID
- Azure Speech Key
- región de Azure Speech
- idioma
- Azure OpenAI Endpoint
- Azure OpenAI API Key
- Azure OpenAI Deployment

Este componente se ha separado para que el formulario no esté mezclado con toda la lógica principal de `page.tsx`.

---

### `Avatar`

Este componente contiene los controles principales de la aplicación:

- escribir texto
- enviar texto
- iniciar avatar
- cerrar avatar
- hablar
- parar voz
- abrir configuración

Se comunica con `page.tsx` mediante funciones recibidas por props.

---

## Configuración necesaria

Para probar la aplicación hay que rellenar el formulario inicial con los datos necesarios.

Ejemplo:

```txt
Avatar ID:
dd73ea75-1218-4ef3-92ce-606d5f7fbc0a

Idioma:
es-ES

Región Azure Speech:
westeurope
```

También es necesario introducir:

```txt
LiveAvatar API Key
Voice ID
Azure Speech Key
Azure OpenAI Endpoint
Azure OpenAI API Key
Azure OpenAI Deployment
```

La región de Azure Speech debe coincidir con la región real del recurso de Azure. Si la clave y la región no coinciden, el reconocimiento de voz no funcionará correctamente.

---

## Uso de Sandbox Mode

La aplicación está configurada para funcionar en **Sandbox Mode**:

```ts
is_sandbox: true
```

Esto permite probar la demo sin consumir créditos de producción.

El avatar usado por defecto es Wayne:

```txt
dd73ea75-1218-4ef3-92ce-606d5f7fbc0a
```

Este modo tiene una duración limitada. Por eso puede aparecer en consola un mensaje como:

```txt
MAX_DURATION_REACHED
```

Este mensaje no es un error del frontend. Significa que la sesión ha llegado al tiempo máximo permitido en Sandbox Mode.

---

## Por qué se usa FULL Mode

En este proyecto se utiliza:

```ts
mode: "FULL"
```

Aunque la aplicación usa Azure OpenAI como LLM externo, se mantiene FULL Mode porque permite usar de forma sencilla:

```ts
avatarSession.repeat(reply)
```

Con esto se envía la respuesta al avatar y LiveAvatar se encarga de reproducirla.

En LITE Mode habría que generar el audio con un TTS externo, conectarse mediante LiveKit y enviar eventos por WebSocket. Esa opción es más flexible, pero también más compleja.

Por eso, para esta primera prueba con la herramienta, FULL Mode permite tener una demo funcional con menos código.

---

## Comunicación entre servicios

Primero se crea un token de sesión llamando a LiveAvatar:

```txt
POST https://api.liveavatar.com/v1/sessions/token
```

Después se crea una sesión con:

```ts
new LiveAvatarSession(token, {
  apiUrl: "https://api.liveavatar.com"
})
```

Luego se inicia la sesión:

```ts
await avatarSession.start()
```

Y se conecta el stream al vídeo:

```ts
avatarSession.attach(video)
```

Cuando el usuario escribe o habla, la aplicación manda el texto a Azure OpenAI. La respuesta se envía al avatar con:

```ts
avatarSession.repeat(reply)
```

---

## Reconocimiento de voz

Para reconocer la voz del usuario se utiliza Azure Speech.

La aplicación crea una configuración con:

```ts
SpeechSDK.SpeechConfig.fromSubscription(azureSpeechKey, region)
```

Después se define el idioma:

```ts
speechConfig.speechRecognitionLanguage = language
```

Y se usa el micrófono por defecto:

```ts
SpeechSDK.AudioConfig.fromDefaultMicrophoneInput()
```

Cuando Azure Speech reconoce una frase, se envía automáticamente a Azure OpenAI para generar la respuesta del avatar.

---

## Problemas encontrados

### 1. Métodos del SDK tratados como promesas

Al principio se intentó usar `.then()` con algunos métodos del SDK, como:

```ts
avatarSession.interrupt().then(...)
```

El problema es que algunos métodos como `interrupt()` o `repeat()` no devuelven una promesa.

Eso provocaba errores como:

```txt
Cannot read properties of undefined (reading 'then')
```

La solución fue llamar a esos métodos directamente:

```ts
avatarSession.interrupt()
avatarSession.repeat(reply)
```

Y usar `await` solo en métodos que realmente lo necesitan, como:

```ts
await avatarSession.start()
await avatarSession.stop()
```

---

### 2. El stream del avatar no siempre estaba listo

A veces, al iniciar el avatar, aparecía un mensaje en consola indicando que el stream todavía no estaba listo.

El problema era que se intentaba hacer `attach(video)` demasiado pronto, justo después de iniciar la sesión.

La solución fue añadir una pequeña espera antes de conectar el vídeo:

```ts
setTimeout(() => {
  avatarSession.attach(video)
  video.play()
}, 2000)
```

Esto da tiempo a que el stream esté preparado antes de mostrarlo en pantalla.

---

### 3. Duración limitada en Sandbox Mode

Durante las pruebas aparecía el mensaje:

```txt
MAX_DURATION_REACHED
```

Esto ocurre porque Sandbox Mode tiene una duración limitada por sesión.

La solución fue entenderlo como un comportamiento esperado y usar la aplicación para demos cortas. No se modificó `is_sandbox: true` porque el objetivo era poder probar el proyecto sin consumir créditos.

---

### 4. Limpieza del input después de enviar

Al principio, cuando el usuario enviaba un mensaje, el texto se quedaba en el input.

Esto era incómodo porque había que borrarlo manualmente antes de escribir otro mensaje.

La solución fue limpiar el input cuando la respuesta ya se había enviado al avatar:

```ts
setText("")
```

---

### 5. Cierre correcto de la sesión

Otro problema fue que no bastaba con ocultar el avatar o borrar el vídeo.

Al cerrar la sesión había que:

- detener la escucha si estaba activa
- cerrar la sesión de LiveAvatar
- limpiar el vídeo
- cambiar los estados de la interfaz

La solución fue crear una función `closeSession` que centraliza todo ese proceso.

---

## Diferencia con la versión LITE

La versión FULL es más sencilla porque permite enviar directamente texto al avatar con:

```ts
avatarSession.repeat(reply)
```

En cambio, en LITE Mode hay que:

- generar audio con Azure Speech TTS
- convertirlo a Base64
- conectarse a LiveKit
- abrir un WebSocket
- enviar eventos `agent.speak`

Por eso FULL Mode es más recomendable para una demo rápida y funcional.

---
