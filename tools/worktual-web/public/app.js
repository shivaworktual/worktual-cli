const form = document.getElementById("taskForm");
const folderInput = document.getElementById("folder");
const cliInput = document.getElementById("cliBinary");
const promptInput = document.getElementById("prompt");
const statusText = document.getElementById("statusText");
const outputText = document.getElementById("outputText");
const runState = document.getElementById("runState");
const runButton = document.getElementById("runButton");
const useRepoButton = document.getElementById("useRepoButton");
const clearButton = document.getElementById("clearButton");

let defaultFolder = "";

function setOutput(value) {
  outputText.textContent = value || "";
}

function appendOutput(value) {
  outputText.textContent = `${outputText.textContent}${value}`;
  outputText.scrollTop = outputText.scrollHeight;
}

async function loadStatus() {
  const response = await fetch("/api/status");
  const status = await response.json();
  defaultFolder = status.defaultFolder;
  folderInput.value = status.defaultFolder;
  cliInput.value = status.defaultCli;
  statusText.textContent = `Backend ready on localhost`;
}

useRepoButton.addEventListener("click", () => {
  folderInput.value = defaultFolder;
});

clearButton.addEventListener("click", () => {
  setOutput("");
  runState.textContent = "Idle";
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const folder = folderInput.value.trim();
  const cliBinary = cliInput.value.trim();
  const prompt = promptInput.value.trim();

  if (!folder || !prompt) {
    return;
  }

  runButton.disabled = true;
  runState.textContent = "Running";
  setOutput(`Folder: ${folder}\nCLI: ${cliBinary || "worktual-cli"}\n\n`);

  try {
    const response = await fetch("/api/run", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ folder, cliBinary, prompt }),
    });
    const result = await response.json();

    if (result.stdout) {
      appendOutput(`STDOUT\n${result.stdout}\n`);
    }
    if (result.stderr) {
      appendOutput(`STDERR\n${result.stderr}\n`);
    }
    if (result.error) {
      appendOutput(`ERROR\n${result.error}\n`);
    }

    runState.textContent = result.ok ? "Complete" : "Failed";
    appendOutput(`\nExit: ${result.code ?? "not started"} | ${result.durationMs ?? 0} ms\n`);
  } catch (error) {
    runState.textContent = "Failed";
    appendOutput(`ERROR\n${error instanceof Error ? error.message : String(error)}\n`);
  } finally {
    runButton.disabled = false;
  }
});

loadStatus().catch((error) => {
  statusText.textContent = "Backend status failed";
  statusText.classList.add("error");
  setOutput(error instanceof Error ? error.message : String(error));
});
