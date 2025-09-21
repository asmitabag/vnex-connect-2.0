// src/lib/face.ts

// ✅ Use smaller TFJS packages (installed via Option A):
//    pnpm i @tensorflow/tfjs-core @tensorflow/tfjs-converter @tensorflow/tfjs-backend-webgl face-api.js

// Register TFJS pieces + WebGL backend first
import "@tensorflow/tfjs-core";
import "@tensorflow/tfjs-converter";
import "@tensorflow/tfjs-backend-webgl";

import * as faceapi from "face-api.js";

let loaded = false;

/**
 * Load face-api models (served from /public/models) and ensure WebGL backend.
 * Place these files in public/models:
 *  - tiny_face_detector_model-weights_manifest.json
 *  - tiny_face_detector_model-shard1
 *  - face_landmark_68_model-weights_manifest.json
 *  - face_landmark_68_model-shard1
 *  - face_recognition_model-weights_manifest.json
 *  - face_recognition_model-shard1
 */
export async function loadModels() {
  if (loaded) return;

  // Ensure TFJS uses the WebGL backend (fastest in browsers)
  // @ts-ignore - tf is exposed globally by the TFJS packages above
  await (globalThis as any).tf.setBackend("webgl");
  // Optional but good practice: wait for backend to be ready
  // @ts-ignore
  await (globalThis as any).tf.ready?.();

  const URL = "/models";
  await Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri(URL),
    faceapi.nets.faceLandmark68Net.loadFromUri(URL),
    faceapi.nets.faceRecognitionNet.loadFromUri(URL),
  ]);

  loaded = true;
}

/**
 * Grab a single face descriptor (128-d vector) from a <video> element.
 * Returns null if no face is detected.
 */
export async function videoDescriptor(video: HTMLVideoElement) {
  const detection = await faceapi
    .detectSingleFace(
      video,
      new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 })
    )
    .withFaceLandmarks()
    .withFaceDescriptor();

  return detection?.descriptor ?? null;
}

/**
 * Cosine similarity between two numeric vectors (higher = more similar).
 * For our descriptors, ~0.55+ is a reasonable pass threshold to start with.
 */
export function cosine(a: number[], b: number[]) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom === 0 ? 0 : dot / denom;
}
