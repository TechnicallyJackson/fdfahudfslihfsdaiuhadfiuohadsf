const simulation = document.body.dataset.simulation;

if (simulation === "sorting") setupSorting();
if (simulation === "binary") setupBinary();
if (simulation === "logic") setupLogic();
if (simulation === "sound") setupSound();
if (simulation === "css") setupCss();

function setupSorting() {
  const chart = document.querySelector("#sort-chart");
  const algorithm = document.querySelector("#sort-algorithm");
  const sizeInput = document.querySelector("#sort-size");
  const speedInput = document.querySelector("#sort-speed");
  const playButton = document.querySelector("#sort-play");
  const stepButton = document.querySelector("#sort-step");
  const resetButton = document.querySelector("#sort-reset");
  const status = document.querySelector("#sort-status");
  const explanation = document.querySelector("#sort-explanation");
  const comparisonsOutput = document.querySelector("#sort-comparisons");
  const writesOutput = document.querySelector("#sort-writes");
  const stepCountOutput = document.querySelector("#sort-step-count");
  const speedLabels = ["Slow", "Leisurely", "Medium", "Fast", "Very fast"];
  let originalValues = [];
  let frames = [];
  let frameIndex = 0;
  let isPlaying = false;
  let playbackToken = 0;

  function makeFrames(input, name) {
    const values = [...input];
    const frames = [];
    let comparisons = 0;
    let writes = 0;

    function record(comparing, writing, sorted, message) {
      frames.push({
        values: [...values],
        comparing: [...comparing],
        writing: [...writing],
        sorted: [...sorted],
        comparisons,
        writes,
        message,
      });
    }

    record([], [], [], "Ready. Press Play or Step to begin.");

    if (name === "bubble") {
      const sorted = new Set();
      for (let end = values.length - 1; end > 0; end -= 1) {
        let changed = false;
        for (let index = 0; index < end; index += 1) {
          comparisons += 1;
          record([index, index + 1], [], [...sorted], `Compare ${values[index]} and ${values[index + 1]}.`);
          if (values[index] > values[index + 1]) {
            [values[index], values[index + 1]] = [values[index + 1], values[index]];
            writes += 2;
            changed = true;
            record([], [index, index + 1], [...sorted], "Swap them: the larger value moves right.");
          }
        }
        sorted.add(end);
        record([], [], [...sorted], `${values[end]} is now in its final position.`);
        if (!changed) break;
      }
    } else if (name === "insertion") {
      const sorted = new Set();
      for (let index = 1; index < values.length; index += 1) {
        const key = values[index];
        let position = index - 1;
        while (position >= 0) {
          comparisons += 1;
          record([position, position + 1], [], [...sorted], `Compare ${values[position]} with ${key}.`);
          if (values[position] <= key) break;
          values[position + 1] = values[position];
          writes += 1;
          record([], [position, position + 1], [...sorted], "Shift the larger value one place to the right.");
          position -= 1;
        }
        values[position + 1] = key;
        writes += 1;
        for (let sortedIndex = 0; sortedIndex <= index; sortedIndex += 1) {
          sorted.add(sortedIndex);
        }
        record([], [position + 1], [...sorted], `Insert ${key} into its correct place in the sorted section.`);
      }
    } else {
      function mergeRange(start, middle, end) {
        const left = values.slice(start, middle);
        const right = values.slice(middle, end);
        let leftIndex = 0;
        let rightIndex = 0;
        let target = start;

        while (leftIndex < left.length && rightIndex < right.length) {
          comparisons += 1;
          record(
            [start + leftIndex, middle + rightIndex],
            [],
            [],
            `Compare ${left[leftIndex]} with ${right[rightIndex]} from two sorted halves.`,
          );
          if (left[leftIndex] <= right[rightIndex]) {
            values[target] = left[leftIndex];
            leftIndex += 1;
          } else {
            values[target] = right[rightIndex];
            rightIndex += 1;
          }
          writes += 1;
          record([], [target], [], "Copy the smaller value into the merged section.");
          target += 1;
        }

        while (leftIndex < left.length) {
          values[target] = left[leftIndex];
          leftIndex += 1;
          writes += 1;
          record([], [target], [], "Copy the remaining value into the merged section.");
          target += 1;
        }

        while (rightIndex < right.length) {
          values[target] = right[rightIndex];
          rightIndex += 1;
          writes += 1;
          record([], [target], [], "Copy the remaining value into the merged section.");
          target += 1;
        }
      }

      function mergeSort(start, end) {
        if (end - start < 2) return;
        const middle = Math.floor((start + end) / 2);
        mergeSort(start, middle);
        mergeSort(middle, end);
        mergeRange(start, middle, end);
      }

      mergeSort(0, values.length);
    }

    record([], [], values.map((_, index) => index), "Complete. The values are in order.");
    return frames;
  }

  function currentDelay() {
    return 820 - Number(speedInput.value) * 145;
  }

  function render() {
    const frame = frames[frameIndex];
    chart.replaceChildren();
    chart.setAttribute("aria-label", `Array values: ${frame.values.join(", ")}`);

    const maximum = Math.max(...frame.values);
    const minimum = Math.min(...frame.values);
    const spread = maximum - minimum || 1;

    frame.values.forEach((value, index) => {
      const bar = document.createElement("div");
      bar.className = "sort-bar";
      bar.style.height = `${18 + ((value - minimum) / spread) * 76}%`;
      if (frame.comparing.includes(index)) bar.classList.add("is-comparing");
      if (frame.writing.includes(index)) bar.classList.add("is-writing");
      if (frame.sorted.includes(index)) bar.classList.add("is-sorted");
      const label = document.createElement("span");
      label.textContent = value;
      bar.append(label);
      chart.append(bar);
    });

    comparisonsOutput.textContent = frame.comparisons;
    writesOutput.textContent = frame.writes;
    stepCountOutput.textContent = `${frameIndex} / ${frames.length - 1}`;
    status.textContent = frame.message;
    explanation.innerHTML = sortingExplanation(algorithm.value);
    playButton.textContent = isPlaying ? "Ⅱ Pause" : "▶ Play";
    stepButton.disabled = isPlaying || frameIndex >= frames.length - 1;
    resetButton.disabled = isPlaying;
  }

  function sortingExplanation(name) {
    const explanations = {
      bubble: "<strong>Bubble sort:</strong> compare neighboring values and swap them when they are out of order. Large values gradually bubble to the end.",
      insertion: "<strong>Insertion sort:</strong> grow a sorted section one value at a time by inserting each new value in the right place.",
      merge: "<strong>Merge sort:</strong> split the list into smaller halves, sort each half, then merge the ordered halves together.",
    };
    return explanations[name];
  }

  function stopPlayback() {
    isPlaying = false;
    playbackToken += 1;
    if (frames.length > 0) render();
  }

  function build(values = null) {
    stopPlayback();
    const size = Number(sizeInput.value);
    originalValues = values || Array.from({ length: size }, () => Math.floor(Math.random() * 90) + 10);
    frames = makeFrames(originalValues, algorithm.value);
    frameIndex = 0;
    document.querySelector("#sort-size-label").textContent = size;
    document.querySelector("#sort-speed-label").textContent = speedLabels[Number(speedInput.value) - 1];
    render();
  }

  async function play() {
    if (isPlaying) {
      stopPlayback();
      return;
    }
    if (frameIndex >= frames.length - 1) frameIndex = 0;

    isPlaying = true;
    const token = ++playbackToken;
    render();

    while (token === playbackToken && frameIndex < frames.length - 1) {
      await new Promise((resolve) => window.setTimeout(resolve, currentDelay()));
      if (token !== playbackToken) return;
      frameIndex += 1;
      render();
    }

    if (token === playbackToken) {
      isPlaying = false;
      render();
    }
  }

  sizeInput.addEventListener("input", () => build());
  speedInput.addEventListener("input", () => {
    document.querySelector("#sort-speed-label").textContent = speedLabels[Number(speedInput.value) - 1];
  });
  algorithm.addEventListener("change", () => build(originalValues));
  document.querySelector("#sort-shuffle").addEventListener("click", () => build());
  playButton.addEventListener("click", play);
  stepButton.addEventListener("click", () => {
    if (frameIndex < frames.length - 1) {
      frameIndex += 1;
      render();
    }
  });
  resetButton.addEventListener("click", () => {
    frameIndex = 0;
    render();
  });

  build();
}

function setupBinary() {
  const input = document.querySelector("#decimal-input");
  const bitRow = document.querySelector("#bit-row");
  const binaryOutput = document.querySelector("#binary-result");
  const decimalOutput = document.querySelector("#decimal-result");
  const hexOutput = document.querySelector("#hex-result");
  const explanation = document.querySelector("#binary-explanation");
  const weights = [128, 64, 32, 16, 8, 4, 2, 1];

  weights.forEach((weight, index) => {
    const button = document.createElement("button");
    button.className = "bit-button";
    button.type = "button";
    button.dataset.bit = String(7 - index);
    button.setAttribute("aria-label", `Bit worth ${weight}`);
    button.setAttribute("aria-pressed", "false");
    button.textContent = "0";
    button.addEventListener("click", () => {
      const next = Number(input.value || 0) ^ (1 << Number(button.dataset.bit));
      update(next);
      input.focus();
    });
    bitRow.append(button);
  });

  function update(rawValue) {
    const value = Math.max(0, Math.min(255, Math.round(Number(rawValue) || 0)));
    input.value = String(value);
    const binary = value.toString(2).padStart(8, "0");
    binaryOutput.textContent = binary;
    decimalOutput.textContent = String(value);
    hexOutput.textContent = value.toString(16).toUpperCase().padStart(2, "0");

    [...bitRow.children].forEach((button, index) => {
      const on = binary[index] === "1";
      button.textContent = on ? "1" : "0";
      button.setAttribute("aria-pressed", String(on));
      button.setAttribute("aria-label", `Bit worth ${weights[index]}, ${on ? "on" : "off"}`);
    });

    const terms = weights.filter((weight) => (value & weight) !== 0);
    explanation.innerHTML = value === 0
      ? "<strong>Zero</strong> has no bits switched on."
      : `<strong>${value}</strong> is the sum of its switched-on place values: ${terms.join(" + ")} = ${value}. Each bit is either 0 (off) or 1 (on).`;
  }

  input.addEventListener("input", () => {
    if (input.value === "") return;
    update(input.value);
  });
  input.addEventListener("change", () => update(input.value));
  update(input.value);
}

function setupLogic() {
  const inputA = document.querySelector("#input-a");
  const inputB = document.querySelector("#input-b");
  const gateSelect = document.querySelector("#gate-type");
  const inputAState = document.querySelector("#input-a-state");
  const inputBState = document.querySelector("#input-b-state");
  const inputBWrap = document.querySelector("#input-b-wrap");
  const outputValue = document.querySelector("#output-value");
  const outputLight = document.querySelector("#output-light");
  const wireA = document.querySelector("#wire-a");
  const wireB = document.querySelector("#wire-b");
  const gateSymbol = document.querySelector("#gate-symbol");
  const tableBody = document.querySelector("#truth-table-body");
  const truthBHeading = document.querySelector("#truth-b-heading");
  const truthOutputHeading = document.querySelector("#truth-output-heading");
  const status = document.querySelector("#logic-status");
  const explanation = document.querySelector("#logic-explanation");

  const descriptions = {
    AND: "AND is on only when both inputs are on.",
    OR: "OR is on when at least one input is on.",
    XOR: "XOR is on when the inputs are different.",
    NAND: "NAND is the opposite of AND: it is off only when both inputs are on.",
    NOR: "NOR is the opposite of OR: it is on only when both inputs are off.",
    NOT: "NOT flips one input: an on input becomes off, and an off input becomes on.",
  };

  function calculate(gate, a, b) {
    if (gate === "NOT") return !a;
    if (gate === "AND") return a && b;
    if (gate === "OR") return a || b;
    if (gate === "XOR") return a !== b;
    if (gate === "NAND") return !(a && b);
    return !(a || b);
  }

  function render() {
    const gate = gateSelect.value;
    const a = inputA.checked;
    const b = inputB.checked;
    const output = calculate(gate, a, b);
    const isUnary = gate === "NOT";

    inputB.disabled = isUnary;
    inputBWrap.setAttribute("aria-disabled", String(isUnary));
    inputAState.textContent = a ? "ON" : "OFF";
    inputBState.textContent = isUnary ? "NOT USED" : b ? "ON" : "OFF";
    outputValue.textContent = output ? "1" : "0";
    outputLight.classList.toggle("is-on", output);
    wireA.classList.toggle("is-on", a);
    wireB.classList.toggle("is-on", !isUnary && b);
    gateSymbol.textContent = gate;
    status.textContent = `A ${a ? 1 : 0}${isUnary ? "" : ` · B ${b ? 1 : 0}`} → output ${output ? 1 : 0}`;
    truthBHeading.hidden = isUnary;
    truthOutputHeading.textContent = `${gate} output`;
    explanation.innerHTML = `<strong>${gate}:</strong> ${descriptions[gate]}`;

    const combinations = isUnary
      ? [[false, false], [true, false]]
      : [[false, false], [false, true], [true, false], [true, true]];
    tableBody.replaceChildren();
    combinations.forEach(([rowA, rowB]) => {
      const result = calculate(gate, rowA, rowB);
      const row = document.createElement("tr");
      row.classList.toggle("is-current", rowA === a && (isUnary || rowB === b));
      [rowA ? "1" : "0", isUnary ? "—" : rowB ? "1" : "0", result ? "1" : "0"].forEach((value, index) => {
        const cell = document.createElement("td");
        cell.textContent = value;
        if (isUnary && index === 1) cell.hidden = true;
        row.append(cell);
      });
      tableBody.append(row);
    });
    if (isUnary) truthBHeading.hidden = true;
    else truthBHeading.hidden = false;
  }

  inputA.addEventListener("change", render);
  inputB.addEventListener("change", render);
  gateSelect.addEventListener("change", render);
  render();
}

function setupSound() {
  const canvas = document.querySelector("#wave-canvas");
  const context = canvas.getContext("2d");
  const waveType = document.querySelector("#wave-type");
  const frequency = document.querySelector("#frequency");
  const volume = document.querySelector("#volume");
  const frequencyOutput = document.querySelector("#frequency-output");
  const frequencyReadout = document.querySelector("#frequency-readout");
  const volumeOutput = document.querySelector("#volume-output");
  const pitchReadout = document.querySelector("#pitch-readout");
  const toggleButton = document.querySelector("#sound-toggle");
  const status = document.querySelector("#sound-status");
  const noteNames = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
  let audioContext;
  let oscillator;
  let gain;

  function drawWave() {
    const bounds = canvas.getBoundingClientRect();
    const pixelRatio = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(bounds.width * pixelRatio));
    const height = Math.max(1, Math.round(bounds.height * pixelRatio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    context.clearRect(0, 0, width, height);
    context.save();
    context.scale(pixelRatio, pixelRatio);
    const cssWidth = bounds.width;
    const cssHeight = bounds.height;
    const center = cssHeight / 2;
    const amplitude = center * 0.72;
    const cycles = 2;
    const samples = Math.max(200, Math.round(cssWidth));

    context.beginPath();
    context.strokeStyle = "#d5e8bd";
    context.lineWidth = 2.5;
    for (let index = 0; index <= samples; index += 1) {
      const phase = (index / samples) * Math.PI * 2 * cycles;
      const sine = Math.sin(phase);
      let value = sine;
      if (waveType.value === "square") value = sine >= 0 ? 1 : -1;
      if (waveType.value === "triangle") value = (2 / Math.PI) * Math.asin(sine);
      if (waveType.value === "sawtooth") {
        const cycle = phase / (Math.PI * 2);
        value = 2 * (cycle - Math.floor(cycle + 0.5));
      }
      const x = (index / samples) * cssWidth;
      const y = center - value * amplitude;
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.stroke();
    context.restore();
  }

  function updateReadouts() {
    const hertz = Number(frequency.value);
    const nearestNote = Math.round(69 + 12 * Math.log2(hertz / 440));
    const note = `${noteNames[(nearestNote % 12 + 12) % 12]}${Math.floor(nearestNote / 12) - 1}`;
    frequencyOutput.value = String(hertz);
    frequencyReadout.textContent = String(hertz);
    volumeOutput.value = String(volume.value);
    pitchReadout.textContent = hertz === 440 ? "A4 · concert pitch" : `${note} · nearest note`;

    if (oscillator && audioContext) oscillator.frequency.setTargetAtTime(hertz, audioContext.currentTime, 0.02);
    if (gain && audioContext) gain.gain.setTargetAtTime(Number(volume.value) / 100, audioContext.currentTime, 0.02);
  }

  async function toggleSound() {
    if (oscillator) {
      oscillator.stop();
      oscillator = null;
      gain = null;
      toggleButton.textContent = "▶ Play tone";
      status.textContent = "Tone stopped.";
      return;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      status.textContent = "This browser does not support Web Audio.";
      return;
    }

    audioContext ||= new AudioContextClass();
    await audioContext.resume();
    oscillator = audioContext.createOscillator();
    gain = audioContext.createGain();
    oscillator.type = waveType.value;
    oscillator.frequency.value = Number(frequency.value);
    gain.gain.value = Number(volume.value) / 100;
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.onended = () => {
      oscillator = null;
      gain = null;
      toggleButton.textContent = "▶ Play tone";
    };
    oscillator.start();
    toggleButton.textContent = "Ⅱ Stop tone";
    status.textContent = "Playing locally in your browser. Use Stop to end the tone.";
  }

  waveType.addEventListener("change", () => {
    if (oscillator) oscillator.type = waveType.value;
    drawWave();
  });
  frequency.addEventListener("input", updateReadouts);
  volume.addEventListener("input", updateReadouts);
  toggleButton.addEventListener("click", toggleSound);
  window.addEventListener("resize", drawWave);
  if ("ResizeObserver" in window) new ResizeObserver(drawWave).observe(canvas);
  updateReadouts();
  drawWave();
}

function setupCss() {
  const mode = document.querySelector("#layout-mode");
  const justify = document.querySelector("#layout-justify");
  const align = document.querySelector("#layout-align");
  const gap = document.querySelector("#layout-gap");
  const gapOutput = document.querySelector("#layout-gap-output");
  const columns = document.querySelector("#layout-columns");
  const board = document.querySelector("#layout-board");
  const code = document.querySelector("#layout-code");
  const status = document.querySelector("#layout-status");
  const gridOnly = document.querySelector(".grid-only");
  const items = [...board.children];

  function render() {
    const isGrid = mode.value === "grid";
    gridOnly.hidden = !isGrid;
    justify.disabled = false;
    gapOutput.value = gap.value;

    board.style.display = isGrid ? "grid" : "flex";
    board.classList.toggle("is-grid", isGrid);
    board.style.justifyContent = justify.value;
    board.style.alignItems = align.value;
    board.style.gap = `${gap.value}px`;
    board.style.flexWrap = isGrid ? "initial" : "wrap";
    board.style.gridTemplateColumns = isGrid ? `repeat(${columns.value}, minmax(0, 1fr))` : "";
    items.forEach((item, index) => {
      item.textContent = `0${index + 1}`;
    });

    const declarations = isGrid
      ? [
          "display: grid;",
          `grid-template-columns: repeat(${columns.value}, minmax(0, 1fr));`,
          `justify-content: ${justify.value};`,
          `align-items: ${align.value};`,
          `gap: ${gap.value}px;`,
        ]
      : [
          "display: flex;",
          "flex-wrap: wrap;",
          `justify-content: ${justify.value};`,
          `align-items: ${align.value};`,
          `gap: ${gap.value}px;`,
        ];
    code.textContent = `.container {\n  ${declarations.join("\n  ")}\n}`;
    status.textContent = `${isGrid ? "Grid" : "Flexbox"} preview · ${items.length} items`;
  }

  [mode, justify, align, gap, columns].forEach((control) => {
    control.addEventListener("input", render);
    control.addEventListener("change", render);
  });
  render();
}
