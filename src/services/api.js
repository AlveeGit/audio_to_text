const uploadFile = async (file) => {
  if (!file || file.type !== "audio/mpeg") {
    throw new Error("Please select a valid MP3 file.");
  }

  // Create FormData and append the file
  const formData = new FormData();
  formData.append("file", file);

  // Debugging FormData entries
  for (let [key, value] of formData.entries()) {
    console.log(`${key}:`, value); // Logs should display "file: [object File]"
  }

  try {
    const response = await fetch("http://203.161.63.195:8004/audio-to-text/", {
      method: "POST",
      headers: {
        accept: "application/json", // Backend expects this header
      },
      body: formData, // Send the FormData as the request body
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Failed to upload file");
    }

    // Parse and return the JSON response
    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Error uploading file:", error);
    throw error;
  }
};

export default uploadFile;
