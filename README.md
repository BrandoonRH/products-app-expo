# 📦 ProductsApp

Proyecto final del curso de **React Native con Expo** impartido por el profesor **Fernando Herrera**.

Aplicación móvil para la gestión de productos, con soporte para carga de imágenes desde la cámara o la galería del dispositivo.

---

## 🚀 Tech Stack

| Herramienta                                                                    | Uso                                                      |
| ------------------------------------------------------------------------------ | -------------------------------------------------------- |
| [Expo](https://expo.dev/)                                                      | Framework base para React Native                         |
| [React Native](https://reactnative.dev/)                                       | UI nativa multiplataforma                                |
| [TanStack Query](https://tanstack.com/query)                                   | Fetching, caché y sincronización de datos del servidor   |
| [Zustand](https://zustand-demo.pmnd.rs/)                                       | Estado global del cliente (imágenes seleccionadas, etc.) |
| [Expo Camera](https://docs.expo.dev/versions/latest/sdk/camera/)               | Visor de cámara con UI personalizada                     |
| [Expo Image Picker](https://docs.expo.dev/versions/latest/sdk/imagepicker/)    | Selector nativo de imágenes de la galería                |
| [Expo Media Library](https://docs.expo.dev/versions/latest/sdk/media-library/) | Guardado de fotos en la galería del dispositivo          |
| [Expo Router](https://docs.expo.dev/router/introduction/)                      | Navegación basada en sistema de archivos                 |
| [Bun](https://bun.sh/)                                                         | Runtime y gestor de paquetes                             |

---

## 📋 Requisitos previos

- [Bun](https://bun.sh/) instalado globalmente
- [Expo Go](https://expo.dev/go) en tu dispositivo físico **o** un emulador Android/iOS
- Node.js 18+

---

## ⚙️ Instalación y uso

```bash
# Clonar el repositorio
git clone <url-del-repo>
cd ProductsApp

# Instalar dependencias con bun
bun install

# Iniciar el servidor de desarrollo
bun run start

# Iniciar directamente en Android
bun run android

# Iniciar directamente en iOS
bun run ios
```

---

## 📁 Estructura del proyecto

```
ProductsApp/
├── app/                        # Rutas de Expo Router
│   ├── (tabs)/                 # Navegación por tabs
│   └── _layout.tsx             # Layout raíz
├── presentation/
│   ├── store/                  # Stores de Zustand
│   │   └── useCameraStore.ts   # Estado global de imágenes seleccionadas
│   └── theme/                  # Componentes y hooks de theming
├── assets/                     # Imágenes y fuentes estáticas
└── README.md
```

---

## 📷 Funcionalidades principales

- **Listado de productos** con datos del servidor vía TanStack Query
- **Creación y edición de productos** con formulario
- **Carga de imágenes** desde la cámara o galería del dispositivo
- **Carrusel de imágenes** por producto
- **Persistencia de sesión** y sincronización con backend

---

## 🗒️ Notas de desarrollo

> **Expo Go en Android** — `expo-media-library` muestra un warning sobre permisos de audio al correr en Expo Go. Esto es una limitación conocida del cliente y desaparece al generar un [development build](https://docs.expo.dev/develop/development-builds/create-a-build/).

> **`<CameraView>` no acepta hijos directos** — Los botones superpuestos sobre el visor deben ser hermanos del componente `<CameraView>`, no hijos, usando `position: absolute`.

---

## 👨‍🏫 Créditos

Curso **React Native: Aplicaciones nativas con Expo** por [Fernando Herrera](https://fernando-herrera.com/).
