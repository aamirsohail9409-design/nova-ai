exports.handler = async (event) => {
const headers = {
"Content-Type": "application/json",
"Access-Control-Allow-Origin": "*",
"Access-Control-Allow-Headers": "Content-Type",
"Access-Control-Allow-Methods": "POST, OPTIONS"
};

const send = (statusCode, data) => ({
statusCode,
headers,
body: JSON.stringify(data)
});

if (event.httpMethod === "OPTIONS") {
return send(200, {});
}

if (event.httpMethod !== "POST") {
return send(405, { error: "Method not allowed" });
}

try {
const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.error("GEMINI_API_KEY is missing");
  return send(500, { error: "Server API key is not configured." });
}

let body;

try {
  body = JSON.parse(event.body || "{}");
} catch {
  return send(400, { error: "Invalid JSON request." });
}

const message = body.message;

if (typeof message !== "string" || !message.trim()) {
  return send(400, { error: "Please enter a message." });
}

const response = await fetch(
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey
    },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [
            { text: message.trim().slice(0, 4000) }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 2048
      }
    })
  }
);

const data = await response.json();

if (!response.ok) {
  console.error("Gemini API error:", response.status, data);
  return send(502, {
    error: "Gemini AI request failed. Check API access and configuration."
  });
}

const reply = data.candidates?.[0]?.content?.parts
  ?.map(part => part.text || "")
  .join("")
  .trim();

if (!reply) {
  console.error("Empty Gemini response:", data);
  return send(502, { error: "AI returned an empty response." });
}

return send(200, { reply });

} catch (error) {
console.error("NEO ERROR:", error);

return send(500, {
  error: "AI response failed. Please try again."
});

}
};
