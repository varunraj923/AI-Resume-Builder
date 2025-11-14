"use server";

import {
  GoogleGenerativeAI,
  HarmCategory,
  HarmBlockThreshold,
} from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

// List of model names to try (in order of likelihood to work)
const MODEL_NAMES_TO_TRY = [
  "gemini-pro",
  "models/gemini-pro",
  "gemini-1.5-pro",
  "models/gemini-1.5-pro",
  "gemini-1.5-flash",
  "models/gemini-1.5-flash",
];

// Change this to the model that works
const MODEL_NAME = "gemini-pro";

const model = genAI.getGenerativeModel({
  model: MODEL_NAME,
});

const generationConfig = {
  temperature: 1,
  topP: 0.95,
  topK: 64,
  maxOutputTokens: 8192,
  responseMimeType: "application/json",
};

// Test multiple model names to find which one works
export async function findWorkingModel() {
  console.log("🔍 Testing different model names...");
  console.log("API Key exists:", !!process.env.GEMINI_API_KEY);
  
  const results = [];
  
  for (const modelName of MODEL_NAMES_TO_TRY) {
    try {
      console.log(`\n📦 Testing model: ${modelName}`);
      
      const testModel = genAI.getGenerativeModel({
        model: modelName,
      });
      
      const result = await testModel.generateContent("Say 'test successful'");
      const response = await result.response;
      const text = response.text();
      
      console.log(`✅ ${modelName} WORKS!`);
      results.push({
        model: modelName,
        status: "success",
        response: text,
      });
    } catch (error: any) {
      console.log(`❌ ${modelName} failed:`, error.message);
      results.push({
        model: modelName,
        status: "failed",
        error: error.message,
      });
    }
  }
  
  console.log("\n📊 Final Results:", JSON.stringify(results, null, 2));
  return results;
}

async function askGemini(prompt: string) {
  try {
    console.log("🤖 Using model:", MODEL_NAME);
    
    const chatSession = model.startChat({
      generationConfig,
      history: [],
    });

    const result = await chatSession.sendMessage(prompt);
    const responseText = result.response.text();
    
    console.log("✅ Gemini response received");
    return responseText;
  } catch (error: any) {
    console.error("❌ Error in askGemini:", error?.message);
    throw error;
  }
}

export async function generateSummary(jobTitle: string) {
  try {
    console.log("📝 Generating summary for job title:", jobTitle);
    
    const prompt =
      jobTitle && jobTitle !== ""
        ? `Given the job title '${jobTitle}', provide a summary for three experience levels: Senior, Mid Level, and Fresher. Each summary should be 4-5 lines long and include the experience level and the corresponding summary in JSON format. The output should be an array of objects, each containing 'experience_level' and 'summary' fields. Ensure the summaries are tailored to each experience level.`
        : `Create a 3-4 line summary about myself for my resume, emphasizing my personality, social skills, and interests outside of work. The output should be an array of JSON objects and in humanize way, each containing 'experience_level' and 'summary' fields representing Active, Average, and Lazy personality traits. Use example hobbies if needed but do not insert placeholders for me to fill in.`;

    const result = await askGemini(prompt);

    return JSON.parse(result);
  } catch (error: any) {
    console.error("❌ Error in generateSummary:", error?.message);
    throw error;
  }
}

export async function generateEducationDescription(educationInfo: string) {
  try {
    console.log("🎓 Generating education description for:", educationInfo);
    
    const prompt = `Based on my education at ${educationInfo}, provide personal descriptions for three levels of curriculum activities: High Activity, Medium Activity, and Low Activity. Each description should be 4-5 lines long and written from my perspective, reflecting on past experiences. The output should be an array of JSON objects, each containing 'activity_level' and 'description' fields. Please include a subtle hint about my good (but not the best) results.`;

    const result = await askGemini(prompt);

    return JSON.parse(result);
  } catch (error: any) {
    console.error("❌ Error in generateEducationDescription:", error?.message);
    throw error;
  }
}

export async function generateExperienceDescription(experienceInfo: string) {
  try {
    console.log("💼 Generating experience description for:", experienceInfo);
    
    const prompt = `Given that I have experience working as ${experienceInfo}, provide a summary of three levels of activities I performed in that position, preferably as a list must be in point 4-5: High Activity, Medium Activity, and Low Activity. Each summary should be 4-5 lines long and written from my perspective, reflecting on my past experiences in that workplace. The output should be an array of JSON objects, each containing 'activity_level' and 'description' fields. Format the descriptions as HTML bullet points using <ul> and <li> tags to enhance readability. Use example work samples if needed, but do not insert placeholders for me to fill in.`;

    const result = await askGemini(prompt);

    return JSON.parse(result);
  } catch (error: any) {
    console.error("❌ Error in generateExperienceDescription:", error?.message);
    throw error;
  }
}

// Quick test function
export async function testGeminiConnection() {
  try {
    console.log("🧪 Testing Gemini connection...");
    console.log("Using model:", MODEL_NAME);
    
    const testPrompt = "Return a JSON object with a single field 'status' set to 'success'";
    const result = await askGemini(testPrompt);
    
    console.log("✅ Gemini connection test successful");
    return { success: true, result: JSON.parse(result) };
  } catch (error: any) {
    console.error("❌ Gemini connection test failed:", error?.message);
    return { success: false, error: String(error) };
  }
}