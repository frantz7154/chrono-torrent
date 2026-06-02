/**
 * CHRONO TORRENT - Core Gameplay & Visual Engine
 * Final Corrected Sprite Slicing & Background Layout Engine
 */

// --- Central Configuration ---
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;

// Ship configurations for Selection State
const SHIPS = [
    {
        name: "CHRONO-X",
        description: "TEMPORAL INTERCEPTOR",
        stats: { attack: 6, armor: 4, speed: 10 },
        spriteIndex: 0,
        color: "#00e5ff",
        bulletPattern: "spread",
        fireRate: 120
    },
    {
        name: "TORRENT-OMEGA",
        description: "TACTICAL BOMBARDER",
        stats: { attack: 10, armor: 6, speed: 4 },
        spriteIndex: 1,
        color: "#ff007f",
        bulletPattern: "heavy",
        fireRate: 200
    },
    {
        name: "AEGIS-SHIELD",
        description: "HEAVY DREADNOUGHT",
        stats: { attack: 4, armor: 10, speed: 6 },
        spriteIndex: 2,
        color: "#39ff14",
        bulletPattern: "shielded",
        fireRate: 150
    }
];

// Exact, verified player ship animation coordinates from sprite_layouts.json
const PLAYER_SHIP_FRAMES = [
    // Ship 0 (CHRONO-X)
    [
        { x: 18, y: 11, w: 115, h: 135 },
        { x: 168, y: 11, w: 115, h: 135 },
        { x: 325, y: 11, w: 115, h: 135 }
    ],
    // Ship 1 (TORRENT-OMEGA)
    [
        { x: 484, y: 11, w: 120, h: 132 },
        { x: 628, y: 11, w: 120, h: 140 },
        { x: 772, y: 11, w: 120, h: 140 }
    ],
    // Ship 2 (AEGIS-SHIELD)
    [
        { x: 933, y: 19, w: 106, h: 127 },
        { x: 1088, y: 19, w: 106, h: 127 },
        { x: 1237, y: 19, w: 106, h: 127 }
    ]
];

// Exact, verified coordinates for unique steampunk bugs and planes from sprite_layouts.json
const ENEMY_TEMPLATES = [
    // Row 1 (Steampunk Bugs)
    { sx: 24, sy: 63, sw: 88, sh: 74 },
    { sx: 163, sy: 63, sw: 88, sh: 74 },
    { sx: 303, sy: 63, sw: 88, sh: 74 },
    { sx: 460, sy: 63, sw: 90, sh: 74 },
    { sx: 612, sy: 63, sw: 88, sh: 74 },
    
    // Row 2 (Steampunk Fighter Plane!)
    { sx: 24, sy: 221, sw: 88, sh: 74 },
    
    // Row 3 (Steampunk Heavy Bugs/Drones)
    { sx: 24, sy: 386, sw: 88, sh: 74 },
    { sx: 163, sy: 386, sw: 88, sh: 74 },
    { sx: 303, sy: 379, sw: 89, sh: 81 },
    { sx: 460, sy: 386, sw: 90, sh: 74 }
];

// --- Audio Manager (Web Audio API Synthesizer) ---
class SoundManager {
    constructor() {
        this.ctx = null;
        this.masterVolume = null;
        this.chiptuneTimer = null;
        this.isPlayingTheme = false;
        this.noteIndex = 0;
    }

    init() {
        if (this.ctx) return;
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        
        this.ctx = new AudioContext();
        this.masterVolume = this.ctx.createGain();
        this.masterVolume.gain.setValueAtTime(0.15, this.ctx.currentTime);
        this.masterVolume.connect(this.ctx.destination);
    }

    playBlip() {
        this.init();
        if (!this.ctx) return;
        
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = "square";
        osc.frequency.setValueAtTime(600, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1000, this.ctx.currentTime + 0.08);
        
        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);
        
        osc.connect(gain);
        gain.connect(this.masterVolume);
        
        osc.start();
        osc.stop(this.ctx.currentTime + 0.08);
    }

    playShoot() {
        this.init();
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(800, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + 0.12);

        gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.12);

        osc.connect(gain);
        gain.connect(this.masterVolume);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.12);
    }

    playDamage() {
        this.init();
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(120, this.ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(40, this.ctx.currentTime + 0.15);

        gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);

        osc.connect(gain);
        gain.connect(this.masterVolume);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.15);
    }

    playHit() {
        this.init();
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(900, this.ctx.currentTime);
        osc.frequency.setValueAtTime(300, this.ctx.currentTime + 0.03);

        gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.05);

        osc.connect(gain);
        gain.connect(this.masterVolume);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.05);
    }

    playExplosion() {
        this.init();
        if (!this.ctx) return;

        const bufferSize = this.ctx.sampleRate * 0.35;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(300, this.ctx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(10, this.ctx.currentTime + 0.35);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.4, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.35);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterVolume);

        noise.start();
        noise.stop(this.ctx.currentTime + 0.35);
    }

    startTheme() {
        this.init();
        if (!this.ctx || this.isPlayingTheme) return;
        this.isPlayingTheme = true;
        this.noteIndex = 0;
        
        const bassline = [110, 110, 130, 130, 98, 98, 87, 98, 110, 110, 146, 146, 98, 98, 87, 87];
        const tempo = 135;
        const noteDuration = 60 / tempo / 2;

        const playNote = () => {
            if (!this.isPlayingTheme) return;
            
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.type = "triangle";
            const freq = bassline[this.noteIndex % bassline.length];
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
            
            gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.005, this.ctx.currentTime + noteDuration * 0.9);
            
            osc.connect(gain);
            gain.connect(this.masterVolume);
            
            osc.start();
            osc.stop(this.ctx.currentTime + noteDuration * 0.9);
            
            if (this.noteIndex % 4 === 0 && Math.random() > 0.4) {
                const leadOsc = this.ctx.createOscillator();
                const leadGain = this.ctx.createGain();
                
                leadOsc.type = "square";
                const melodyFreq = freq * (Math.random() > 0.5 ? 4 : 3);
                leadOsc.frequency.setValueAtTime(melodyFreq, this.ctx.currentTime);
                
                leadGain.gain.setValueAtTime(0.06, this.ctx.currentTime);
                leadGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + noteDuration * 0.4);
                
                leadOsc.connect(leadGain);
                leadGain.connect(this.masterVolume);
                
                leadOsc.start();
                leadOsc.stop(this.ctx.currentTime + noteDuration * 0.4);
            }
            
            this.noteIndex++;
            this.chiptuneTimer = setTimeout(playNote, noteDuration * 1000);
        };
        
        playNote();
    }

    stopTheme() {
        if (this.chiptuneTimer) {
            clearTimeout(this.chiptuneTimer);
            this.chiptuneTimer = null;
        }
        this.isPlayingTheme = false;
    }
}

const sounds = new SoundManager();

// --- Main Game Engine class ---
class GameEngine {
    constructor() {
        this.canvas = document.getElementById("gameCanvas");
        this.ctx = this.canvas.getContext("2d");
        this.assets = {};
        this.assetsLoaded = 0;
        this.totalAssets = 7;
        this.state = "LOADING";
        
        // Scroll speeds
        this.yLayer1 = 0;
        this.yLayer2 = 0;
        this.scrollSpeed = 1.0;
        
        // Animation
        this.animFrame = 0;
        this.animTimer = 0;

        // Selection Visuals
        this.selectedShipIndex = 0;
        this.statsProgress = { attack: 0, armor: 0, speed: 0 };
        this.matrixChars = [];
        this.hoverTime = 0;

        // Title Visuals
        this.chromeOffset = 0;
        this.tracers = [];
        this.titleBlinkTime = 0;

        // Key states
        this.keys = {};
        
        // Entities
        this.player = null;
        this.bullets = [];
        this.enemies = [];
        this.enemyBullets = [];
        this.particles = [];
        
        // Pools
        this.bulletPool = [];
        this.particlePool = [];
        
        // Level Configuration
        this.currentStage = 1;
        this.currentAct = 1;
        this.maxStages = 7;
        this.maxActs = 5;
        this.actScrollDistance = 0;
        this.actScrollTarget = 1500;
        this.bossActive = false;
        
        this.score = 0;
        this.highScore = 135400;
        this.bossFlashing = 0;
        this.bossFlashColor = "#fff";
        this.bossHealth = 0;
        this.bossMaxHealth = 100;
        
        this.mapShipPos = { x: 50, y: 300 };
        this.mapShipTarget = { x: 50, y: 300 };
        this.mapTransitionProgress = 0;
        
        this.init();
    }

    init() {
        this.setupKeyboardListeners();
        this.loadAssets();
        this.setupMatrixStreams();
        this.gameLoop();
    }

    setupKeyboardListeners() {
        window.addEventListener("keydown", (e) => {
            const key = e.key.toUpperCase();
            this.keys[key] = true;
            
            if (this.state === "TITLE" && key === " ") {
                sounds.playBlip();
                this.state = "SHIP_SELECT";
                this.triggerShipSelectBars();
                sounds.startTheme();
            } else if (this.state === "SHIP_SELECT") {
                if (key === "A" || key === "ARROWLEFT") {
                    sounds.playBlip();
                    this.selectedShipIndex = (this.selectedShipIndex - 1 + SHIPS.length) % SHIPS.length;
                    this.triggerShipSelectBars();
                } else if (key === "D" || key === "ARROWRIGHT") {
                    sounds.playBlip();
                    this.selectedShipIndex = (this.selectedShipIndex + 1) % SHIPS.length;
                    this.triggerShipSelectBars();
                } else if (key === " ") {
                    sounds.playBlip();
                    this.startNewGame();
                }
            } else if (this.state === "PLAYING" && e.key === "Escape") {
                this.state = "TITLE";
                sounds.stopTheme();
            } else if ((this.state === "GAME_OVER" || this.state === "STAGE_CLEAR") && key === " ") {
                sounds.playBlip();
                if (this.state === "STAGE_CLEAR") {
                    this.nextActOrStage();
                } else {
                    this.state = "SHIP_SELECT";
                    this.triggerShipSelectBars();
                }
            }
        });

        window.addEventListener("keyup", (e) => {
            const key = e.key.toUpperCase();
            this.keys[key] = false;
        });
    }

    setupMatrixStreams() {
        for (let i = 0; i < 15; i++) {
            this.matrixChars.push({
                x: Math.random() * CANVAS_WIDTH,
                y: Math.random() * CANVAS_HEIGHT,
                speed: 1 + Math.random() * 3,
                text: String.fromCharCode(33 + Math.floor(Math.random() * 90)),
                opacity: 0.15 + Math.random() * 0.4
            });
        }
    }

    loadAssets() {
        const fileNames = {
            Title: "assets/Title.png",
            Ship_Select: "assets/Ship_Select.png",
            player_ships: "assets/player_ships.png",
            enemies: "assets/enemies.png",
            bullets: "assets/bullets.png", // This is the effects/particles sheet
            background_1: "assets/background_1.png",
            foreground_1: "assets/foreground_1.png"
        };

        for (const [key, path] of Object.entries(fileNames)) {
            const img = new Image();
            img.src = path + "?v=" + Date.now();
            img.onload = () => {
                if (key === "player_ships" || key === "enemies" || key === "bullets") {
                    this.assets[key] = this.makeTransparent(img, key);
                } else {
                    this.assets[key] = img;
                }
                this.assetsLoaded++;
                if (this.assetsLoaded === this.totalAssets) {
                    setTimeout(() => {
                        this.state = "TITLE";
                    }, 500);
                }
            };
            img.onerror = () => {
                console.error(`Error loading asset: ${path}`);
                this.assets[key] = document.createElement("canvas");
                this.assetsLoaded++;
            };
        }
    }

    makeTransparent(img, key) {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);

        try {
            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imgData.data;

            // Define exact background colors to key out for each sheet
            const bgConfigs = {
                player_ships: [
                    [203, 203, 203],
                    [247, 247, 247]
                ],
                enemies: [
                    [197, 197, 197],
                    [241, 241, 241]
                ],
                bullets: [
                    [178, 178, 176],
                    [222, 222, 222]
                ]
            };

            const colors = bgConfigs[key] || [];
            const threshold = 18; // Tight threshold to cleanly strip checkers while fully preserving details

            for (let i = 0; i < data.length; i += 4) {
                const r = data[i];
                const g = data[i+1];
                const b = data[i+2];

                let isBg = false;
                for (const color of colors) {
                    const diff = Math.max(Math.abs(r - color[0]), Math.abs(g - color[1]), Math.abs(b - color[2]));
                    if (diff < threshold) {
                        isBg = true;
                        break;
                    }
                }

                if (isBg) {
                    data[i+3] = 0; // Set alpha to 0
                }
            }

            ctx.putImageData(imgData, 0, 0);
        } catch (e) {
            console.error(`Failed to chroma-key sprite sheet ${key}:`, e);
        }

        return canvas;
    }

    triggerShipSelectBars() {
        this.statsProgress = { attack: 0, armor: 0, speed: 0 };
    }

    startNewGame() {
        const shipConfig = SHIPS[this.selectedShipIndex];
        this.player = {
            x: CANVAS_WIDTH / 2,
            y: CANVAS_HEIGHT - 80,
            radius: 8,
            speed: shipConfig.stats.speed * 0.6,
            stats: shipConfig.stats,
            color: shipConfig.color,
            maxHp: 10 + shipConfig.stats.armor * 2,
            hp: 10 + shipConfig.stats.armor * 2,
            fireRate: shipConfig.fireRate,
            lastFireTime: 0
        };

        this.bullets = [];
        this.enemies = [];
        this.enemyBullets = [];
        this.particles = [];
        this.score = 0;
        
        this.currentStage = 1;
        this.currentAct = 1;
        this.actScrollDistance = 0;
        this.bossActive = false;
        
        this.state = "PLAYING";
    }

    getBullet(x, y, vx, vy, isPlayer, color, power = 1) {
        let b = this.bulletPool.find(item => !item.active);
        if (!b) {
            b = { active: true };
            this.bulletPool.push(b);
        }
        b.active = true;
        b.x = x;
        b.y = y;
        b.vx = vx;
        b.vy = vy;
        b.isPlayer = isPlayer;
        b.color = color;
        b.power = power;
        b.radius = isPlayer ? 4 : 5.5;
        return b;
    }

    getParticle(x, y, color) {
        let p = this.particlePool.find(item => !item.active);
        if (!p) {
            p = { active: true };
            this.particlePool.push(p);
        }
        p.active = true;
        p.x = x;
        p.y = y;
        p.vx = (Math.random() - 0.5) * 5.5;
        p.vy = (Math.random() - 0.5) * 5.5;
        p.color = color;
        p.alpha = 1.0;
        p.life = 0.8 + Math.random() * 0.4;
        p.maxLife = p.life;
        return p;
    }

    triggerExplosion(x, y, color = "#ff007f", count = 18) {
        sounds.playExplosion();
        for (let i = 0; i < count; i++) {
            const p = this.getParticle(x, y, color);
            this.particles.push(p);
        }
    }

    nextActOrStage() {
        if (this.currentAct < this.maxActs) {
            this.currentAct++;
            this.state = "PLAYING";
            this.actScrollDistance = 0;
            this.bossActive = false;
        } else {
            if (this.currentStage < this.maxStages) {
                this.currentStage++;
                this.currentAct = 1;
                this.state = "PLAYING";
                this.actScrollDistance = 0;
                this.bossActive = false;
            } else {
                this.state = "TITLE";
                sounds.stopTheme();
            }
        }
    }

    gameLoop() {
        const updateAndRender = () => {
            this.update();
            this.draw();
            requestAnimationFrame(updateAndRender);
        };
        requestAnimationFrame(updateAndRender);
    }

    update() {
        if (this.state === "LOADING") return;

        // Frame animations
        this.animTimer++;
        if (this.animTimer >= 8) {
            this.animFrame = (this.animFrame + 1) % 3;
            this.animTimer = 0;
        }

        this.scrollSpeed = (this.state === "PLAYING" && !this.bossActive) ? (1.2 + this.currentStage * 0.2) : 0.0;
        
        // Wrap coordinates vertically based on vertical layout loops (background_1 and foreground_1 are 1536px high)
        this.yLayer1 = (this.yLayer1 + this.scrollSpeed * 0.3) % 1536; 
        this.yLayer2 = (this.yLayer2 + this.scrollSpeed * 1.0) % 1536; 

        if (this.state === "TITLE") {
            this.updateTitleScreen();
        } else if (this.state === "SHIP_SELECT") {
            this.updateShipSelect();
        } else if (this.state === "PLAYING") {
            this.updateGameplay();
        } else if (this.state === "STAGE_CLEAR") {
            this.updateStageClear();
        }
    }

    updateTitleScreen() {
        this.chromeOffset += 0.02;
        this.titleBlinkTime += 0.035;

        if (Math.random() < 0.06) {
            this.tracers.push({
                x: Math.random() * CANVAS_WIDTH,
                y: 0,
                vx: -1.5 - Math.random() * 2,
                vy: 5 + Math.random() * 4,
                length: 15 + Math.random() * 20,
                alpha: 1.0
            });
        }

        for (let i = this.tracers.length - 1; i >= 0; i--) {
            const t = this.tracers[i];
            t.x += t.vx;
            t.y += t.vy;
            if (t.y > CANVAS_HEIGHT) {
                this.tracers.splice(i, 1);
            }
        }
    }

    updateShipSelect() {
        this.hoverTime += 0.08;
        
        const targetShip = SHIPS[this.selectedShipIndex];
        const step = 0.25;
        if (this.statsProgress.attack < targetShip.stats.attack) this.statsProgress.attack += step;
        if (this.statsProgress.armor < targetShip.stats.armor) this.statsProgress.armor += step;
        if (this.statsProgress.speed < targetShip.stats.speed) this.statsProgress.speed += step;

        this.matrixChars.forEach(ch => {
            ch.y += ch.speed;
            if (ch.y > CANVAS_HEIGHT) {
                ch.y = -10;
                ch.x = Math.random() * CANVAS_WIDTH;
                ch.text = String.fromCharCode(33 + Math.floor(Math.random() * 90));
            }
        });
    }

    updateGameplay() {
        if (!this.player) return;

        let px = 0;
        let py = 0;
        if (this.keys["W"]) py -= 1;
        if (this.keys["S"]) py += 1;
        if (this.keys["A"]) px -= 1;
        if (this.keys["D"]) px += 1;

        const activeSpeed = this.keys["SHIFT"] ? (this.player.speed * 0.45) : this.player.speed;
        
        this.player.x += px * activeSpeed;
        this.player.y += py * activeSpeed;

        this.player.x = Math.max(this.player.radius, Math.min(CANVAS_WIDTH - this.player.radius, this.player.x));
        this.player.y = Math.max(this.player.radius, Math.min(CANVAS_HEIGHT - this.player.radius, this.player.y));

        const timeNow = Date.now();
        if (this.keys[" "] && timeNow - this.player.lastFireTime > this.player.fireRate) {
            sounds.playShoot();
            this.player.lastFireTime = timeNow;
            const shipConfig = SHIPS[this.selectedShipIndex];
            
            if (shipConfig.bulletPattern === "spread") {
                this.bullets.push(this.getBullet(this.player.x, this.player.y - 12, 0, -10.5, true, this.player.color, 1.0));
                this.bullets.push(this.getBullet(this.player.x - 6, this.player.y - 10, -2, -10, true, this.player.color, 0.8));
                this.bullets.push(this.getBullet(this.player.x + 6, this.player.y - 10, 2, -10, true, this.player.color, 0.8));
            } else if (shipConfig.bulletPattern === "heavy") {
                this.bullets.push(this.getBullet(this.player.x, this.player.y - 15, 0, -8.5, true, "#ff007f", 3.0));
            } else {
                this.bullets.push(this.getBullet(this.player.x - 8, this.player.y - 12, -0.5, -11.5, true, this.player.color, 1.2));
                this.bullets.push(this.getBullet(this.player.x + 8, this.player.y - 12, 0.5, -11.5, true, this.player.color, 1.2));
            }
        }

        if (!this.bossActive) {
            this.actScrollDistance += this.scrollSpeed;
            if (this.actScrollDistance >= this.actScrollTarget) {
                this.spawnBoss();
            }
        }

        if (!this.bossActive && Math.random() < 0.02 + this.currentStage * 0.005) {
            this.spawnEnemy();
        }

        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const b = this.bullets[i];
            b.x += b.vx;
            b.y += b.vy;
            if (b.y < -20 || b.x < -20 || b.x > CANVAS_WIDTH + 20) {
                b.active = false;
                this.bullets.splice(i, 1);
            }
        }

        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const e = this.enemies[i];
            if (e.isBoss) {
                this.updateBossLogic(e);
            } else {
                e.x += e.vx;
                e.y += e.vy;
                
                if (Math.random() < 0.01 + this.currentStage * 0.002) {
                    this.enemyFire(e);
                }

                if (e.y > CANVAS_HEIGHT + 30 || e.x < -30 || e.x > CANVAS_WIDTH + 30) {
                    this.enemies.splice(i, 1);
                }
            }
        }

        for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
            const eb = this.enemyBullets[i];
            eb.x += eb.vx;
            eb.y += eb.vy;
            if (eb.y > CANVAS_HEIGHT + 20 || eb.x < -20 || eb.x > CANVAS_WIDTH + 20) {
                eb.active = false;
                this.enemyBullets.splice(i, 1);
            }
        }

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.life -= 0.035;
            p.alpha = Math.max(0, p.life / p.maxLife);
            if (p.life <= 0) {
                p.active = false;
                this.particles.splice(i, 1);
            }
        }

        this.checkCollisions();
    }

    spawnBoss() {
        this.bossActive = true;
        sounds.playBlip();
        
        const isMainStageBoss = (this.currentAct === this.maxActs);
        this.bossHealth = 60 + this.currentStage * 40 + (isMainStageBoss ? 80 : 0);
        this.bossMaxHealth = this.bossHealth;

        this.enemies.push({
            x: CANVAS_WIDTH / 2,
            y: -100,
            targetY: 100,
            vx: 1.5,
            vy: 1.0,
            width: isMainStageBoss ? 110 : 80,
            height: isMainStageBoss ? 90 : 70,
            isBoss: true,
            isMainStage: isMainStageBoss,
            lastFireTime: 0,
            fireCooldown: 1200 - this.currentStage * 80,
            attackPhase: 0
        });
    }

    spawnEnemy() {
        const entrySide = Math.random() > 0.5 ? "top" : "diagonal";
        let e = {
            x: Math.random() * (CANVAS_WIDTH - 60) + 30,
            y: -30,
            radius: 12,
            hp: 1 + Math.floor(this.currentStage * 0.6),
            spriteIndex: Math.floor(Math.random() * ENEMY_TEMPLATES.length)
        };

        if (entrySide === "top") {
            e.vx = 0;
            e.vy = 2.0 + Math.random() * 2;
        } else {
            e.x = Math.random() > 0.5 ? 0 : CANVAS_WIDTH;
            e.vx = e.x === 0 ? 1.5 : -1.5;
            e.vy = 2.2;
        }
        
        this.enemies.push(e);
    }

    enemyFire(enemy) {
        const dx = this.player.x - enemy.x;
        const dy = this.player.y - enemy.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist === 0) return;
        
        const speedFactor = 2.2 + this.currentStage * 0.3;
        const vx = (dx / dist) * speedFactor;
        const vy = (dy / dist) * speedFactor;
        
        this.enemyBullets.push(this.getBullet(enemy.x, enemy.y + 10, vx, vy, false, "#ff3333"));
    }

    updateBossLogic(boss) {
        if (boss.y < boss.targetY) {
            boss.y += boss.vy;
            return;
        }

        boss.x += boss.vx;
        if (boss.x < 60 || boss.x > CANVAS_WIDTH - 60) {
            boss.vx *= -1;
        }

        if (this.bossFlashing > 0) this.bossFlashing--;

        const timeNow = Date.now();
        if (timeNow - boss.lastFireTime > boss.fireCooldown) {
            boss.lastFireTime = timeNow;
            
            boss.attackPhase = (boss.attackPhase + 1) % (boss.isMainStage ? 3 : 2);
            
            if (boss.attackPhase === 0) {
                sounds.playShoot();
                const count = 16 + this.currentStage * 2;
                const angleStep = (Math.PI * 2) / count;
                for (let i = 0; i < count; i++) {
                    const angle = i * angleStep;
                    const vx = Math.cos(angle) * 3;
                    const vy = Math.sin(angle) * 3;
                    this.enemyBullets.push(this.getBullet(boss.x, boss.y + 15, vx, vy, false, "#ffea00"));
                }
            } else if (boss.attackPhase === 1) {
                sounds.playShoot();
                const dx = this.player.x - boss.x;
                const dy = this.player.y - boss.y;
                const baseAngle = Math.atan2(dy, dx);
                
                const spreadCount = 5;
                const angleSpread = 0.18;
                for (let i = -2; i <= 2; i++) {
                    const angle = baseAngle + i * angleSpread;
                    const vx = Math.cos(angle) * 3.5;
                    const vy = Math.sin(angle) * 3.5;
                    this.enemyBullets.push(this.getBullet(boss.x, boss.y + 20, vx, vy, false, "#ff00ff"));
                }
            } else {
                sounds.playShoot();
                let angleOffset = (timeNow % 1000) / 1000 * Math.PI * 2;
                for (let i = 0; i < 4; i++) {
                    const angle = angleOffset + (i * Math.PI / 2);
                    const vx = Math.cos(angle) * 2.8;
                    const vy = Math.sin(angle) * 2.8;
                    this.enemyBullets.push(this.getBullet(boss.x, boss.y + 15, vx, vy, false, "#00ff77"));
                }
            }
        }
    }

    checkCollisions() {
        if (!this.player) return;

        const pRadius = this.keys["SHIFT"] ? 2 : this.player.radius;

        for (let bIdx = this.bullets.length - 1; bIdx >= 0; bIdx--) {
            const b = this.bullets[bIdx];
            for (let eIdx = this.enemies.length - 1; eIdx >= 0; eIdx--) {
                const e = this.enemies[eIdx];
                
                const dx = b.x - e.x;
                const dy = b.y - e.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                const limit = e.isBoss ? (boss => { return boss.width / 2; })(e) : e.radius;

                if (distance < limit + b.radius) {
                    sounds.playHit();
                    b.active = false;
                    this.bullets.splice(bIdx, 1);

                    if (e.isBoss) {
                        this.bossHealth -= b.power;
                        this.bossFlashing = 3;
                        this.bossFlashColor = "#ffea00";
                        if (this.bossHealth <= 0) {
                            this.triggerExplosion(e.x, e.y, e.isMainStage ? "#ffea00" : "#ff007f", 40);
                            this.enemies.splice(eIdx, 1);
                            this.score += e.isMainStage ? 5000 : 2000;
                            this.triggerStageClear();
                        }
                    } else {
                        e.hp -= b.power;
                        if (e.hp <= 0) {
                            this.triggerExplosion(e.x, e.y, "#39ff14", 10);
                            this.enemies.splice(eIdx, 1);
                            this.score += 150;
                        }
                    }
                    break;
                }
            }
        }

        for (let ebIdx = this.enemyBullets.length - 1; ebIdx >= 0; ebIdx--) {
            const eb = this.enemyBullets[ebIdx];
            const dx = eb.x - this.player.x;
            const dy = eb.y - this.player.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < eb.radius + pRadius) {
                sounds.playDamage();
                eb.active = false;
                this.enemyBullets.splice(ebIdx, 1);
                this.player.hp -= 1;
                
                this.triggerExplosion(this.player.x, this.player.y, "#ff3333", 8);

                if (this.player.hp <= 0) {
                    this.triggerExplosion(this.player.x, this.player.y, this.player.color, 30);
                    this.state = "GAME_OVER";
                    sounds.stopTheme();
                    if (this.score > this.highScore) {
                        this.highScore = this.score;
                    }
                }
            }
        }
    }

    triggerStageClear() {
        this.state = "STAGE_CLEAR";
        sounds.stopTheme();
        
        const actIndex = this.currentAct - 1;
        this.mapShipPos = { x: 50 + actIndex * 70, y: 300 };
        this.mapShipTarget = { x: 50 + (actIndex + 1) * 70, y: 300 };
        this.mapTransitionProgress = 0;
    }

    updateStageClear() {
        if (this.mapTransitionProgress < 1.0) {
            this.mapTransitionProgress += 0.015;
        }
    }

    // --- central Drawing Engine ---
    draw() {
        this.ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        if (this.state === "LOADING") {
            this.drawLoadingScreen();
        } else {
            // Gameplay scrolling backdrop slicing
            if (this.state !== "TITLE" && this.state !== "SHIP_SELECT") {
                this.drawParallaxBackground();
            }

            if (this.state === "TITLE") {
                this.drawTitleScreen();
            } else if (this.state === "SHIP_SELECT") {
                this.drawShipSelect();
            } else if (this.state === "PLAYING") {
                this.drawGameplay();
            } else if (this.state === "STAGE_CLEAR") {
                this.drawStageClear();
            } else if (this.state === "GAME_OVER") {
                this.drawGameOver();
            }
        }
    }

    drawLoadingScreen() {
        this.ctx.fillStyle = "#020205";
        this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        this.ctx.fillStyle = "#ff007f";
        this.ctx.font = "14px 'Press Start 2P', cursive";
        this.ctx.textAlign = "center";
        this.ctx.fillText("CHRONO TORRENT", CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 40);

        const barWidth = 240;
        const barHeight = 12;
        const x = CANVAS_WIDTH / 2 - barWidth / 2;
        const y = CANVAS_HEIGHT / 2;

        this.ctx.strokeStyle = "#00e5ff";
        this.ctx.strokeRect(x, y, barWidth, barHeight);

        const loadedPct = this.assetsLoaded / this.totalAssets;
        this.ctx.fillStyle = "#39ff14";
        this.ctx.fillRect(x + 2, y + 2, (barWidth - 4) * loadedPct, barHeight - 4);

        this.ctx.fillStyle = "#ccc";
        this.ctx.font = "13px 'Share Tech Mono', monospace";
        this.ctx.fillText(`LOADING DIGITAL ASSETS... ${Math.floor(loadedPct * 100)}%`, CANVAS_WIDTH / 2, y + 40);
    }

    drawParallaxBackground() {
        const bg = this.assets["background_1"]; 
        const fg = this.assets["foreground_1"]; 

        if (bg) {
            // Layer 1 (Stage 1 Space Clouds Background) - seamless vertical scroll
            let sy1 = Math.floor(this.yLayer1) % 1536;
            this.ctx.drawImage(bg, 0, sy1, 768, 1536 - sy1, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT * (1 - sy1 / 1536));
            if (sy1 > 0) {
                this.ctx.drawImage(bg, 0, 0, 768, sy1, 0, CANVAS_HEIGHT * (1 - sy1 / 1536), CANVAS_WIDTH, CANVAS_HEIGHT * (sy1 / 1536));
            }
        } else {
            this.ctx.fillStyle = "#050512";
            this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        }

        if (fg) {
            // Layer 2 (Stage 1 Foreground Grid/Atmosphere) - fast vertical scroll
            this.ctx.save();
            this.ctx.globalAlpha = 0.12; // Beautiful subtle HUD overlay transparency
            let sy2 = Math.floor(this.yLayer2) % 1536;
            this.ctx.drawImage(fg, 0, sy2, 768, 1536 - sy2, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT * (1 - sy2 / 1536));
            if (sy2 > 0) {
                this.ctx.drawImage(fg, 0, 0, 768, sy2, 0, CANVAS_HEIGHT * (1 - sy2 / 1536), CANVAS_WIDTH, CANVAS_HEIGHT * (sy2 / 1536));
            }
            this.ctx.restore();
        }
    }

    drawTitleScreen() {
        const sky = this.assets["Title"]; // Title Screen planet backdrop
        if (sky) {
            // Render the vertical cover art exactly covering the entire screen viewport
            this.ctx.drawImage(sky, 0, 0, 1792, 2400, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        } else {
            this.ctx.fillStyle = "#02020a";
            this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        }

        // Apply visual neon sweep glow lines
        const sweepY = (Date.now() / 3) % CANVAS_HEIGHT;
        this.ctx.fillStyle = "rgba(0, 229, 255, 0.05)";
        this.ctx.fillRect(0, sweepY, CANVAS_WIDTH, 6);

        // Logo Shimmer gradient overlays on top of the graphics
        this.ctx.save();
        this.ctx.textAlign = "center";
        this.ctx.font = "26px 'Press Start 2P', cursive";
        
        const gradient = this.ctx.createLinearGradient(0, 0, CANVAS_WIDTH, 0);
        const shift = Math.abs(Math.sin(this.chromeOffset)) * 0.6;
        gradient.addColorStop(0, "rgba(0, 229, 255, 0.3)");
        gradient.addColorStop(Math.max(0, shift - 0.15), "rgba(255, 255, 255, 0.85)");
        gradient.addColorStop(Math.min(1.0, shift + 0.15), "rgba(255, 0, 127, 0.3)");

        this.ctx.fillStyle = gradient;
        // Sweeps chrome reflections cleanly over the Earth Title Art logo area
        this.ctx.fillText("CHRONO", CANVAS_WIDTH / 2, 130);
        this.ctx.fillText("TORRENT", CANVAS_WIDTH / 2, 180);
        this.ctx.restore();

        // 2. Active anti-aircraft tracers shooting up from Earth's curve
        this.ctx.save();
        this.tracers.forEach(t => {
            this.ctx.strokeStyle = `rgba(255, 110, 0, ${t.alpha})`;
            this.ctx.lineWidth = 2.5;
            this.ctx.beginPath();
            // Shoot vectors vertically/diagonally upwards
            this.ctx.moveTo(t.x, CANVAS_HEIGHT - t.y);
            this.ctx.lineTo(t.x - t.vx * 2, CANVAS_HEIGHT - (t.y + t.vy * 2));
            this.ctx.stroke();
        });
        this.ctx.restore();

        // 3. Blinking attract prompt
        const alpha = Math.abs(Math.sin(this.titleBlinkTime));
        this.ctx.fillStyle = `rgba(57, 255, 20, ${alpha})`;
        this.ctx.font = "12px 'Press Start 2P', cursive";
        this.ctx.textAlign = "center";
        this.ctx.fillText("PRESS SPACE TO INITIATE", CANVAS_WIDTH / 2, CANVAS_HEIGHT - 120);

        // Details footer
        this.ctx.fillStyle = "#ccc";
        this.ctx.font = "14px 'Share Tech Mono', monospace";
        this.ctx.fillText("© 2026 DEEPMIND RETRO STUDIOS", CANVAS_WIDTH / 2, CANVAS_HEIGHT - 40);
        this.ctx.fillText("ALL SYSTEMS NOMINAL", CANVAS_WIDTH / 2, CANVAS_HEIGHT - 20);
    }

    drawShipSelect() {
        const terminalBezel = this.assets["Ship_Select"]; // Select console cockpit bezel dashboard
        if (terminalBezel) {
            // Draw the full cockpit dashboard console across the entire 800x600 canvas
            this.ctx.drawImage(terminalBezel, 0, 0, 2816, 1536, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        } else {
            this.ctx.strokeStyle = "rgba(0, 229, 255, 0.4)";
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 30, 90, 0, Math.PI * 2);
            this.ctx.stroke();
        }

        const sweepY = (Date.now() / 4) % CANVAS_HEIGHT;
        this.ctx.fillStyle = "rgba(57, 255, 20, 0.06)";
        this.ctx.fillRect(0, sweepY, CANVAS_WIDTH, 4);

        this.ctx.fillStyle = "rgba(0, 229, 255, 0.2)";
        this.ctx.font = "9px 'Press Start 2P', cursive";
        this.matrixChars.forEach(ch => {
            this.ctx.fillStyle = `rgba(0, 229, 255, ${ch.opacity})`;
            this.ctx.fillText(ch.text, ch.x, ch.y);
        });

        this.ctx.fillStyle = "#ff007f";
        this.ctx.font = "13px 'Press Start 2P', cursive";
        this.ctx.textAlign = "center";
        this.ctx.fillText("FIGHTER SELECTION DIVISION", CANVAS_WIDTH / 2, 60);

        const activeShip = SHIPS[this.selectedShipIndex];
        const hoverOffset = 6 * Math.sin(this.hoverTime);
        const shipX = CANVAS_WIDTH / 2;
        const shipY = CANVAS_HEIGHT / 2 - 40 + hoverOffset;

        // Slice selected animated fighter out of player_ships.png
        const playerSheet = this.assets["player_ships"];
        if (playerSheet) {
            const f = this.animFrame;
            const sprite = PLAYER_SHIP_FRAMES[activeShip.spriteIndex][f];
            // Scale and center the ship nicely above the radar circle
            this.ctx.drawImage(playerSheet, sprite.x, sprite.y, sprite.w, sprite.h, shipX - 32, shipY - 38, 64, 76);
        } else {
            this.ctx.fillStyle = activeShip.color;
            this.ctx.beginPath();
            this.ctx.moveTo(shipX, shipY - 24);
            this.ctx.lineTo(shipX + 20, shipY + 16);
            this.ctx.lineTo(shipX - 20, shipY + 16);
            this.ctx.closePath();
            this.ctx.fill();
        }

        // Engine Thruster flame
        this.ctx.fillStyle = Math.random() > 0.5 ? "#ffae00" : "#ff3c00";
        this.ctx.beginPath();
        this.ctx.arc(shipX, shipY + 28, 4 + Math.random() * 6, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.fillStyle = activeShip.color;
        this.ctx.font = "14px 'Press Start 2P', cursive";
        this.ctx.fillText(activeShip.name, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 80);

        this.ctx.fillStyle = "#fff";
        this.ctx.font = "12px 'Press Start 2P', cursive";
        this.ctx.fillText(activeShip.description, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 105);

        const statsYStart = CANVAS_HEIGHT / 2 + 130;
        const keys = ["attack", "armor", "speed"];
        keys.forEach((stat, idx) => {
            const currentVal = this.statsProgress[stat];
            const maxVal = 10;
            const barWidth = 150;
            const barHeight = 8;
            const bx = CANVAS_WIDTH / 2 - 20;
            const by = statsYStart + idx * 24;

            this.ctx.fillStyle = "#888";
            this.ctx.font = "10px 'Press Start 2P', cursive";
            this.ctx.textAlign = "right";
            this.ctx.fillText(stat.toUpperCase(), bx - 15, by + 8);

            this.ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
            this.ctx.strokeRect(bx, by, barWidth, barHeight);

            this.ctx.fillStyle = "#39ff14";
            const filledWidth = (currentVal / maxVal) * barWidth;
            this.ctx.fillRect(bx + 1, by + 1, Math.max(0, filledWidth - 2), barHeight - 2);
        });

        this.ctx.fillStyle = "#ccc";
        this.ctx.font = "11px 'Press Start 2P', cursive";
        this.ctx.textAlign = "center";
        this.ctx.fillText("USE [A/D] TO SWAP - [SPACE] TO DEPLOY", CANVAS_WIDTH / 2, CANVAS_HEIGHT - 40);
    }

    drawGameplay() {
        if (!this.player) return;

        // 1. Draw Player ship by slicing it out of player_ships.png
        const activeShip = SHIPS[this.selectedShipIndex];
        const playerSheet = this.assets["player_ships"];
        if (playerSheet) {
            const f = this.animFrame;
            const sprite = PLAYER_SHIP_FRAMES[activeShip.spriteIndex][f];
            this.ctx.drawImage(playerSheet, sprite.x, sprite.y, sprite.w, sprite.h, this.player.x - 32, this.player.y - 38, 64, 76);
        } else {
            this.ctx.fillStyle = this.player.color;
            this.ctx.beginPath();
            this.ctx.arc(this.player.x, this.player.y, this.player.radius, 0, Math.PI * 2);
            this.ctx.fill();
        }

        // Draw Player core hitbox indicators when Shift is held
        if (this.keys["SHIFT"]) {
            this.ctx.save();
            this.ctx.fillStyle = "#00e5ff";
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = "#00e5ff";
            this.ctx.beginPath();
            this.ctx.arc(this.player.x, this.player.y, 3.5, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        }

        // 2. Draw Bullets as neon vector glowing circles
        this.bullets.forEach(b => {
            this.ctx.save();
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = b.color;
            this.ctx.fillStyle = b.color;
            this.ctx.beginPath();
            this.ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        });

        // 3. Draw Enemies & Bosses
        const enemySheet = this.assets["enemies"];
        this.enemies.forEach(e => {
            if (e.isBoss) {
                this.ctx.save();
                this.ctx.shadowBlur = 15;
                this.ctx.shadowColor = e.isMainStage ? "#ff007f" : "#ffea00";
                
                const color = this.bossFlashing > 0 ? "#ffffff" : (e.isMainStage ? "#ff007f" : "#ffea00");
                this.ctx.strokeStyle = color;
                this.ctx.lineWidth = 3;
                
                // Draw ship body outline (cool steampunk / cyber cruiser)
                this.ctx.beginPath();
                const w = e.width;
                const h = e.height;
                this.ctx.moveTo(e.x, e.y - h/2); // Nose
                this.ctx.lineTo(e.x + w/4, e.y - h/4);
                this.ctx.lineTo(e.x + w/2, e.y + h/6); // Wingtip right
                this.ctx.lineTo(e.x + w/3, e.y + h/2); // Engine right
                this.ctx.lineTo(e.x - w/3, e.y + h/2); // Engine left
                this.ctx.lineTo(e.x - w/2, e.y + h/6); // Wingtip left
                this.ctx.lineTo(e.x - w/4, e.y - h/4);
                this.ctx.closePath();
                this.ctx.stroke();
                
                // Draw inner energy core
                this.ctx.fillStyle = "rgba(0, 229, 255, 0.15)";
                this.ctx.fill();
                
                // Draw a central glowing orb/core
                this.ctx.fillStyle = "#00e5ff";
                this.ctx.beginPath();
                this.ctx.arc(e.x, e.y, 10 + Math.sin(Date.now() / 100) * 3, 0, Math.PI * 2);
                this.ctx.fill();
                
                // Draw glowing wings details / vector lines
                this.ctx.strokeStyle = "#00e5ff";
                this.ctx.lineWidth = 1.5;
                this.ctx.beginPath();
                this.ctx.moveTo(e.x - w/4, e.y);
                this.ctx.lineTo(e.x + w/4, e.y);
                this.ctx.moveTo(e.x, e.y - h/2);
                this.ctx.lineTo(e.x, e.y + h/3);
                this.ctx.stroke();
                
                // Pulsating forcefield / shield
                this.ctx.strokeStyle = "rgba(57, 255, 20, 0.4)";
                this.ctx.lineWidth = 2;
                this.ctx.beginPath();
                this.ctx.arc(e.x, e.y, Math.max(w, h) * 0.7 + Math.sin(Date.now() / 150) * 4, 0, Math.PI * 2);
                this.ctx.stroke();
                
                this.ctx.restore();
            } else {
                if (enemySheet) {
                    const template = ENEMY_TEMPLATES[e.spriteIndex !== undefined ? e.spriteIndex : 0];
                    this.ctx.drawImage(enemySheet, template.sx, template.sy, template.sw, template.sh, e.x - 18, e.y - 15, 36, 30);
                } else {
                    this.ctx.fillStyle = "#39ff14";
                    this.ctx.beginPath();
                    this.ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
                    this.ctx.fill();
                }
            }
        });

        // 4. Draw Enemy Bullets as neon vector glowing circles
        this.enemyBullets.forEach(eb => {
            this.ctx.save();
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = eb.color;
            this.ctx.fillStyle = eb.color;
            this.ctx.beginPath();
            this.ctx.arc(eb.x, eb.y, eb.radius, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        });

        // 5. Draw FX Particles dynamically animated from bullets.png (our effects sheet)
        const fxSheet = this.assets["bullets"];
        this.particles.forEach(p => {
            if (fxSheet) {
                this.ctx.save();
                this.ctx.globalAlpha = p.alpha;
                const frame = Math.floor((p.maxLife - p.life) * 10) % 6;
                const sx = 120 + frame * 114;
                const sy = 476;
                const sw = 104;
                const sh = 124;
                this.ctx.drawImage(fxSheet, sx, sy, sw, sh, p.x - 20, p.y - 20, 40, 40);
                this.ctx.restore();
            } else {
                this.ctx.save();
                this.ctx.globalAlpha = p.alpha;
                this.ctx.fillStyle = p.color;
                this.ctx.fillRect(p.x, p.y, 3, 3);
                this.ctx.restore();
            }
        });

        this.drawHUD();
    }

    drawHUD() {
        this.ctx.fillStyle = "#fff";
        this.ctx.font = "8px 'Press Start 2P', cursive";
        this.ctx.textAlign = "left";
        this.ctx.fillText("SCORE", 15, 20);
        this.ctx.fillText(String(this.score).padStart(6, "0"), 15, 32);

        this.ctx.textAlign = "right";
        this.ctx.fillText("HI-SCORE", CANVAS_WIDTH - 15, 20);
        this.ctx.fillText(String(this.highScore).padStart(6, "0"), CANVAS_WIDTH - 15, 32);

        this.ctx.textAlign = "center";
        this.ctx.fillText(`STAGE ${this.currentStage} ACT ${this.currentAct}`, CANVAS_WIDTH / 2, 20);

        const maxHp = this.player.maxHp;
        const hp = this.player.hp;
        const barWidth = 80;
        const barHeight = 6;
        const bx = 15;
        const by = 48;

        this.ctx.fillStyle = "#888";
        this.ctx.font = "7px 'Press Start 2P', cursive";
        this.ctx.textAlign = "left";
        this.ctx.fillText("HP", bx, by - 4);

        this.ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
        this.ctx.strokeRect(bx, by, barWidth, barHeight);

        this.ctx.fillStyle = hp > 3 ? "#39ff14" : "#ff3333";
        const hpPct = Math.max(0, hp / maxHp);
        this.ctx.fillRect(bx + 1, by + 1, (barWidth - 2) * hpPct, barHeight - 2);

        if (this.bossActive && this.enemies.length > 0) {
            const boss = this.enemies.find(item => item.isBoss);
            if (boss) {
                const bossBarWidth = 280;
                const bossBarHeight = 8;
                const bbx = CANVAS_WIDTH / 2 - bossBarWidth / 2;
                const bby = 60;

                this.ctx.fillStyle = "#ff007f";
                this.ctx.font = "7px 'Press Start 2P', cursive";
                this.ctx.textAlign = "center";
                this.ctx.fillText(boss.isMainStage ? "STAGE BOMBARDER BOSS" : "SECTOR MINIBOSS COMMANDER", CANVAS_WIDTH / 2, bby - 5);

                this.ctx.strokeStyle = "rgba(255, 0, 127, 0.4)";
                this.ctx.strokeRect(bbx, bby, bossBarWidth, bossBarHeight);

                this.ctx.fillStyle = "#ff007f";
                const bossPct = Math.max(0, this.bossHealth / this.bossMaxHealth);
                this.ctx.fillRect(bbx + 1, bby + 1, (bossBarWidth - 2) * bossPct, bossBarHeight - 2);
            }
        }
    }

    drawStageClear() {
        this.ctx.fillStyle = "rgba(2, 2, 5, 0.85)";
        this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        this.ctx.fillStyle = "#39ff14";
        this.ctx.font = "18px 'Press Start 2P', cursive";
        this.ctx.textAlign = "center";
        this.ctx.fillText("ACT COMPLETED!", CANVAS_WIDTH / 2, 120);

        this.ctx.fillStyle = "#fff";
        this.ctx.font = "12px 'Press Start 2P', cursive";
        this.ctx.fillText(`BONUS TALLY`, CANVAS_WIDTH / 2, 170);

        this.ctx.fillStyle = "#00e5ff";
        this.ctx.font = "14px 'Press Start 2P', cursive";
        this.ctx.fillText(`+${this.currentAct * 1000} SYSTEM PTS`, CANVAS_WIDTH / 2, 210);

        this.ctx.strokeStyle = "rgba(0, 229, 255, 0.25)";
        this.ctx.lineWidth = 3;
        this.ctx.setLineDash([5, 5]);
        this.ctx.beginPath();
        this.ctx.moveTo(50, 320);
        this.ctx.lineTo(380, 320);
        this.ctx.stroke();
        this.ctx.setLineDash([]);

        for (let i = 0; i < this.maxActs; i++) {
            const nx = 50 + i * 70;
            const ny = 320;
            const completed = i < this.currentAct;

            this.ctx.fillStyle = completed ? "#39ff14" : "#444";
            this.ctx.beginPath();
            this.ctx.arc(nx, ny, 10, 0, Math.PI * 2);
            this.ctx.fill();

            this.ctx.strokeStyle = completed ? "#fff" : "#111";
            this.ctx.stroke();

            this.ctx.fillStyle = "#fff";
            this.ctx.font = "8px 'Press Start 2P', cursive";
            this.ctx.fillText(`A${i+1}`, nx, ny + 25);
        }

        const curX = this.mapShipPos.x + (this.mapShipTarget.x - this.mapShipPos.x) * this.mapTransitionProgress;
        const curY = this.mapShipPos.y + (this.mapShipTarget.y - this.mapShipPos.y) * this.mapTransitionProgress;
        
        this.ctx.fillStyle = "#ff007f";
        this.ctx.beginPath();
        this.ctx.moveTo(curX + 12, curY);
        this.ctx.lineTo(curX - 6, curY - 8);
        this.ctx.lineTo(curX - 6, curY + 8);
        this.ctx.closePath();
        this.ctx.fill();

        if (this.mapTransitionProgress >= 1.0) {
            const alpha = Math.abs(Math.sin(Date.now() / 250));
            this.ctx.fillStyle = `rgba(57, 255, 20, ${alpha})`;
            this.ctx.font = "11px 'Press Start 2P', cursive";
            this.ctx.fillText("PRESS SPACE FOR DEPLOYMENT", CANVAS_WIDTH / 2, CANVAS_HEIGHT - 100);
        }
    }

    drawGameOver() {
        this.ctx.fillStyle = "rgba(11, 2, 5, 0.85)";
        this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        this.ctx.fillStyle = "#ff3333";
        this.ctx.font = "22px 'Press Start 2P', cursive";
        this.ctx.textAlign = "center";
        this.ctx.fillText("FIGHTER DESTROYED", CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 60);

        this.ctx.fillStyle = "#fff";
        this.ctx.font = "11px 'Press Start 2P', cursive";
        this.ctx.fillText(`FINAL SCORE: ${String(this.score).padStart(6, "0")}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
        
        this.ctx.fillStyle = "#ffea00";
        this.ctx.fillText(`HIGH SCORE: ${String(this.highScore).padStart(6, "0")}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 25);

        const alpha = Math.abs(Math.sin(Date.now() / 300));
        this.ctx.fillStyle = `rgba(57, 255, 20, ${alpha})`;
        this.ctx.font = "10px 'Press Start 2P', cursive";
        this.ctx.fillText("PRESS SPACE TO REDEPLOY", CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 100);
    }
}

// Instantiate engine when document fully compiles
window.onload = () => {
    window.game = new GameEngine();
};
