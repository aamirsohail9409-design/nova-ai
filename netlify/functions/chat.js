
exports.handler = async (event) => {
if (event.httpMethod !== "POST") {
return {
statusCode: 405,
body: JSON.stringify({ error: "Method not allowed" })
};
}

try {
const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("API key not configured");
}

const { message } = JSON.parse(event.body || "{}");

if (!message || typeof message !== "string") {
  return {
    statusCode: 400,
    body: JSON.stringify({ error: "Message is required" })
  };
}

const response = await fetch(
  "https://generativelanguage.googleapis.com/v1beta/interactions",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey
    },
    body: JSON.stringify({
      model: "gemini-3.8-flash",
      input: message.slice(0, 4000),
      store: false
    })
  }
);

const data = await response.json();

if (!response.ok) {
  console.error("Gemini API error:", data);
  throw new Error("Gemini API request failed");
}

const reply = (data.steps || [])
  .filter(step => step.type === "model_output")
  .flatMap(step => step.content || [])
  .filter(item => item.type === "text")
  .map(item => item.text)
  .join("\n");

if (!reply) {
  throw new Error("Empty AI response");
}

return {
  statusCode: 200,
  body: JSON.stringify({ reply })
};

} catch (error) {
console.error("NEO ERROR:", error);

return {
  statusCode: 500,
  body: JSON.stringify({
    error: "AI response failed. Please try again."
  })
};

}
};
    if (!apiKey) {
      throw new Error("API key not configured");
    }

    const { message } = JSON.parse(event.body || "{}");

    if (!message || typeof message !== "string") {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Message is required" })
      };
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/interactions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          model: "gemini-3.8-flash",
          input: message.slice(0, 4000),
          store: false
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error("Gemini API request failed");
    }

    const reply = (data.steps || [])
      .filter(step => step.type === "model_output")
      .flatMap(step => step.content || [])
      .filter(item => item.type === "text")
      .map(item => item.text)
      .join("\n");

    return {
      statusCode: 200,
      body: JSON.stringify({ reply })
    };

   } catch (error) {
    console.error("NEO ERROR:", error);

    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "AI response failed. Please try again."
      })
    };
  }
};