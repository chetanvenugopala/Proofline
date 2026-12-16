# Optional Google login and sync

Proofline remains usable without an account. PDFs stay on the device and are never written to Firebase Storage.

To enable cloud features, create a Firebase project, enable Google sign-in and Firestore, add the Firebase web configuration as `VITE_FIREBASE_*` environment variables, and deploy `firebase/firestore.rules`. Add the Firebase client only behind a feature flag after testing with the emulator. Migration must be explicit and copy only saved text/results, never PDF bytes.
