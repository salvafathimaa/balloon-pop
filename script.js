class BalloonGame {
    constructor() {
        this.score = 0;
        this.lives = 3;
        this.isPlaying = false;
        this.spawnRate = 1000; // ms
        this.lastSpawnTime = 0;
        this.nextSpawnTime = 0;
        this.balloons = [];
        this.gameContainer = document.getElementById('game-container');
        this.scoreEl = document.getElementById('score');
        this.livesEl = document.getElementById('lives');
        this.finalScoreEl = document.getElementById('final-score');
        
        // Screens
        this.startScreen = document.getElementById('start-screen');
        this.gameOverScreen = document.getElementById('game-over-screen');
        
        // Buttons
        document.getElementById('start-btn').addEventListener('click', () => this.startGame());
        document.getElementById('restart-btn').addEventListener('click', () => this.startGame());
        
        // Audio Context (created on first interaction)
        this.audioCtx = null;

        // Loop binding
        this.gameLoop = this.gameLoop.bind(this);
    }

    initAudio() {
        if (!this.audioCtx) {
            this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.audioCtx.state === 'suspended') {
            this.audioCtx.resume();
        }
    }

    playPopSound() {
        if (!this.audioCtx) return;
        
        const osc = this.audioCtx.createOscillator();
        const gainNode = this.audioCtx.createGain();
        
        osc.frequency.value = 400 + Math.random() * 200; // Random 'pop' pitch
        osc.type = 'sine';
        
        // Envelope for short pop
        gainNode.gain.setValueAtTime(0.1, this.audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.1);
        
        osc.connect(gainNode);
        gainNode.connect(this.audioCtx.destination);
        
        osc.start();
        osc.stop(this.audioCtx.currentTime + 0.1);
    }

    startGame() {
        this.initAudio();
        this.score = 0;
        this.lives = 3;
        this.spawnRate = 1500;
        this.isPlaying = true;
        this.balloons = [];
        
        // Clear existing balloons
        const existing = document.querySelectorAll('.balloon, .particle');
        existing.forEach(el => el.remove());

        // Update UI
        this.updateHUD();
        this.startScreen.classList.add('hidden');
        this.gameOverScreen.classList.add('hidden');
        
        requestAnimationFrame(this.gameLoop);
    }

    gameOver() {
        this.isPlaying = false;
        this.finalScoreEl.innerText = this.score;
        this.gameOverScreen.classList.remove('hidden');
    }

    updateHUD() {
        this.scoreEl.innerText = this.score;
        let livesStr = '';
        for(let i=0; i<this.lives; i++) livesStr += '❤️';
        this.livesEl.innerText = livesStr;
    }

    spawnBalloon() {
        const balloon = document.createElement('div');
        balloon.classList.add('balloon');
        
        // Random properties
        const colors = ['#FF1744', '#00E676', '#2979FF', '#FFEA00', '#D500F9', '#FF9100'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        const size = 50 + Math.random() * 30; // 50-80px
        const left = 5 + Math.random() * 90; // 5-95% viewport width
        const duration = 4 + Math.random() * 4; // 4-8s float time
        
        balloon.style.setProperty('--balloon-color', color);
        balloon.style.width = `${size}px`;
        balloon.style.height = `${size * 1.2}px`;
        balloon.style.left = `${left}%`;
        balloon.style.animationDuration = `${duration}s`;
        
        // Click handler
        balloon.addEventListener('pointerdown', (e) => {
            if(!this.isPlaying) return;
            this.popBalloon(balloon, e.clientX, e.clientY, color);
        });

        // Add to DOM and tracking
        this.gameContainer.appendChild(balloon);
        
        // Auto-remove when animation ends (missed balloon)
        balloon.addEventListener('animationend', () => {
            if (balloon.parentNode && this.isPlaying) {
                balloon.remove();
                this.loseLife();
            }
        });
    }

    popBalloon(el, x, y, color) {
        el.remove();
        this.score += 10;
        
        // Difficulty ramp up
        if (this.score % 50 === 0 && this.spawnRate > 500) {
            this.spawnRate -= 50;
        }

        this.updateHUD();
        this.playPopSound();
        this.createParticles(x, y, color);
    }

    createParticles(x, y, color) {
        for (let i = 0; i < 8; i++) {
            const p = document.createElement('div');
            p.classList.add('particle');
            p.style.setProperty('--p-color', color);
            p.style.left = `${x}px`;
            p.style.top = `${y}px`;
            
            // Random direction
            const angle = Math.random() * Math.PI * 2;
            const velocity = 50 + Math.random() * 100;
            const dx = Math.cos(angle) * velocity + 'px';
            const dy = Math.sin(angle) * velocity + 'px';
            
            p.style.setProperty('--dx', dx);
            p.style.setProperty('--dy', dy);
            
            this.gameContainer.appendChild(p);
            
            p.addEventListener('animationend', () => p.remove());
        }
    }

    loseLife() {
        this.lives--;
        this.updateHUD();
        if (this.lives <= 0) {
            this.gameOver();
        }
    }

    gameLoop(timestamp) {
        if (!this.isPlaying) return;

        if (timestamp > this.nextSpawnTime) {
            this.spawnBalloon();
            this.nextSpawnTime = timestamp + this.spawnRate;
        }

        requestAnimationFrame(this.gameLoop);
    }
}

// Initialize
window.addEventListener('DOMContentLoaded', () => {
    new BalloonGame();
});
