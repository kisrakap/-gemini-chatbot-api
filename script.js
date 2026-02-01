document.addEventListener("DOMContentLoaded", () => {
  const chatForm = document.getElementById("chat-form");
  const userInput = document.getElementById("user-input");
  const chatBox = document.getElementById("chat-box");

  // Helper function to append messages to the chat box
  const appendMessage = (sender, text, isTemporary = false) => {
    const messageElement = document.createElement("div");
    messageElement.classList.add("message", sender);
    messageElement.textContent = text;
    chatBox.appendChild(messageElement);
    chatBox.scrollTop = chatBox.scrollHeight; // Auto-scroll to the bottom
    return messageElement; // Return the element for potential updates
  };

  // Helper function to update a temporary message
  const updateMessage = (messageElement, newText) => {
    if (messageElement) {
      messageElement.textContent = newText;
      chatBox.scrollTop = chatBox.scrollHeight;
    }
  };

  chatForm.addEventListener("submit", async (event) => {
    event.preventDefault(); // Prevent default form submission

    const userMessage = userInput.value.trim();
    if (!userMessage) return;

    // 1. Add the user's message to the chat box.
    appendMessage("user", userMessage);
    userInput.value = ""; // Clear the input field

    // 2. Show a temporary "Thinking..." bot message.
    const thinkingMessageElement = appendMessage("bot", "Gemini is thinking...", true);

    try {
      // 3. Send the user's message as a POST request to /api/chat.
      const response = await fetch("http://127.0.0.1:3000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          conversation: [{ role: "user", text: userMessage }],
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      // 4. When the response arrives, replace the "Thinking..." message with the AI's reply.
      if (data && data.result) {
        updateMessage(thinkingMessageElement, data.result);
      } else {
        // If no result is received, show "Sorry, no response received."
        updateMessage(thinkingMessageElement, "Sorry, no response received.");
      }
    } catch (error) {
      console.error("Failed to fetch AI response:", error);
      // If an error occurs, show "Failed to get response from server."
      updateMessage(
        thinkingMessageElement,
        "Failed to get response from server.",
      );
    }
  });
});
