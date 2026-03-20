let spheres = []; // Array to store multiple sphere objects
let numSpheres = 20; // Number of spheres
let dragging = false; // Whether a sphere is being dragged
let selectedSphere = null; // Currently selected sphere
let offsetX, offsetY, offsetZ; // Offsets for dragging

function setup() {
  createCanvas(600, 400, WEBGL); // 3D canvas
  // Create random spheres with random sizes and initial positions
  for (let i = 0; i < numSpheres; i++) {
    let sphereObj = {
      x: random(-200, 200),
      y: random(-200, 200),
      z: random(-200, 200),
      size: random(20, 40),
      speedX: random(-1, 1),
      speedY: random(-1, 1),
      speedZ: random(-1, 1),
      isBroken: false,  // Flag to track if the sphere has been broken
      rings: createRings(), // Generate 5 rings around the sphere
      ringRotation: true,  // Whether the rings are rotating
    };
    spheres.push(sphereObj);
  }
}

function draw() {
  background(0);
  
  // Rotate the entire scene to give a 3D effect
  rotateX(frameCount * 0.01);
  rotateY(frameCount * 0.01);

  // Update and display each sphere with its rings
  for (let i = 0; i < spheres.length; i++) {
    let s = spheres[i];
    
    // Handle dragging the sphere with the cursor
    if (dragging && s === selectedSphere) {
      let mouse3D = screenTo3D(mouseX, mouseY);
      s.x = mouse3D.x - offsetX;
      s.y = mouse3D.y - offsetY;
      s.z = mouse3D.z - offsetZ;
    }

    // Draw the sphere (no color)
    push();
    translate(s.x, s.y, s.z);
    noFill(); // No color for the sphere
    stroke(255); // White stroke for the sphere
    sphere(s.size); // Draw the sphere
    pop();

    // Draw rings around the sphere if not broken
    if (!s.isBroken) {
      drawRings(s);
    }
    
    // Right-click to break the sphere into 3 smaller spheres
    if (mouseIsPressed && mouseButton === RIGHT) {
      let distToMouse = dist(mouseX, mouseY, s.x + width / 2, s.y + height / 2);
      if (distToMouse < s.size / 2) {
        breakSphere(s); // Break the sphere if right-clicked
      }
    }
  }
}

// Create 5 rings around a sphere
function createRings() {
  let rings = [];
  for (let j = 0; j < 5; j++) {
    let ring = {
      radius: random(40, 80), // Random radius for rings
      thickness: random(2, 6), // Random thickness for rings
      rotationSpeed: random(0.01, 0.05)
    };
    rings.push(ring);
  }
  return rings;
}

// Draw the rings around a sphere
function drawRings(sphere) {
  for (let j = 0; j < sphere.rings.length; j++) {
    let ring = sphere.rings[j];
    push();
    translate(sphere.x, sphere.y, sphere.z);
    
    // Only rotate if the sphere is not broken
    if (sphere.ringRotation) {
      rotateX(frameCount * ring.rotationSpeed + j * 0.1);
      rotateY(frameCount * ring.rotationSpeed + j * 0.1);
    }
    noFill();
    stroke(255);
    torus(ring.radius, ring.thickness); // Draw the ring
    pop();
  }
}

// Break the selected sphere into 3 smaller pieces
function breakSphere(sphere) {
  if (sphere.isBroken) return; // If already broken, do nothing
  
  sphere.isBroken = true;
  sphere.ringRotation = false; // Stop ring rotation for broken sphere
  
  let numFragments = 10; // Create 3 smaller spheres
  for (let i = 0; i < numFragments; i++) {
    let fragment = {
      x: sphere.x + random(-20, 20),
      y: sphere.y + random(-20, 20),
      z: sphere.z + random(-20, 20),
      size: random(5, 10),
      speedX: random(-1, 1),
      speedY: random(-1, 1),
      speedZ: random(-1, 1),
      isBroken: false,  // Fragments are initially not broken
      rings: [],  // Fragments do not have rings
      ringRotation: false // No rings for fragments
    };
    spheres.push(fragment); // Add new fragment to the array
  }
}

// Convert 2D mouse coordinates to 3D world coordinates
function screenTo3D(mx, my) {
  let mxNorm = map(mx, 0, width, -1, 1);
  let myNorm = map(my, 0, height, 1, -1);
  
  // Use perspective transformation to get the 3D coordinates from 2D screen coordinates
  let z = 0; // The z-axis distance of the sphere
  let x = mxNorm * 300; // Scaling factor (can be adjusted for range)
  let y = myNorm * 300; // Scaling factor (can be adjusted for range)
  
  return { x, y, z };
}

// Detect mouse press for dragging
function mousePressed() {
  // Check if the mouse is over any sphere
  for (let i = 0; i < spheres.length; i++) {
    let s = spheres[i];
    let distToMouse = dist(mouseX, mouseY, s.x + width / 2, s.y + height / 2);
    if (distToMouse < s.size / 2) {
      dragging = true;
      selectedSphere = s;
      let mouse3D = screenTo3D(mouseX, mouseY);
      offsetX = mouse3D.x - s.x;
      offsetY = mouse3D.y - s.y;
      offsetZ = s.z;
      break;
    }
  }
}

// Stop dragging when mouse is released
function mouseReleased() {
  dragging = false;
  selectedSphere = null;
}