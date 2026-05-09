
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisBlueprint } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
const MODEL = "gemini-3-flash-preview";

export const combineSpecs = async (
  projects: { title: string; description: string; features: string[] }[],
  onStatusUpdate: (status: string) => void
): Promise<AnalysisBlueprint> => {
  onStatusUpdate("Merging intelligence from all targets...");

  const prompt = `
    You are an expert system architect. I have analyzed multiple software projects and extracted their features.
    Your task is to COMBINE all these features into a single, massive, unified application.

    Here are the source projects:
    ${projects.map((p, i) => `
      Project ${i+1}: ${p.title}
      Description: ${p.description}
      Features: ${p.features.join(', ')}
    `).join('\n')}

    1. TITLE: Create a name for this merged "Mega-Project".
    2. DESCRIPTION: A summary of what this combined tool does.
    3. FEATURES: List the combined features (deduplicate if necessary, but keep the scope massive).
    4. UI_SPEC: A detailed UI specification for a dashboard or interface that integrates ALL these features. 
       The layout should be complex and feature-rich, capable of handling all the functionality.
       It should be a cohesive design, not just a list of separate widgets.

    Return ONLY valid JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            features: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            uiSpec: { type: Type.STRING }
          },
          required: ["title", "description", "features", "uiSpec"]
        }
      }
    });

    const resultStr = response.text;
    if (!resultStr) throw new Error("No response from AI");
    
    return JSON.parse(resultStr);
  } catch (error) {
    console.error("Gemini Combination Error:", error);
    throw error;
  }
};

export const analyzeUIToJson = async (
  frames: string[], 
  onStatusUpdate: (status: string) => void
): Promise<AnalysisBlueprint> => {
  onStatusUpdate("Initializing AI model...");
  
  const prompt = `
    Analyze this demo video meticulously. It shows a software tool, widget, or application.
    Your task is to extract a detailed UI specification to recreate it later.

    1. TITLE: Create a catchy name for this 'hacked' project.
    2. DESCRIPTION: A short, 1-sentence summary of the tech/ui.
    3. FEATURES: List 3-5 key features identified.
    4. UI_SPEC: A detailed, implementation-ready description of layout, colors, typography, spacing, components,
       animations, and interactions. Do not include HTML. Be specific enough that another model can build the UI.

    Return ONLY valid JSON.
  `;

  const imageParts = frames.map(base64 => ({
    inlineData: {
      data: base64.split(',')[1],
      mimeType: "image/jpeg"
    }
  }));

  try {
    onStatusUpdate("Analyzing visual elements...");
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: {
        parts: [
          { text: prompt },
          ...imageParts
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            features: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            uiSpec: { type: Type.STRING }
          },
          required: ["title", "description", "features", "uiSpec"]
        }
      }
    });

    const resultStr = response.text;
    if (!resultStr) throw new Error("No response from AI");
    
    return JSON.parse(resultStr);
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};

export const generateHtmlFromJson = async (
  analysis: AnalysisBlueprint,
  onStatusUpdate: (status: string) => void
): Promise<string> => {
  onStatusUpdate("Generating HTML from JSON...");

  const prompt = `
    Use the following JSON UI specification to build a SINGLE, self-contained functional HTML file.

    You can and should use the following tools if needed to replicate any features:

    Text generation or audio or video understanding: gemini-3-pro-preview (const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
const MODEL = "gemini-3-pro-preview";)
    Image generation or editing: gemini-2.5-flash-image
    Image segmentation: Tranformers.js (const segmenter = await pipeline('image-segmentation', 'Xenova/detr-resnet-50-panoptic');
const url = 'https://huggingface.co/datasets/Xenova/transformers.js-docs/resolve/main/cats.jpg';
const output = await segmenter(url);
// [
//   { label: 'remote', score: 0.9984649419784546, mask: RawImage { ... } },
//   { label: 'cat', score: 0.9994316101074219, mask: RawImage { ... } }
// ])

    Requirements:
    - Output ONLY the HTML string starting with <!DOCTYPE html>.
    - Include <script src="https://cdn.tailwindcss.com"></script>.
    - Use Tailwind CSS and Vanilla JS only.
    - Match the design, layout, spacing, colors, typography, and animations from the UI_SPEC.
    - Expand logic to be "production-ready" (e.g., if it's a list, add more items; if it's a calculator, make it work).

    UI_SPEC_JSON:
    ${JSON.stringify(analysis)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [{ text: prompt }],
      config: {
        responseMimeType: "text/plain"
      }
    });

    const resultStr = response.text;
    if (!resultStr) throw new Error("No HTML response from AI");

    return resultStr.trim();
  } catch (error) {
    console.error("Gemini HTML Generation Error:", error);
    throw error;
  }
};
