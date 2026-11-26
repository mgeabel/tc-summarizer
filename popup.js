const summarizeBtn = document.getElementById("summarizeBtn");
const statusText = document.getElementById("status");
const resultBox = document.getElementById("result");

// This function runs inside the web page, not in the popup.
// It has to be self-contained because Chrome copies it into the page.
function getPageText() {
  // Try the main content area first, fall back to the whole body
  const main = document.querySelector("main, article, [role='main']");
  const text = (main || document.body).innerText;

  return {
    title: document.title,
    text: text.replace(/\s+/g, " ").trim()
  };
}

summarizeBtn.addEventListener("click", async () => {
  statusText.textContent = "Reading page...";
  resultBox.hidden = true;

  // Get the tab the user is looking at
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  try {
    // Run getPageText() inside that tab and get back what it returns
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: getPageText
    });

    const page = results[0].result;

    if (!page.text) {
      statusText.textContent = "No text found on this page.";
      return;
    }

    document.getElementById("pageTitle").textContent = page.title;
    document.getElementById("wordCount").textContent = page.text.split(" ").length;
    document.getElementById("preview").textContent = page.text.slice(0, 500) + "...";

    statusText.textContent = "";
    resultBox.hidden = false;
  } catch (err) {
    // Chrome blocks scripts on pages like chrome:// and the Web Store
    statusText.textContent = "Can't read this page. Try it on a normal website.";
    console.error(err);
  }
});
