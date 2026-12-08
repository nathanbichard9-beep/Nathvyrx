import { pipeline, env } from "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1";

let generator = null;
let loading = false;
env.backends.onnx.wasm.numThreads = 1;
env.useBrowserCache = true;

self.onmessage = async event => {
  const data = event.data || {};
  if (data.type === "load") {
    if (generator || loading) return;
    loading = true;
    try {
      generator = await pipeline("text-generation", "onnx-community/Qwen2.5-0.5B-Instruct", {
        dtype: "q4",
        progress_callback: info => {
          if (!info) return;
          const file = info.file || info.status || "Téléchargement…";
          const percent = typeof info.progress === "number" ? " " + Math.round(info.progress) + "%" : "";
          self.postMessage({type:"progress",text:String(file)+percent});
        }
      });
      const test = await generator([{role:"user",content:"Réponds uniquement par OK."}],{max_new_tokens:4,do_sample:false});
      if (!test?.[0]?.generated_text) throw new Error("Le test de génération a échoué.");
      self.postMessage({type:"ready"});
    } catch (error) {
      generator = null;
      self.postMessage({type:"error",error:error?.message||String(error)});
    } finally { loading = false; }
    return;
  }
  if (data.type === "generate") {
    if (!generator) { self.postMessage({type:"result",error:"Le modèle n'est pas chargé."}); return; }
    try {
      const output = await generator(data.messages || [], {
        max_new_tokens:96,do_sample:false,repetition_penalty:1.05,return_full_text:false
      });
      const generated = output?.[0]?.generated_text;
      let answer = Array.isArray(generated)
        ? [...generated].reverse().find(item => item?.role === "assistant" && typeof item.content === "string")?.content
        : typeof generated === "string" ? generated : generated?.content;
      const lastUser = [...(data.messages || [])].reverse().find(item => item?.role === "user")?.content || "";
      if (typeof answer === "string" && lastUser && answer.trim() === lastUser.trim()) {
        throw new Error("Le modèle a répété le message au lieu de répondre. Réessaie.");
      }
      if (typeof answer !== "string" || !answer.trim()) throw new Error("Réponse vide du modèle.");
      self.postMessage({type:"result",text:answer.trim()});
    } catch(error) {
      self.postMessage({type:"result",error:error?.message||String(error)});
    }
  }
};