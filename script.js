document.addEventListener('DOMContentLoaded', () => {
    // --- 音声要素の取得 ---
    const bgm = document.getElementById('bgm');
    const seBtn = document.getElementById('se-btn');
    const seSwipe = document.getElementById('se-swipe');

    // 効果音再生用ヘルパー関数
    function playBtnSe() {
        seBtn.currentTime = 0;
        seBtn.play().catch(e => console.log('Audio error:', e));
    }
    function playSwipeSe() {
        seSwipe.currentTime = 0;
        seSwipe.play().catch(e => console.log('Audio error:', e));
    }

    // --- 画面要素 ---
    const sLetter   = document.getElementById('screen-letter');
    const sMessage  = document.getElementById('screen-message');
    const sPresent  = document.getElementById('screen-present');
    const sShortEnd = document.getElementById('screen-short-end');
    const sTetris   = document.getElementById('screen-tetris');
    const sLongMsg  = document.getElementById('screen-long-msg');

    // --- 1. 手紙スワイプ開封 ---
    let startY = 0;
    let isDragging = false;
    const letterWrapper = document.querySelector('.envelope-wrapper');
    const letterPaper   = document.querySelector('.letter-paper');

    letterWrapper.addEventListener('pointerdown', (e) => {
        startY = e.clientY;
        isDragging = true;
        letterPaper.style.transition = 'none';
        // ユーザーアクションを検知した瞬間からBGM再生開始
        bgm.play().catch(e => console.log('BGM error:', e));
    });

    window.addEventListener('pointermove', (e) => {
        if (!isDragging) return;
        const diffY = e.clientY - startY;
        if (diffY < 0) {
            letterPaper.style.transform = `translateY(${diffY}px)`;
            if (diffY < -120) {
                isDragging = false;
                playSwipeSe(); // スワイプ効果音
                letterPaper.style.transition = 'transform 0.5s ease';
                letterPaper.style.transform = 'translateY(-200px)';
                setTimeout(() => {
                    sLetter.classList.remove('active');
                    sMessage.classList.add('active');
                }, 800);
            }
        }
    });

    window.addEventListener('pointerup', () => {
        if (!isDragging) return;
        isDragging = false;
        letterPaper.style.transition = 'transform 0.3s ease';
        letterPaper.style.transform = 'translateY(0px)';
    });

    // --- 2. メッセージ -> プレゼント箱 ---
    document.getElementById('btn-to-present').addEventListener('click', () => {
        playBtnSe(); // ボタン効果音
        sMessage.classList.remove('active');
        sPresent.classList.add('active');
    });

    // --- 3. プレゼント開封 -> エンディング ---
    const presentWrapper = document.getElementById('present-wrapper');
    document.getElementById('present-box').addEventListener('click', () => {
        if (presentWrapper.classList.contains('open')) return;
        presentWrapper.classList.add('open');
        document.getElementById('present-title').innerHTML = 'SURPRISE!!';
        setTimeout(() => {
            document.getElementById('btn-finish').classList.add('show');
        }, 2500);
    });

    document.getElementById('btn-finish').addEventListener('click', () => {
        playBtnSe(); // ボタン効果音
        sPresent.classList.remove('active');
        sShortEnd.classList.add('active');
        setTimeout(() => {
            sShortEnd.classList.remove('active');
            sTetris.classList.add('active');
            startAITetris();
        }, 3500);
    });

    // --- 4. 2段階スワイプ（長文＆キラキラエンド） ---
    const swipeHint       = document.getElementById('swipe-hint');
    const longMsgContainer = document.getElementById('long-msg-container');
    const finalSparkle    = document.getElementById('final-sparkle-container');
    let msgStartY = 0;
    let msgDragging = false;
    let swipeStep = 0; // 0:初期, 1:長文表示中, 2:キラキラ表示

    sLongMsg.addEventListener('pointerdown', (e) => {
        msgStartY = e.clientY;
        msgDragging = true;
    });

    window.addEventListener('pointermove', (e) => {
        if (!msgDragging || !sLongMsg.classList.contains('active')) return;
        const diffY = e.clientY - msgStartY;
        if (diffY < -50) {
            msgDragging = false;
            if (swipeStep === 0) {
                swipeStep = 1;
                playSwipeSe(); // スワイプ効果音
                longMsgContainer.classList.add('slided');
                swipeHint.style.opacity = '0';
            } else if (swipeStep === 1) {
                swipeStep = 2;
                playSwipeSe(); // スワイプ効果音
                longMsgContainer.classList.add('slided-out');
                setTimeout(() => {
                    finalSparkle.classList.add('show');
                }, 600);
            }
        }
    });

    window.addEventListener('pointerup', () => {
        msgDragging = false;
    });

    // --- 最初に戻るリセットボタン ---
    document.getElementById('btn-restart').addEventListener('click', () => {
        playBtnSe(); // ボタン効果音

        // BGMを止めて最初に戻す
        bgm.pause();
        bgm.currentTime = 0;

        sLongMsg.classList.remove('active');
        sLetter.classList.add('active');

        // 全状態初期化
        swipeStep = 0;
        longMsgContainer.classList.remove('slided', 'slided-out');
        finalSparkle.classList.remove('show');
        swipeHint.style.opacity = '1';
        document.getElementById('balloon-container').innerHTML = '';

        letterPaper.style.transition = 'none';
        letterPaper.style.transform = 'translateY(0px)';
        presentWrapper.classList.remove('open');
        document.getElementById('btn-finish').classList.remove('show');
        document.getElementById('present-title').innerHTML = 'TAP THE GIFT!';

        const canvas = document.getElementById('tetris-canvas');
        canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    });

    // --- 風船無限湧きシステム ---
    function spawnBalloon() {
        if (!sLongMsg.classList.contains('active')) return;
        const container = document.getElementById('balloon-container');
        const viewer = document.createElement('model-viewer');
        viewer.src = 'balloon.glb';
        viewer.className = 'continuous-balloon';
        viewer.setAttribute('auto-rotate', '');
        viewer.setAttribute('shadow-intensity', '0');

        viewer.style.left = Math.random() * 80 + '%';
        const scale = 0.4 + Math.random() * 0.6;
        viewer.style.transform = `scale(${scale})`;
        container.appendChild(viewer);

        requestAnimationFrame(() => {
            const duration = 5 + Math.random() * 5;
            viewer.style.transition = `transform ${duration}s linear`;
            viewer.style.transform = `scale(${scale}) translateY(-130vh)`;
        });

        setTimeout(() => {
            if (viewer.parentNode) viewer.parentNode.removeChild(viewer);
        }, 10000);
    }
    setInterval(spawnBalloon, 700);

    // --------------------------------------------------------
    // ★ 5. AI テトリスエンジン (ケーキ＆煙エフェクト)
    // --------------------------------------------------------
    function startAITetris() {
        const canvas    = document.getElementById('tetris-canvas');
        const ctx       = canvas.getContext('2d');
        const container = document.getElementById('app-container');

        canvas.width  = container.clientWidth;
        canvas.height = container.clientHeight;
        const COLS       = 20;
        const BLOCK_SIZE = canvas.width / COLS;
        const ROWS       = Math.ceil(canvas.height / BLOCK_SIZE);

        let board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
        let startTime      = Date.now();
        let isClearing     = false;
        let clearStartTime = 0;

        const colors = [
            'transparent',
            '#A2D5F2',
            '#8B5A2B',
            '#FFF0F5',
            '#FF3333',
            '#FFFFFF',
            '#FFD700',
            '#FF8C00'
        ];

        const cakeMap = [
            '00000000000000000000',
            '00000000000000000000',
            '00000000000000000000',
            '00000000000000000000',
            '00000700070007000000',
            '00007670767076700000',
            '00000600060006000000',
            '00000500050005000000',
            '00000500050005000000',
            '00000500050005000000',
            '00033333333333333000',
            '00034433344333443000',
            '00033333333333333000',
            '00022222222222222000',
            '00022222222222222000',
            '00022222222222222000',
            '00033333333333333000',
            '00022222222222222000',
            '00022222222222222000',
            '00022222222222222000',
            '00033333333333333000',
            '00111111111111111100',
            '01111111111111111110',
            '00000000000000000000'
        ];

        const startY = Math.floor((ROWS - 24) / 2);
        let targets = [];

        for (let r = 0; r < 24; r++) {
            for (let c = 0; c < 20; c++) {
                const colorCode = parseInt(cakeMap[r][c], 10);
                if (colorCode > 0) targets.push({ r: startY + r, c, color: colorCode });
            }
        }
        targets.sort(() => Math.random() - 0.5);

        for (let c = 0; c < COLS; c++) {
            board[ROWS - 1][c] = Math.floor(Math.random() * 7) + 1;
            board[ROWS - 2][c] = Math.floor(Math.random() * 7) + 1;
        }

        let fallingPieces = [];
        let smokeParticles = [];
        let completed      = false;
        let smokeSpawned   = false;
        let spawnedCount   = 0;

        function drawBlock(x, y, colorIdx, scale = 1, rotation = 0, offsetX = 0, offsetY = 0) {
            if (colorIdx === 0) return;
            const px   = x * BLOCK_SIZE + offsetX;
            const py   = y * BLOCK_SIZE + offsetY;
            const size = BLOCK_SIZE * scale;
            const off  = (BLOCK_SIZE - size) / 2;

            ctx.save();
            ctx.translate(px + BLOCK_SIZE / 2, py + BLOCK_SIZE / 2);
            ctx.rotate(rotation);
            ctx.translate(-(px + BLOCK_SIZE / 2), -(py + BLOCK_SIZE / 2));

            ctx.fillStyle = colors[colorIdx];
            ctx.fillRect(px + off, py + off, size, size);
            ctx.fillStyle = 'rgba(255,255,255,0.3)';
            ctx.fillRect(px + off, py + off, size, 2);
            ctx.fillRect(px + off, py + off, 2, size);
            ctx.strokeStyle = 'rgba(0,0,0,0.5)';
            ctx.strokeRect(px + off, py + off, size, size);

            ctx.restore();
        }

        function update() {
            if (completed) return;
            const now     = Date.now();
            const elapsed = now - startTime;

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // グリッド
            ctx.strokeStyle = 'rgba(255,255,255,0.05)';
            ctx.lineWidth   = 1;
            for (let r = 0; r <= ROWS; r++) {
                ctx.beginPath();
                ctx.moveTo(0, r * BLOCK_SIZE);
                ctx.lineTo(canvas.width, r * BLOCK_SIZE);
                ctx.stroke();
            }
            for (let c = 0; c <= COLS; c++) {
                ctx.beginPath();
                ctx.moveTo(c * BLOCK_SIZE, 0);
                ctx.lineTo(c * BLOCK_SIZE, canvas.height);
                ctx.stroke();
            }

            if (elapsed > 500 && elapsed < 1500 && !isClearing) {
                isClearing     = true;
                clearStartTime = now;
            }

            if (isClearing) {
                const clearElapsed = now - clearStartTime;
                for (let r = ROWS - 2; r <= ROWS - 1; r++) {
                    for (let c = 0; c < COLS; c++) {
                        const delay = (COLS - 1 - c) * 30;
                        const p     = Math.max(0, Math.min(1, (clearElapsed - delay) / 300));
                        const scale = 1 - p;
                        if (scale > 0) {
                            drawBlock(c, r, board[r][c], scale);
                        } else {
                            board[r][c] = 0;
                        }
                    }
                }
                if (clearElapsed > 1000) isClearing = false;
            } else {
                if (elapsed >= 10500 && !smokeSpawned) {
                    for (let r = 0; r < ROWS; r++) {
                        for (let c = 0; c < COLS; c++) {
                            if (board[r][c] === 6 || board[r][c] === 7) {
                                board[r][c] = 0;
                                for (let i = 0; i < 4; i++) {
                                    smokeParticles.push({
                                        x: c * BLOCK_SIZE + BLOCK_SIZE / 2,
                                        y: r * BLOCK_SIZE + BLOCK_SIZE / 2,
                                        vx: (Math.random() - 0.5) * 1.5,
                                        vy: -Math.random() * 1.5 - 0.5,
                                        life: 0,
                                        maxLife: 60 + Math.random() * 40,
                                        size: BLOCK_SIZE * 0.6
                                    });
                                }
                            }
                        }
                    }
                    smokeSpawned = true;
                }

                // ケーキ描画＋揺れ
                for (let r = 0; r < ROWS; r++) {
                    for (let c = 0; c < COLS; c++) {
                        if (!board[r][c]) continue;
                        let ox = 0, oy = 0;
                        let drawColor = board[r][c];
                        if ((drawColor === 6 || drawColor === 7) &&
                            elapsed > 8500 && elapsed < 10500) {
                            ox = Math.sin(elapsed / 100 + r * c) * (BLOCK_SIZE * 0.15);
                            oy = -Math.abs(Math.cos(elapsed / 150 + c)) * (BLOCK_SIZE * 0.1);
                            if (Math.random() < 0.1) drawColor = drawColor === 6 ? 7 : 6;
                        }
                        drawBlock(c, r, drawColor, 1, 0, ox, oy);
                    }
                }

                // 煙エフェクト
                for (let i = 0; i < smokeParticles.length; i++) {
                    const p = smokeParticles[i];
                    p.life++;
                    p.x += p.vx;
                    p.y += p.vy;
                    p.size += 0.15;
                    const alpha = Math.max(0, 1 - (p.life / p.maxLife));
                    if (alpha <= 0) {
                        smokeParticles.splice(i, 1);
                        i--;
                        continue;
                    }
                    ctx.fillStyle = `rgba(180, 180, 180, ${alpha * 0.7})`;
                    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
                }
            }

            // ケーキ構成ブロックを落としてくる
            if (elapsed > 1500 && elapsed < 8500) {
                const targetSpawnCount = Math.floor((elapsed - 1500) / 6000 * targets.length);
                while (spawnedCount < targetSpawnCount && spawnedCount < targets.length) {
                    const t = targets[spawnedCount];
                    fallingPieces.push({
                        x: t.c,
                        y: -2,
                        targetY: t.r,
                        color: t.color,
                        rotation: 0
                    });
                    spawnedCount++;
                }

                for (let i = 0; i < fallingPieces.length; i++) {
                    const p = fallingPieces[i];
                    p.y += 1.4;
                    p.rotation += 0.2;
                    if (p.y >= p.targetY) {
                        board[p.targetY][p.x] = p.color;
                        fallingPieces.splice(i, 1);
                        i--;
                    } else {
                        drawBlock(p.x, p.y, p.color, 1, p.rotation);
                    }
                }
            }

            // 完了 → フラッシュ → 長文画面へ
            if (elapsed > 12500 && !completed) {
                completed = true;
                const overlay = document.getElementById('flash-overlay');
                overlay.classList.add('flash');
                setTimeout(() => {
                    sTetris.classList.remove('active');
                    sLongMsg.classList.add('active');
                    overlay.classList.remove('flash');
                }, 500);
            }

            requestAnimationFrame(update);
        }

        requestAnimationFrame(update);
    }
});
