import {
  findWorkingModel,
  testGeminiConnection,
} from "@/lib/actions/gemini.actions";

export default async function TestGeminiPage() {
  let modelResults = [];
  let testResult = null;
  let error = null;

  try {
    // Test different models
    modelResults = await findWorkingModel();

    // Test current selected model
    testResult = await testGeminiConnection();
  } catch (err: any) {
    error = err.message;
  }

  // Find working models
  const workingModels = modelResults.filter((m: any) => m.status === "success");

  return (
    <div className="container mx-auto p-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">Gemini API Test Page</h1>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          <strong>Error:</strong> {error}
        </div>
      )}

      {workingModels.length > 0 && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-6">
          <strong>✅ Found {workingModels.length} working model(s)!</strong>
          <ul className="mt-2 list-disc list-inside">
            {workingModels.map((m: any, i: number) => (
              <li key={i} className="font-mono">
                {m.model}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">
          Current Model Connection Test
        </h2>
        <div className="bg-gray-100 p-4 rounded">
          <pre className="text-sm overflow-x-auto">
            {JSON.stringify(testResult, null, 2)}
          </pre>
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">Model Test Results</h2>
        <div className="space-y-3">
          {modelResults.map((result: any, index: number) => (
            <div
              key={index}
              className={`border p-4 rounded ${
                result.status === "success"
                  ? "bg-green-50 border-green-300"
                  : "bg-red-50 border-red-300"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-mono font-bold text-lg">{result.model}</h3>
                <span
                  className={`px-3 py-1 rounded text-sm font-semibold ${
                    result.status === "success"
                      ? "bg-green-200 text-green-800"
                      : "bg-red-200 text-red-800"
                  }`}
                >
                  {result.status}
                </span>
              </div>

              {result.status === "success" ? (
                <div className="text-sm text-gray-700 mt-2">
                  <strong>Response:</strong> {result.response}
                </div>
              ) : (
                <div className="text-sm text-red-700 mt-2">
                  <strong>Error:</strong> {result.error}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded">
        <h3 className="font-bold mb-2">📋 Instructions:</h3>
        <ol className="list-decimal list-inside space-y-2 text-sm">
          <li>
            Check which models show{" "}
            <span className="font-mono bg-green-200 px-1">success</span> status
            above
          </li>
          <li>
            Open{" "}
            <code className="bg-gray-200 px-1">
              lib/actions/gemini.actions.ts
            </code>
          </li>
          <li>
            Update line 18:{" "}
            <code className="bg-gray-200 px-1">
              const MODEL_NAME = "your-working-model";
            </code>
          </li>
          <li>Use one of the working model names from the green boxes above</li>
          <li>Save the file and restart your dev server</li>
          <li>Test your resume generation features</li>
        </ol>

        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
          <strong>💡 Tip:</strong> If all models fail, check:
          <ul className="list-disc list-inside ml-4 mt-1 text-sm">
            <li>
              Your API key is correct in{" "}
              <code className="bg-gray-200 px-1">.env.local</code>
            </li>
            <li>The API key has billing enabled on Google AI Studio</li>
            <li>You're in a supported region for Gemini API</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
