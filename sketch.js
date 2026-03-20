let offsetX = 0;
let offsetY = 0;
let isMouseDown = false;

let rotationSpeed = 0.01;
let timeHeld = 0;

let angleX = 0;
let angleY = 0;
let angleW = 0;

let currentColor;

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  strokeWeight(1.5);
  noFill();
  currentColor = color(255);
}

function draw() {
  background(0);

  // Mouse interaction
  if (mouseIsPressed) {
    if (!isMouseDown) {
      isMouseDown = true;
      offsetX = mouseX - width / 2;
      offsetY = mouseY - height / 2;
      timeHeld = 0;
    } else {
      timeHeld++;
      rotationSpeed = map(timeHeld, 0, 300, 0.01, 0.15, true);
    }
  } else {
    isMouseDown = false;
    rotationSpeed = lerp(rotationSpeed, 0.01, 0.05);
  }

  // Move with mouse
  let xPos = mouseX - offsetX;
  let yPos = mouseY - offsetY;
  translate(xPos - width / 2, yPos - height / 2, 0);

  // Rotation
  angleX += rotationSpeed * 0.7;
  angleY += rotationSpeed;
  angleW += rotationSpeed * 0.5;

  rotateX(angleX);
  rotateY(angleY);

  // Color shifting
  if (frameCount % max(2, int(25 - rotationSpeed * 120)) === 0) {
    currentColor = color(random(255), random(255), random(255));
  }
  stroke(currentColor);

  // Main tesseract
  drawTesseract(140);

  // Surrounding mini tesseracts
  let d = 220;
  let miniSize = 50;

  push(); translate(d, 0, 0); drawTesseract(miniSize); pop();
  push(); translate(-d, 0, 0); drawTesseract(miniSize); pop();
  push(); translate(0, d, 0); drawTesseract(miniSize); pop();
  push(); translate(0, -d, 0); drawTesseract(miniSize); pop();
  push(); translate(0, 0, d); drawTesseract(miniSize); pop();
  push(); translate(0, 0, -d); drawTesseract(miniSize); pop();
}

// -------- TESSERACT --------
function drawTesseract(size) {
  let points4D = [];

  for (let x = -1; x <= 1; x += 2) {
    for (let y = -1; y <= 1; y += 2) {
      for (let z = -1; z <= 1; z += 2) {
        for (let w = -1; w <= 1; w += 2) {
          points4D.push([x, y, z, w]);
        }
      }
    }
  }

  let projected = [];

  for (let p of points4D) {
    let [x, y, z, w] = p;

    // 4D rotation (X-W plane)
    let xw = x * cos(angleW) - w * sin(angleW);
    let ww = x * sin(angleW) + w * cos(angleW);

    let distance = 3;
    let wFactor = 1 / (distance - ww);

    let px = xw * wFactor * size;
    let py = y * wFactor * size;
    let pz = z * wFactor * size;

    projected.push([px, py, pz]);
  }

  for (let i = 0; i < projected.length; i++) {
    for (let j = i + 1; j < projected.length; j++) {
      if (isConnected(points4D[i], points4D[j])) {
        let a = projected[i];
        let b = projected[j];
        line(a[0], a[1], a[2], b[0], b[1], b[2]);
      }
    }
  }
}

function isConnected(a, b) {
  let diff = 0;
  for (let i = 0; i < 4; i++) {
    if (a[i] !== b[i]) diff++;
  }
  return diff === 1;
}