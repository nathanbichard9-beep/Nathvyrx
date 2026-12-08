# NATHVYRX

Assistant IA local expérimental, conçu comme une application web installable.

## Publication
Le site peut être publié avec GitHub Pages depuis la branche `main`, dossier `/ (root)`.

## Moteur IA
Le prototype utilise **Transformers.js 3.8.1**, **ONNX Runtime Web / WebAssembly (CPU)** et le modèle **Qwen2.5-1.5B-Instruct** au format ONNX quantifié Q8.

- Aucun GPU ni WebGPU n'est requis.
- Le premier lancement nécessite Internet pour télécharger le moteur et les fichiers du modèle (environ 1,8 Go pour le modèle quantifié Q4).
- Les conversations sont générées sur l'appareil après chargement du modèle; aucune API de génération payante n'est utilisée.
- La vitesse et la stabilité sur Android doivent encore être vérifiées sur le téléphone cible.
- L'historique de conversation est stocké localement dans le navigateur.

## Tester
Ouvrir le site publié avec Chrome, appuyer sur **Charger le cerveau IA**, attendre le test de démarrage, puis envoyer un message simple.
