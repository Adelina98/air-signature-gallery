// sketch.js - Robust version (persistent signature layer + safe localStorage + handpose v0.6.0)
let video;
let handpose;
let predictions = [];

// persistent drawing layer
let signatureLayer;

// current stroke (array of {x,y})
let currentPath = [];

// all saved strokes
let signaturePaths = [];

// smoothing & thresholds
const SMOOTH = 0.6;   // previous * SMOOTH + current * (1-SMOOTH)
const MIN_MOVE = 1.5; // px

// pen style
const PEN_COLOR = [255,255,255];
const PEN_WEIGHT = 3.5;

const CANVAS_W = 800;
const CANVAS_H = 600;

function setup() {
  const canvas = createCanvas(CANVAS_W, CANVAS_H);
  canvas.parent("canvas-container");

  // persistent layer where strokes remain
  signatureLayer = createGraphics(CANVAS_W, CANVAS_H);
  signatureLayer.clear();

  // camera
  video = createCapture(VIDEO, () => {
    console.log("Camera ready");
  });
  video.size(CANVAS_W, CANVAS_H);
  video.hide();

  // load ml5 handpose (v0.6.0)
  handpose = ml5.handpose(video, () => {
    console.log("Handpose model ready");
  });

  handpose.on("predict", (results) => {
    predictions = results;
  });

  // load saved strokes + logs safely
  loadSignatures();
  loadSignatureLogs();

  // attach reset button event
  const resetBtn = document.getElementById("resetBtn");
  resetBtn.addEventListener("click", resetAllSignatures);
}

function draw() {
  background(0);

  // draw camera (no mirror)
  image(video, 0, 0, width, height);

  // draw persistent signature layer on top of video
  image(signatureLayer, 0, 0);

  // draw current in-progress stroke preview
  drawCurrentPreview();

  // process handpose & record to signatureLayer when moving
  processHandpose();
}

// draw temporary preview of current path
function drawCurrentPreview() {
  if (currentPath.length < 2) return;
  noFill();
  stroke(255, 255, 255, 200);
  strokeWeight(1.6);
  beginShape();
  for (let p of currentPath) vertex(-p.x, -p.y);
  endShape();
}

function processHandpose() {
  if (!predictions || predictions.length === 0) {
    // if hand disappeared and we were drawing, finalize stroke
    if (currentPath.length > 4) finalizeCurrentStroke();
    prevSmoothed = null;
    return;
  }

  const lm = predictions[0].landmarks[8];
  if (!lm) return;

  let rawX = lm[0];
  let rawY = lm[1];

  if (!prevSmoothed) {
    prevSmoothed = { x: rawX, y: rawY };
  } else {
    prevSmoothed.x = prevSmoothed.x * SMOOTH + rawX * (1 - SMOOTH);
    prevSmoothed.y = prevSmoothed.y * SMOOTH + rawY * (1 - SMOOTH);
  }

  const sx = prevSmoothed.x;
  const sy = prevSmoothed.y;

  fill(255, 200);
  noStroke();
  circle(sx, sy, 8);

  if (currentPath.length === 0) {
    currentPath.push({ x: sx, y: sy });
  } else {
    const last = currentPath[currentPath.length - 1];
    const d = dist(last.x, last.y, sx, sy);
    if (d > MIN_MOVE) {
      currentPath.push({ x: sx, y: sy });

      signatureLayer.stroke(...PEN_COLOR);
      signatureLayer.strokeWeight(PEN_WEIGHT);
      signatureLayer.strokeJoin(ROUND);
      signatureLayer.strokeCap(ROUND);

      signatureLayer.line(last.x, last.y, sx, sy);
    }
  }
}

function finalizeCurrentStroke() {
  if (!Array.isArray(currentPath) || currentPath.length < 5) {
    currentPath = [];
    return;
  }

  signaturePaths.push([...currentPath]);
  saveSignatures();

  addSignatureLog(formatTimestampEn(new Date()));

  currentPath = [];
}

// ---------------- localStorage safe handling ----------------

function saveSignatures() {
  try {
    localStorage.setItem("signatures", JSON.stringify(signaturePaths));
  } catch (e) {
    console.warn("Could not save signatures:", e);
  }
}

function loadSignatures() {
  const raw = localStorage.getItem("signatures");
  if (!raw) return;

  try {
    const parsed = JSON.parse(raw);
    signaturePaths = parsed.filter(path =>
      Array.isArray(path) &&
      path.every(pt => pt && typeof pt.x === "number" && typeof pt.y === "number")
    );
    redrawSavedToLayer();
  } catch (e) {
    console.warn("Failed to parse saved signatures:", e);
    signaturePaths = [];
  }
}

function redrawSavedToLayer() {
  signatureLayer.clear();
  signatureLayer.stroke(...PEN_COLOR);
  signatureLayer.strokeWeight(PEN_WEIGHT);
  signatureLayer.strokeJoin(ROUND);
  signatureLayer.strokeCap(ROUND);

  for (let path of signaturePaths) {
    if (path.length < 2) continue;
    for (let i = 1; i < path.length; i++) {
      const a = path[i-1];
      const b = path[i];
      signatureLayer.line(a.x, a.y, b.x, b.y);
    }
  }
}

// ---------------- guestbook logging (english) ----------------

function formatTimestampEn(date) {
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const m = months[date.getMonth()];
  const d = date.getDate();
  const y = date.getFullYear();

  let h = date.getHours();
  const min = String(date.getMinutes()).padStart(2, "0");
  const sec = String(date.getSeconds()).padStart(2, "0");
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;

  return `${m} ${d}, ${y} at ${h}:${min}:${sec} ${ampm}`;
}

function addSignatureLog(text) {
  const list = document.getElementById("sig-list");
  const div = document.createElement("div");
  div.className = "drop";
  div.textContent = "✒️ Signed on " + text;
  list.appendChild(div);
  saveSignatureLogs();
}

function saveSignatureLogs() {
  try {
    const texts = Array.from(document.querySelectorAll("#sig-list .drop"))
      .map(n => n.textContent);
    localStorage.setItem("signatureLog", JSON.stringify(texts));
  } catch (e) {
    console.warn("Failed to save logs:", e);
  }
}

function loadSignatureLogs() {
  try {
    const raw = localStorage.getItem("signatureLog");
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;

    const list = document.getElementById("sig-list");
    for (let t of parsed) {
      const div = document.createElement("div");
      div.className = "drop";
      div.textContent = t;
      list.appendChild(div);
    }
  } catch {
    console.warn("Failed to load logs");
  }
}

// ---------------- RESET FUNCTION (새로 추가된 부분) ----------------

function resetAllSignatures() {
  // 1. 메모리 데이터 초기화
  signaturePaths = [];
  currentPath = [];

  // 2. 캔버스 초기화
  signatureLayer.clear();
  clear(); // p5 main canvas clear는 background()로 덮어쓰므로 생략해도 되지만 안전하게

  // 3. localStorage 삭제
  localStorage.removeItem("signatures");
  localStorage.removeItem("signatureLog");

  // 4. 하단 방명록 삭제
  document.getElementById("sig-list").innerHTML = "";

  // 5. 완전 새 화면 되도록 약간의 refresh
  setTimeout(() => {
    redrawSavedToLayer();
  }, 100);

  console.log("All signatures reset.");
}
