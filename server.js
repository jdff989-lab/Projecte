import express from "express";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
const PORT = 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

app.use(express.json());
app.use(express.static(__dirname));

app.post("/api/plan", async (req, res) => {
  try {
    const { nombre, edad, peso, altura, sexo, objetivo, nivel, dias } = req.body;

    if (!edad || !peso || !altura || !sexo || !objetivo || !nivel || !dias) {
      return res.status(400).json({ error: "Faltan datos obligatorios." });
    }

const prompt = `
Actúa como un entrenador personal profesional y nutricionista.

Tu objetivo es generar un plan COMPLETO, DETALLADO y útil para el usuario.
El plan debe parecer escrito por un entrenador profesional, no por una IA genérica.
Datos del usuario:
- Nombre: ${nombre || "Usuario"}
- Edad: ${edad}
- Peso: ${peso} kg
- Altura: ${altura} cm
- Sexo: ${sexo}
- Objetivo: ${objetivo}
- Nivel: ${nivel}
- Días de entrenamiento por semana: ${dias}

REQUISITOS:
- Sé práctico, no genérico
- Usa lenguaje claro pero profesional
- Da ejemplos concretos
- Evita respuestas vagas

Devuelve SOLO JSON válido con esta estructura:

{
  "resumen": "Resumen claro y motivador del plan",
  "planNutricional": [
    "Ejemplo de desayuno concreto",
    "Ejemplo de comida concreta",
    "Ejemplo de cena concreta",
    "Ejemplo de snack",
    "Consejo nutricional específico"
  ],
  "planEntrenamiento": [
    "Día 1: descripción concreta",
    "Día 2: descripción concreta",
    "Día 3: descripción concreta",
    "Día 4: descripción concreta",
    "Consejo de entrenamiento"
  ],
  "recomendaciones": [
    "Consejo específico 1",
    "Consejo específico 2",
    "Consejo específico 3",
    "Consejo específico 4",
    "Consejo específico 5"
  ]
}

MUY IMPORTANTE:
- No uses texto fuera del JSON
- No uses markdown
- No uses frases genéricas tipo “come saludable”
- Da ejemplos reales (comida concreta, ejercicios reales)
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
    });

    let texto = response.text;

    texto = texto
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    let datosIA;

    try {
      datosIA = JSON.parse(texto);
    } catch (error) {
      console.error("Gemini no devolvió JSON válido:");
      console.error(texto);

      return res.status(500).json({
        error: "Gemini no devolvió un JSON válido.",
        raw: texto,
      });
    }

    res.json(datosIA);
  } catch (error) {
    console.error("ERROR COMPLETO DEL SERVIDOR:");
    console.error(error);

    res.status(500).json({
      error: error.message || "Error al generar el plan con Gemini.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});