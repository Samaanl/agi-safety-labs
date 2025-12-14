const canvas = document.getElementById('security-field');
const ctx = canvas.getContext('2d');

let width, height;
let particles = [];
const PARTICLE_COUNT = 400; // Density of the core
const RADIUS_SPHERE = 250; // Size of the sphere
const ROTATION_SPEED_BASE = 0.002;
let rotationSpeed = ROTATION_SPEED_BASE;
let mouseX = 0;
let mouseY = 0;
let targetRotationX = 0;
let targetRotationY = 0;

// Setup Canvas Size
function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    // Adjust radius based on screen size
    if (width < 600) {
        initParticles(150);
    } else {
        initParticles(RADIUS_SPHERE);
    }
}

class Particle {
    constructor(radius) {
        this.theta = Math.random() * Math.PI * 2; // Random angle 1
        this.phi = Math.acos((Math.random() * 2) - 1); // Random angle 2
        this.radius = radius;
        this.x = 0;
        this.y = 0;
        this.z = 0;
        this.baseColor = 'rgba(100, 255, 218,'; // Bioluminescent Blue partial
    }

    update(rotationX, rotationY) {
        // Spherical to Cartesian conversion
        // We add rotation to theta/phi or rotate the coordinates directly
        // Rotating the coordinates directly around Y axis (vertical rotation)

        let cx = this.radius * Math.sin(this.phi) * Math.cos(this.theta);
        let cy = this.radius * Math.sin(this.phi) * Math.sin(this.theta);
        let cz = this.radius * Math.cos(this.phi);

        // Rotation Matrices

        // Rotate around Y axis (horizontal movement)
        let x1 = cx * Math.cos(rotationY) - cz * Math.sin(rotationY);
        let z1 = cx * Math.sin(rotationY) + cz * Math.cos(rotationY);

        // Rotate around X axis (vertical movement)
        let y2 = cy * Math.cos(rotationX) - z1 * Math.sin(rotationX);
        let z2 = cy * Math.sin(rotationX) + z1 * Math.cos(rotationX);

        // Project 3D to 2D
        let scale = 500 / (500 + z2); // Perspective scale
        this.x = x1 * scale + width / 2;
        this.y = y2 * scale + height / 2;

        // Store z for depth sorting or size attenuation
        this.scale = scale;
        this.alpha = (z2 + this.radius) / (2 * this.radius); // Fades particles at back
    }

    draw() {
        // Draw connections? Maybe too heavy. Just dots for "Cloud/Shield" effect.
        // Let's do small filled circles.

        ctx.beginPath();
        let size = 1.5 * this.scale;
        ctx.arc(this.x, this.y, size > 0 ? size : 0, 0, Math.PI * 2);

        // Dynamic opacity based on depth
        let opacity = Math.max(0.1, this.alpha);
        ctx.fillStyle = `${this.baseColor} ${opacity})`;
        ctx.fill();
    }
}

function initParticles(radius) {
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push(new Particle(radius));
    }
}

// Interaction
window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX - width / 2) * 0.001; // Normalize
    mouseY = (e.clientY - height / 2) * 0.001;
});

// Animation Loop
let rotY = 0;
let rotX = 0;

function animate() {
    ctx.clearRect(0, 0, width, height);

    // Smooth rotation response to mouse
    targetRotationY += (mouseX - targetRotationY) * 0.05;
    targetRotationX += (mouseY - targetRotationX) * 0.05;

    // Continuous base rotation + mouse influence
    rotY += ROTATION_SPEED_BASE + (mouseX * 0.05);
    rotX += (mouseY * 0.05);

    particles.forEach(p => {
        p.update(rotX * 0.5, rotY);
        p.draw();
    });

    // Draw connecting lines only for close particles (Performance heavy, keep distance low)
    // Optimization: Only connect a few random neighbors or skip lines for cleaner "Shield" look.
    // The prompt asked for "Structure" or "Field". Lines make it look like a network/shield.
    // Let's add very subtle lines.

    ctx.strokeStyle = 'rgba(100, 255, 218, 0.05)';
    ctx.lineWidth = 0.5;

    // Connect particles near the front
    for (let i = 0; i < particles.length; i++) {
        if (particles[i].alpha < 0.5) continue; // Skip back particles
        for (let j = i + 1; j < particles.length; j++) {
            if (particles[j].alpha < 0.5) continue;

            let dx = particles[i].x - particles[j].x;
            let dy = particles[i].y - particles[j].y;
            let dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 50) { // Threshold for connection
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();
            }
        }
    }

    requestAnimationFrame(animate);
}

// Init
window.addEventListener('resize', resize);
resize();
animate();
