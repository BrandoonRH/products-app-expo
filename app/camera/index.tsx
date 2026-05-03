import { useRef, useState } from "react";
import {
  Alert,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

import { CameraType, CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import * as MediaLibrary from "expo-media-library";

import { useCameraStore } from "@/presentation/store/useCameraStore";
import { ThemedText } from "@/presentation/theme/components/themed-text";
import { useThemeColor } from "@/presentation/theme/hooks/use-theme-color";

export default function CameraScreen() {
  const { addSelectedImage } = useCameraStore(); // Zustand: agrega URIs al store global

  const [facing, setFacing] = useState<CameraType>("back"); // Cámara trasera por defecto
  const [cameraPermission, requestCameraPermission] = useCameraPermissions(); // Hook de expo-camera para permisos
  const [mediaPermission, requestMediaPermission] =
    MediaLibrary.usePermissions(); // Hook de expo-media-library para permisos

  const [selectedImage, setSelectedImage] = useState<string>(); // URI de la foto recién tomada (preview)

  const cameraRef = useRef<CameraView>(null); // Referencia directa al componente CameraView para llamar takePictureAsync

  // Solicita permiso de cámara y galería secuencialmente.
  // Se llama solo cuando los permisos aún no han sido concedidos.
  const onRequestPermissions = async () => {
    try {
      const { status: cameraPermissionStatus } =
        await requestCameraPermission();
      if (cameraPermissionStatus !== "granted") {
        Alert.alert(
          "Lo siento",
          "Necesitamos permiso a la cámara para tomar fotos",
        );
        return;
      }

      const { status: mediaPermissionStatus } = await requestMediaPermission();
      if (mediaPermissionStatus !== "granted") {
        Alert.alert(
          "Lo siento",
          "Necesitamos permiso a la galería para guardar las imágenes",
        );
        return;
      }
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Algo salio mal con los permisos");
    }
  };

  // Mientras los permisos se están evaluando, muestra pantalla vacía
  if (!cameraPermission) {
    return <View />;
  }

  // Si no hay permiso, muestra pantalla para solicitarlos
  if (!cameraPermission.granted) {
    return (
      <View
        style={{
          ...styles.container,
          marginHorizontal: 30,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text style={styles.message}>
          Necesitamos permiso para usar la cámara y la galería
        </Text>
        <TouchableOpacity onPress={onRequestPermissions}>
          <ThemedText type="subtitle">Solicitar permiso</ThemedText>
        </TouchableOpacity>
      </View>
    );
  }

  // Toma una foto con la cámara y guarda el URI en estado local para mostrar preview
  const onShutterButtonPress = async () => {
    if (!cameraRef.current) return;

    const picture = await cameraRef.current.takePictureAsync({
      quality: 0.7, // 0.0 = mínima calidad, 1.0 = máxima calidad
    });

    if (!picture?.uri) return;

    setSelectedImage(picture.uri); // Activa el modo preview de la foto tomada
  };

  // Cancela y regresa a la pantalla anterior (Expo Router)
  const onReturnCancel = () => {
    router.dismiss();
  };

  // Acepta la foto: la guarda en la galería del dispositivo y la agrega al store
  const onPictureAccepted = async () => {
    if (!selectedImage) return;

    await MediaLibrary.createAssetAsync(selectedImage); // Guarda la foto en la galería del dispositivo
    addSelectedImage(selectedImage); // Agrega el URI al store de Zustand

    router.dismiss();
  };

  // Descarta el preview y vuelve al modo cámara para retomar la foto
  const onRetakePhoto = () => {
    setSelectedImage(undefined);
  };

  // Abre el selector de imágenes nativo del dispositivo y permite selección múltiple
  const onPickImages = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.5, // Compresión media para no sobrecargar la red al subir
      aspect: [4, 3], // Proporción sugerida (solo aplica si allowsEditing: true)
      allowsMultipleSelection: true,
      selectionLimit: 5, // Máximo 5 imágenes a la vez
    });

    if (result.canceled) return;

    // Agrega cada imagen seleccionada al store de Zustand
    result.assets.forEach((asset) => {
      addSelectedImage(asset.uri);
    });

    router.dismiss();
  };

  // Alterna entre cámara trasera y frontal
  function toggleCameraFacing() {
    setFacing((current) => (current === "back" ? "front" : "back"));
  }

  // ── MODO PREVIEW ──────────────────────────────────────────
  // Cuando hay una foto tomada, muestra preview con opciones de confirmar o retomar
  if (selectedImage) {
    return (
      <View style={styles.container}>
        <Image source={{ uri: selectedImage }} style={styles.camera} />
        <ConfirmImageButton onPress={onPictureAccepted} />
        <RetakeImageButton onPress={onRetakePhoto} />
        <ReturnCancelButton onPress={onReturnCancel} />
      </View>
    );
  }

  // ── MODO CÁMARA ───────────────────────────────────────────
  // Vista principal con visor de cámara y controles superpuestos.
  // FIX: Los botones deben estar FUERA de <CameraView> usando posición absoluta
  // dentro de un View contenedor, no como hijos directos de CameraView.
  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={styles.camera} facing={facing} />
      {/* Botones superpuestos sobre la cámara con position: absolute */}
      <ShutterButton onPress={onShutterButtonPress} />
      <FlipCameraButton onPress={toggleCameraFacing} />
      <GalleryButton onPress={onPickImages} />
      <ReturnCancelButton onPress={onReturnCancel} />
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// COMPONENTES DE UI (botones superpuestos sobre la cámara)
// Todos usan position: absolute para flotar sobre el visor
// ─────────────────────────────────────────────────────────────

// Botón central de disparo. Se posiciona en el centro inferior de la pantalla.
const ShutterButton = ({ onPress = () => {} }) => {
  const dimensions = useWindowDimensions();
  const primaryColor = useThemeColor({}, "primary");

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.shutterButton,
        {
          position: "absolute",
          bottom: 30,
          left: dimensions.width / 2 - 32, // Centrado dinámico según ancho de pantalla
          borderColor: primaryColor,
        },
      ]}
    />
  );
};

// Botón para alternar cámara frontal/trasera. Esquina inferior derecha.
const FlipCameraButton = ({ onPress = () => {} }) => (
  <TouchableOpacity onPress={onPress} style={styles.flipCameraButton}>
    <Ionicons name="camera-reverse-outline" size={30} color="white" />
  </TouchableOpacity>
);

// Botón para abrir la galería de imágenes. Esquina inferior izquierda.
const GalleryButton = ({ onPress = () => {} }) => (
  <TouchableOpacity onPress={onPress} style={styles.galleryButton}>
    <Ionicons name="images-outline" size={30} color="white" />
  </TouchableOpacity>
);

// Botón de regreso/cancelar. Esquina superior izquierda.
const ReturnCancelButton = ({ onPress = () => {} }) => (
  <TouchableOpacity onPress={onPress} style={styles.returnCancelButton}>
    <Ionicons name="arrow-back-outline" size={30} color="white" />
  </TouchableOpacity>
);

// Botón de confirmación en el preview. Misma posición que ShutterButton + ícono de check.
const ConfirmImageButton = ({ onPress = () => {} }) => {
  const dimensions = useWindowDimensions();
  const primaryColor = useThemeColor({}, "primary");

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.shutterButton,
        {
          position: "absolute",
          bottom: 30,
          left: dimensions.width / 2 - 32,
          borderColor: primaryColor,
        },
      ]}
    >
      <Ionicons name="checkmark-outline" size={30} color={primaryColor} />
    </TouchableOpacity>
  );
};

// Botón para descartar el preview y volver a la cámara. Misma posición que FlipCameraButton.
const RetakeImageButton = ({ onPress = () => {} }) => (
  <TouchableOpacity onPress={onPress} style={styles.flipCameraButton}>
    <Ionicons name="close-outline" size={30} color="white" />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
  },
  message: {
    textAlign: "center",
    paddingBottom: 10,
  },
  camera: {
    flex: 1, // Ocupa todo el espacio disponible del contenedor
  },
  buttonContainer: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "transparent",
    margin: 64,
  },
  button: {
    flex: 1,
    alignSelf: "flex-end",
    alignItems: "center",
  },
  text: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
  },
  shutterButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "white",
    borderWidth: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  flipCameraButton: {
    width: 50,
    height: 50,
    borderRadius: 32,
    backgroundColor: "#17202A",
    position: "absolute",
    bottom: 40,
    right: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  galleryButton: {
    width: 50,
    height: 50,
    borderRadius: 32,
    backgroundColor: "#17202A",
    position: "absolute",
    bottom: 40,
    left: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  returnCancelButton: {
    width: 50,
    height: 50,
    borderRadius: 32,
    backgroundColor: "#17202A",
    position: "absolute",
    top: 40,
    left: 32,
    justifyContent: "center",
    alignItems: "center",
  },
});

/*
 * ═══════════════════════════════════════════════════════════════
 * REFERENCIA DE PAQUETES EXPO USADOS EN ESTE COMPONENTE
 * ═══════════════════════════════════════════════════════════════
 *
 * ── expo-camera ──────────────────────────────────────────────
 * Propósito: Renderiza el visor de la cámara y permite tomar fotos/video.
 *
 * Componentes clave:
 *   <CameraView>        Visor de cámara. Solo funciona en dispositivo físico.
 *                       NO soporta hijos directos (usa position:absolute afuera).
 *                       Props: facing ("back"|"front"), ref para takePictureAsync.
 *
 * Hooks:
 *   useCameraPermissions()  Devuelve [permissionObject, requestFn].
 *                           permissionObject.granted: boolean con estado actual.
 *
 * Métodos (vía ref):
 *   cameraRef.current.takePictureAsync({ quality: 0-1 })
 *     → Retorna: { uri, width, height, format }
 *
 * Configuración en app.json:
 *   ["expo-camera", { "cameraPermission": "Texto para el diálogo de permiso" }]
 *
 * Limitación: Solo funciona en dispositivo físico, no en simulador.
 *
 *
 * ── expo-media-library ───────────────────────────────────────
 * Propósito: Acceder y guardar archivos en la galería/biblioteca de medios del dispositivo.
 *
 * Hooks:
 *   MediaLibrary.usePermissions()  Igual patrón que useCameraPermissions.
 *
 * Funciones clave:
 *   MediaLibrary.createAssetAsync(uri)
 *     → Guarda un archivo (foto/video) en la galería del dispositivo.
 *     → Retorna el Asset creado con id, filename, uri, mediaType, etc.
 *
 *   MediaLibrary.getAssetsAsync({ mediaType, first, after })
 *     → Lista activos de la galería (útil para construir un picker propio).
 *
 * Configuración en app.json:
 *   ["expo-media-library", {
 *     "photosPermission": "...",
 *     "savePhotosPermission": "...",
 *     "isAccessMediaLocationEnabled": true  // para leer metadatos GPS de fotos
 *   }]
 *
 * Limitación en Expo Go (Android): No tiene acceso completo por restricciones
 * de permisos de Android. Requiere development build para funcionalidad completa.
 *
 * ERROR COMÚN: Si el plugin agrega RECORD_AUDIO por defecto y no lo declaras
 * en AndroidManifest, obtendrás: "You have requested the AUDIO permission,
 * but it is not declared in AndroidManifest". Solución: hacer un build propio
 * con el app.json correctamente configurado.
 *
 *
 * ── expo-image-picker ────────────────────────────────────────
 * Propósito: Abre el selector de imágenes/video NATIVO del sistema operativo.
 *            No requiere construir UI propia para explorar la galería.
 *
 * Funciones clave:
 *   ImagePicker.launchImageLibraryAsync(options)
 *     → Abre el picker nativo de fotos.
 *     → Retorna: { canceled: boolean, assets: Asset[] }
 *     → Cada asset: { uri, width, height, type, fileName, fileSize }
 *
 *   ImagePicker.launchCameraAsync(options)
 *     → Alternativa a expo-camera para casos simples (sin UI personalizada).
 *     → Más sencillo pero menos control sobre la UI del visor.
 *
 * Opciones relevantes:
 *   mediaTypes: "Images" | "Videos" | "All"
 *   allowsMultipleSelection: boolean  (hasta selectionLimit archivos)
 *   quality: 0.0 - 1.0               (compresión JPEG)
 *   allowsEditing: boolean            (muestra recortador nativo, solo 1 imagen)
 *   aspect: [w, h]                    (proporción del recorte si allowsEditing)
 *
 * NO necesita permisos explícitos en iOS 14+ (usa el picker del sistema).
 * En Android sí puede necesitar READ_MEDIA_IMAGES dependiendo de la versión.
 *
 *
 * ── Cuándo usar cada uno ─────────────────────────────────────
 *
 *  Necesito...                          │ Usar
 *  ─────────────────────────────────────┼──────────────────────
 *  Visor de cámara personalizado        │ expo-camera
 *  Solo tomar foto sin UI propia        │ expo-image-picker (launchCameraAsync)
 *  Seleccionar fotos de la galería      │ expo-image-picker (launchLibraryAsync)
 *  Guardar foto en la galería           │ expo-media-library (createAssetAsync)
 *  Listar fotos de la galería           │ expo-media-library (getAssetsAsync)
 *  ─────────────────────────────────────┴──────────────────────
 *
 * ═══════════════════════════════════════════════════════════════
 */
