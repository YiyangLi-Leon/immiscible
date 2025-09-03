document.addEventListener('DOMContentLoaded', () => {
    // 1. 获取元素
    const canvas = document.getElementById('canvas');
    const textBox = document.getElementById('text-box');
    const imageContainer = document.getElementById('image-container');
    
    // 2. 定义文本内容和样式
    const styledText = [
        { text: "immiscible,", styles: { family: "arsenal", size: 45.12  , color: "#9141d2", weight: 326, style: 'italic' ,tracking: -500,spaceWidth: 6 } },
        { text: "2025 MFA Fine Art Degree Show at Kingston School of Art", styles: { family: "arsenal", size: 45.12  , color: "#9141d2", weight: 360,tracking: -25,spaceWidth: -6 } },
        { text: "Public View: 9 June - 13 June. Private View: 7 June, 1:00PM - 6:00PM", styles: { family: "inter", size: 38.05 , color: "#00b923", weight: 400,tracking: -25,spaceWidth: 6 } },
        { text: "Kingston School of Art, Kingston University Penrhyn Road Campus Floor 3, 55-59 Penrhyn Road, Kingston upon Thames, KT1 2EE", styles: { family: "libreCaslon", size: 38.05 , color: "#c8a000", weight: 500,tracking: -25,spaceWidth: 6 } }
    ];

    // Off-screen canvas for text measurement
    const ctx = document.createElement('canvas').getContext('2d');

    // 3. Animation system state
    let keyframes = [null, null, null, null]; // Four keyframes
    let currentKeyframeIndex = 0; // Current keyframe index
    let isAnimating = false; // Whether animation is playing
    let animationProgress = 0; // Animation progress 0-1
    let currentFrameIndex = 0; // Current frame index (0, 1, 2, 3, 0, 1, 2, 3...)
    let currentEasing = 'linear'; // Current animation easing type
    
    // Time-based animation control
    let animationStartTime = 0; // Animation start time
    let animationDuration = 10000; // Animation total duration (milliseconds)
    let currentAnimationTime = 0; // Current animation time

    // 4. Current canvas state
    let paperW = 634.7676;
    let paperH = 897.7428;
    let isResizing = false;
    let startX, startY, startW, startH;

    // 5. Top safety margin
    const minTopGap = 10;

    // 6. Get control buttons
    const setKeyframeBtn = document.getElementById('set-keyframe');
    const clearKeyframesBtn = document.getElementById('clear-keyframes');
    const playAnimationBtn = document.getElementById('play-animation');
    const pauseAnimationBtn = document.getElementById('pause-animation');
    const stopAnimationBtn = document.getElementById('stop-animation');
    const exportAnimationBtn = document.getElementById('export-animation');
    const toggleImageAreaBtn = document.getElementById('toggle-image-area');
    const durationSlider = document.getElementById('duration-slider');
    const durationValue = document.getElementById('duration-value');
    const easingSelect = document.getElementById('easing-select');
    const canvasWidthInput = document.getElementById('canvas-width');
    const canvasHeightInput = document.getElementById('canvas-height');

    // 7. Keyframe management
    // Animation easing function library
    const easingFunctions = {
        linear: (t) => t,
        
        easeInOut: (t) => {
            return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
        },
        
        easeIn: (t) => {
            return t * t;
        },
        
        easeOut: (t) => {
            return t * (2 - t);
        },
        
        bounce: (t) => {
            if (t < 1/2.75) {
                return 7.5625 * t * t;
            } else if (t < 2/2.75) {
                return 7.5625 * (t -= 1.5/2.75) * t + 0.75;
            } else if (t < 2.5/2.75) {
                return 7.5625 * (t -= 2.25/2.75) * t + 0.9375;
            } else {
                return 7.5625 * (t -= 2.625/2.75) * t + 0.984375;
            }
        },
        
        elastic: (t) => {
            if (t === 0) return 0;
            if (t === 1) return 1;
            return Math.pow(2, -10 * t) * Math.sin((t - 0.075) * (2 * Math.PI) / 0.3) + 1;
        }
    };

    let globalLetterSpacing = -0.05; // em单位
    let globalLineHeightMultiplier = 1.0;

    function setKeyframe() {
        const currentState = {
            paperW: paperW,
            paperH: paperH,
            timestamp: Date.now()
        };
        
        // Find first empty slot or replace current frame
        let setIndex = keyframes.findIndex(kf => kf === null);
        if (setIndex === -1) {
            setIndex = currentKeyframeIndex;
        }
        
        keyframes[setIndex] = currentState;
        updateKeyframeInfo();
        updateButtonStates();
        console.log(`Keyframe ${setIndex + 1} set:`, currentState);
    }

    function clearKeyframes() {
        keyframes = [null, null, null, null];
        currentKeyframeIndex = 0;
        isAnimating = false;
        animationProgress = 0;
        updateKeyframeInfo();
        updateButtonStates();
    }

    function updateKeyframeInfo() {
        const infoElements = [
            document.getElementById('keyframe1-info'),
            document.getElementById('keyframe2-info'),
            document.getElementById('keyframe3-info'),
            document.getElementById('keyframe4-info')
        ];
        
        keyframes.forEach((kf, index) => {
            if (kf) {
                infoElements[index].textContent = `${Math.round(kf.paperW)}×${Math.round(kf.paperH)}`;
                infoElements[index].className = 'set';
            } else {
                infoElements[index].textContent = 'Not Set';
                infoElements[index].className = '';
            }
        });
    }

    // 8. 动画控制
    function playAnimation() {
        if (keyframes.filter(kf => kf !== null).length < 2) {
            alert('Please set at least two keyframes to play animation');
            return;
        }
        isAnimating = true;
        animationStartTime = Date.now() - currentAnimationTime; // Continue from current time
        startImageSlideshow(); // Start image slideshow
        updateButtonStates();
    }

    function pauseAnimation() {
        isAnimating = false;
        currentAnimationTime = Date.now() - animationStartTime; // Record current animation time
        stopImageSlideshow(); // Stop image slideshow
        updateButtonStates();
    }

    function stopAnimation() {
        isAnimating = false;
        currentAnimationTime = 0; // Reset animation time
        stopImageSlideshow(); // Stop image slideshow
        animationProgress = 0;
        currentKeyframeIndex = 0;
        currentFrameIndex = 0; // Reset frame index
        updateButtonStates();
        // Return to first keyframe
        if (keyframes[0]) {
            paperW = keyframes[0].paperW;
            paperH = keyframes[0].paperH;
            updatePaper();
        }
    }

    function updateButtonStates() {
        const hasKeyframes = keyframes.some(kf => kf !== null);
        const hasEnoughKeyframes = keyframes.filter(kf => kf !== null).length >= 2;
        
        setKeyframeBtn.disabled = false;
        clearKeyframesBtn.disabled = !hasKeyframes;
        playAnimationBtn.disabled = !hasEnoughKeyframes || isAnimating;
        pauseAnimationBtn.disabled = !isAnimating;
        stopAnimationBtn.disabled = !isAnimating;
        
        // Debug info
        console.log(`Keyframe count: ${keyframes.filter(kf => kf !== null).length}`);
        console.log(`Play button state: ${playAnimationBtn.disabled ? 'disabled' : 'enabled'}`);
    }

    // 9. Animation interpolation calculation
    function interpolateKeyframes() {
        const validKeyframes = keyframes.filter(kf => kf !== null);
        if (validKeyframes.length < 2) return;

        // 1. Calculate each path segment length
        const segmentLengths = [];
        let totalLength = 0;
        for (let i = 0; i < validKeyframes.length; i++) {
            const kf1 = validKeyframes[i];
            const kf2 = validKeyframes[(i + 1) % validKeyframes.length];
            const len = Math.sqrt(
                Math.pow(kf2.paperW - kf1.paperW, 2) +
                Math.pow(kf2.paperH - kf1.paperH, 2)
            );
            segmentLengths.push(len);
            totalLength += len;
        }
        if (totalLength === 0) return;

        // 2. Current animation progress (0-1)
        const elapsedTime = Date.now() - animationStartTime;
        const normalizedTime = (elapsedTime % animationDuration) / animationDuration;
        const pathProgress = normalizedTime * totalLength;

        // 3. Find which segment current progress falls on
        let accLength = 0;
        let segIdx = 0;
        while (segIdx < segmentLengths.length && accLength + segmentLengths[segIdx] < pathProgress) {
            accLength += segmentLengths[segIdx];
            segIdx++;
        }
        const frame1Index = segIdx % validKeyframes.length;
        const frame2Index = (frame1Index + 1) % validKeyframes.length;
        const frame1 = validKeyframes[frame1Index];
        const frame2 = validKeyframes[frame2Index];
        const segLen = segmentLengths[frame1Index];
        const localProgress = segLen === 0 ? 0 : (pathProgress - accLength) / segLen;
        
        // 4. Apply animation easing
        const easingFunction = easingFunctions[currentEasing] || easingFunctions.linear;
        const easedProgress = easingFunction(localProgress);
        
        // 5. Linear interpolation
        paperW = frame1.paperW + (frame2.paperW - frame1.paperW) * easedProgress;
        paperH = frame1.paperH + (frame2.paperH - frame1.paperH) * easedProgress;
        
        updatePaper();
    }

    // 10. Animation loop
    function animate() {
        if (isAnimating) {
                    // Get valid keyframe count
        const validKeyframes = keyframes.filter(kf => kf !== null);
        if (validKeyframes.length >= 2) {
            interpolateKeyframes();
        }
        
        // Check size changes and switch images
        checkSizeChangeAndSwitchImage();
        }
        requestAnimationFrame(animate);
    }

    // 11. Drag handling
    const resizer = document.getElementById('resizer');
    resizer.addEventListener('mousedown', (e) => {
        if (isAnimating) return; // Disable dragging during animation
        e.stopPropagation();
        isResizing = true;
        startX = e.clientX;
        startY = e.clientY;
        startW = paperW;
        startH = paperH;
        document.body.style.userSelect = 'none';
    });

    document.addEventListener('mousemove', (e) => {
        if (!isResizing || isAnimating) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        let newW = Math.max(200, startW + dx);
        let newH = Math.max(200, startH + dy);

        // 计算最小画布高度
        const paperPadding = 24;
        const textBoxWidth = newW - (paperPadding * 2);
        const requiredHeight = layoutAndRenderText(textBox, styledText, textBoxWidth);
        const textBoxHeight = requiredHeight + 10;
        const minPaperH = minTopGap + textBoxHeight + paperPadding;
        if (newH < minPaperH) newH = minPaperH;

        paperW = newW;
        paperH = newH;
        
        // Sync input values
        canvasWidthInput.value = Math.round(paperW);
        canvasHeightInput.value = Math.round(paperH);
        
        updatePaper(false); // Don't sync input values, as we've manually synced them
    });

    document.addEventListener('mouseup', () => {
        if (isResizing) {
            isResizing = false;
            document.body.style.userSelect = '';
        }
    });

    // 12. Update canvas and text box
    function updateCanvasSize() {
        // Calculate minimum canvas height
        const paperPadding = 24;
        const textBoxWidth = paperW - (paperPadding * 2);
        const requiredHeight = layoutAndRenderText(textBox, styledText, textBoxWidth);
        const textBoxHeight = requiredHeight + 10;
        const minPaperH = minTopGap + textBoxHeight + paperPadding;
        
        // Ensure height is not less than minimum
        if (paperH < minPaperH) {
            paperH = minPaperH;
            canvasHeightInput.value = Math.round(paperH);
        }
        
        updatePaper(false); // Don't sync input values to avoid interfering with user input
    }

    function updatePaper(syncInputs = true) {
        canvas.style.width = paperW + 'px';
        canvas.style.height = paperH + 'px';
        const paperPadding = 24;
        const textBoxWidth = paperW - (paperPadding * 2);
        const requiredHeight = layoutAndRenderText(textBox, styledText, textBoxWidth);
        textBox.style.width = textBoxWidth + 'px';
        textBox.style.height = `${requiredHeight+10}px`;
        textBox.style.marginTop = minTopGap + 'px';

        // Calculate image container and text box layout
        const availableHeight = paperH - (paperPadding * 2); // Available height
        const textBoxHeight = requiredHeight + 10;
        const imageContainerHeight = availableHeight - textBoxHeight - 10; // Allow 0
        const imageContainerTop = paperPadding; // Image container starts from top
        
        // Add debug info
        console.log('Image container calculation:', {
            paperH,
            availableHeight,
            textBoxHeight,
            imageContainerHeight,
            imageContainerTop
        });
        
        // Set image container
        imageContainer.style.width = textBoxWidth + 'px';
        imageContainer.style.height = (imageContainerHeight > 0 && showImageArea ? imageContainerHeight : 0) + 'px';
        imageContainer.style.top = imageContainerTop + 'px';
        imageContainer.style.left = paperPadding + 'px';
        imageContainer.style.right = 'auto';

        // If height is 0 or hide image, hide image
        if (imageContainerHeight <= 0 || !showImageArea) {
            imageContainer.innerHTML = '';
        }
        // If image container height > 0 and no image, re-render image
        if (imageContainerHeight > 0 && imageContainer.children.length === 0 && preloadedImages[currentImageIndex] && showImageArea) {
            displayImage(currentImageIndex);
        }

        // Adjust text box position
        textBox.style.marginTop = (imageContainerTop + (imageContainerHeight > 0 && showImageArea ? imageContainerHeight : 0) + 20) + 'px';

        // Only sync input values when needed
        if (syncInputs) {
            canvasWidthInput.value = Math.round(paperW);
            canvasHeightInput.value = Math.round(paperH);
        }

        // Update info panel
        const infoPanel = document.getElementById('info-panel');
        if (infoPanel) {
            const loadingStatus = imagesLoaded < imageFiles.length ? 
                `Loading images: ${imagesLoaded}/${imageFiles.length}` : 
                'Images loaded';
            
            infoPanel.innerHTML =
                `Canvas size: <b>${Math.round(paperW)} × ${Math.round(paperH)}</b><br>` +
                `Text box size: <b>${Math.round(textBox.offsetWidth)} × ${Math.round(textBox.offsetHeight)}</b><br>` +
                `Image container size: <b>${Math.round(textBoxWidth)} × ${Math.round(imageContainerHeight)}</b><br>` +
                `Image status: <b>${loadingStatus}</b><br>` +
                `Animation status: <b>${isAnimating ? 'Playing' : 'Stopped'}</b>`;
        }

        // --- Image switching on size change (both animation and manual) ---
        const widthChange = Math.abs(paperW - lastPaperW);
        const heightChange = Math.abs(paperH - lastPaperH);
        accumulatedWidthChange += widthChange;
        accumulatedHeightChange += heightChange;
        if (accumulatedWidthChange > sizeChangeThreshold || accumulatedHeightChange > sizeChangeThreshold) {
            currentImageIndex = (currentImageIndex + 1) % imageFiles.length;
            accumulatedWidthChange = 0;
            accumulatedHeightChange = 0;
            if (imageContainer.offsetHeight > 0 && preloadedImages[currentImageIndex] && showImageArea) {
                displayImage(currentImageIndex);
            }
        }
        lastPaperW = paperW;
        lastPaperH = paperH;
    }

    // 13. Text layout engine (unchanged)
    function layoutAndRenderText(container, textDefs, boxWidth) {
        container.innerHTML = '';
        const allWords = [];
        textDefs.forEach(def => {
            const safeText = def.text.replace(/\u3000|\u00A0|\s/g, ' ');
            const words = safeText.split(' ').map(word => ({ word, styles: def.styles, lineText: def.text }));
            allWords.push(...words);
        });
        const lines = [];
        let currentLine = [];
        let currentLineWidth = 0;
        allWords.forEach(({ word, styles }) => {
            ctx.font = `${styles.style || 'normal'} ${styles.weight || 'normal'} ${styles.size}px ${styles.family}`;
            const letterSpacingEm = globalLetterSpacing;
            const fontSize = styles.size;
            const spacingPx = letterSpacingEm * fontSize;
            let wordWidth = ctx.measureText(word + ' ').width;
            if (word.length > 1) {
                wordWidth += (word.length - 1) * spacingPx;
            }
            if (currentLineWidth + wordWidth > boxWidth && currentLine.length > 0) {
                lines.push({ words: currentLine, width: currentLineWidth });
                currentLine = [];
                currentLineWidth = 0;
            }
            currentLine.push({ word, styles });
            currentLineWidth += wordWidth;
        });
        if (currentLine.length > 0) {
            lines.push({ words: currentLine, width: currentLineWidth });
        }
        
        const lineHeightMultiplier = globalLineHeightMultiplier;
        let totalHeight = 0;
        for (const line of lines) {
            const largestFontSize = Math.max(...line.words.map(w => w.styles.size));
            totalHeight += largestFontSize * lineHeightMultiplier;
            const lineDiv = document.createElement('div');
            lineDiv.style.display = 'flex';
            lineDiv.style.width = '100%';
            lineDiv.style.marginBottom = `${largestFontSize * (lineHeightMultiplier - 1)}px`;
            lineDiv.style.height = `${largestFontSize}px`;
            lineDiv.style.alignItems = 'baseline';
            lineDiv.style.justifyContent = 'space-between';

            if (line.words.length === 1) {
                const wordDef = line.words[0];
                const letters = wordDef.word.split('');
                letters.forEach(letter => {
                    const letterSpan = document.createElement('span');
                    letterSpan.textContent = letter;
                    const { styles } = wordDef;
                    letterSpan.style.fontFamily = styles.family;
                    letterSpan.style.fontSize = `${styles.size}px`;
                    letterSpan.style.fontWeight = `${styles.weight || 'normal'}`;
                    letterSpan.style.fontStyle = `${styles.style || 'normal'}`;
                    letterSpan.style.color = styles.color;
                    letterSpan.style.letterSpacing = globalLetterSpacing + 'em';
                    lineDiv.appendChild(letterSpan);
                });
            } else {
                line.words.forEach((wordDef) => {
                    const wordSpan = document.createElement('span');
                    wordSpan.textContent = wordDef.word;
                    const { styles } = wordDef;
                    wordSpan.style.fontFamily = styles.family;
                    wordSpan.style.fontSize = `${styles.size}px`;
                    wordSpan.style.fontWeight = `${styles.weight || 'normal'}`;
                    wordSpan.style.fontStyle = `${styles.style || 'normal'}`;
                    wordSpan.style.color = styles.color;
                    wordSpan.style.letterSpacing = globalLetterSpacing + 'em';
                    lineDiv.appendChild(wordSpan);
                });
            }
            container.appendChild(lineDiv);
        }
        return totalHeight;
    }

    // 14. Event listeners
    setKeyframeBtn.addEventListener('click', setKeyframe);
    clearKeyframesBtn.addEventListener('click', clearKeyframes);
    playAnimationBtn.addEventListener('click', playAnimation);
    pauseAnimationBtn.addEventListener('click', pauseAnimation);
    stopAnimationBtn.addEventListener('click', stopAnimation);
    exportAnimationBtn.addEventListener('click', exportAnimation);
    
    // Animation duration slider event
    durationSlider.addEventListener('input', (e) => {
        animationDuration = parseInt(e.target.value);
        durationValue.textContent = (animationDuration / 1000) + 's';
    });
    
    // Animation easing selection event
    easingSelect.addEventListener('change', (e) => {
        currentEasing = e.target.value;
        console.log('Animation easing switched to:', currentEasing);
    });

    // Canvas size input events
    let widthInputTimeout;
    canvasWidthInput.addEventListener('input', (e) => {
        if (isAnimating) return; // Disable modification during animation
        clearTimeout(widthInputTimeout);
        
        widthInputTimeout = setTimeout(() => {
            const newWidth = Math.max(200, parseInt(e.target.value) || 200);
            paperW = newWidth;
            updateCanvasSize();
        }, 100); // 100ms debounce
    });

    let heightInputTimeout;
    canvasHeightInput.addEventListener('input', (e) => {
        if (isAnimating) return; // Disable modification during animation
        clearTimeout(heightInputTimeout);
        
        heightInputTimeout = setTimeout(() => {
            const newHeight = Math.max(200, parseInt(e.target.value) || 200);
            paperH = newHeight;
            updateCanvasSize();
        }, 100); // 100ms debounce
    });

    // Image slideshow related
    const imageFiles = [
        './PIc/1immiscible闪.jpg',
        './PIc/2immiscible闪.jpeg',
        './PIc/3immiscible闪.jpg',
        './PIc/4immiscible闪.JPG',
        './PIc/5immiscible闪.JPG',
        './PIc/6immiscible闪.JPG',
        './PIc/7immiscible闪.JPG',
        './PIc/8immiscible闪.jpeg'
    ];
    let currentImageIndex = 0;
    let imageChangeInterval = null;
    let imageChangeSpeed = 500; // Image change interval, milliseconds
    let lastPaperW = 0;
    let lastPaperH = 0;
    let sizeChangeThreshold = 20; // Size change threshold, pixels
    let accumulatedWidthChange = 0; // Accumulated width change
    let accumulatedHeightChange = 0; // Accumulated height change
    let preloadedImages = []; // Preloaded image cache
    let imagesLoaded = 0; // Number of loaded images
    
    // 图片显示控制
    let showImageArea = true;

    // Export animation related
    let isExporting = false; // Whether exporting
    let exportCanvas = null; // Canvas for export
    let exportCtx = null; // Canvas context for export
    let exportStream = null; // Media stream
    let exportRecorder = null; // Recorder
    let exportChunks = []; // Recorded data chunks

    // 15. Initialization
    updatePaper();
    updateKeyframeInfo();
    updateButtonStates();
    
    // Preload images
    preloadImages();
    
    animate(); // Start animation loop

    // Image preloading
    function preloadImages() {
        preloadedImages = [];
        imagesLoaded = 0;
        
        imageFiles.forEach((src, index) => {
            const img = new Image();
            img.onload = () => {
                preloadedImages[index] = img;
                imagesLoaded++;
                console.log(`Image ${index + 1} preloaded (${imagesLoaded}/${imageFiles.length})`);
                
                // If all images are loaded, display the first one
                if (imagesLoaded === imageFiles.length) {
                    console.log('All images preloaded!');
                    displayImage(0);
                }
            };
            img.onerror = () => {
                console.error(`Image ${index + 1} preload failed:`, src);
            };
            img.src = src;
        });
    }

    // Image slideshow functions
    function loadImage(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
        });
    }

    function showImage(index) {
        imageContainer.innerHTML = '';
        displayImage(index);
    }

    function displayImage(index) {
        // Check if image is preloaded
        if (!preloadedImages[index]) {
            console.warn(`Image ${index} not preloaded, using fallback`);
            // Fallback: directly create image element
            const img = document.createElement('img');
            img.src = imageFiles[index];
            imageContainer.innerHTML = '';
            imageContainer.appendChild(img);
            return;
        }
        
        // Clear container
        imageContainer.innerHTML = '';
        
        // Use preloaded image, clone node to avoid reuse
        const img = preloadedImages[index].cloneNode(true);
        
        // Add to container
        imageContainer.appendChild(img);
        
        console.log(`Switched to image ${index + 1}`);
    }

    function startImageSlideshow() {
        if (imageChangeInterval) {
            clearInterval(imageChangeInterval);
        }
        
        // Initialize size records
        lastPaperW = paperW;
        lastPaperH = paperH;
        accumulatedWidthChange = 0;
        accumulatedHeightChange = 0;
        
        // Display first image
        showImage(currentImageIndex);
    }

    function checkSizeChangeAndSwitchImage() {
        if (!isAnimating) {
            const widthChange = Math.abs(paperW - lastPaperW);
            const heightChange = Math.abs(paperH - lastPaperH);
            accumulatedWidthChange += widthChange;
            accumulatedHeightChange += heightChange;
            if (accumulatedWidthChange > sizeChangeThreshold || accumulatedHeightChange > sizeChangeThreshold) {
                currentImageIndex = (currentImageIndex + 1) % imageFiles.length;
                accumulatedWidthChange = 0;
                accumulatedHeightChange = 0;
                // Only switch image when image container height > 0
                if (imageContainer.offsetHeight > 0 && preloadedImages[currentImageIndex] && showImageArea) {
                    displayImage(currentImageIndex);
                }
            }
            lastPaperW = paperW;
            lastPaperH = paperH;
        }
    }

    function stopImageSlideshow() {
        if (imageChangeInterval) {
            clearInterval(imageChangeInterval);
            imageChangeInterval = null;
        }
    }

    // Export animation function
    function exportAnimation() {
        if (keyframes.filter(kf => kf !== null).length < 2) {
            alert('Please set at least two keyframes to export animation');
            return;
        }

        if (isExporting) {
            alert('Exporting, please wait...');
            return;
        }

        // Check if file is opened directly
        if (window.location.protocol === 'file:') {
            alert('Detected that you opened the HTML file directly.\n\nThe export function requires HTTP server access to work properly.\n\nSuggestions:\n1. Use Python to start server: python -m http.server 8000\n2. Then visit http://localhost:8000\n\nOr use VS Code Live Server extension.');
            return;
        }

        // Check browser support
        if (!navigator.mediaDevices || !window.MediaRecorder) {
            alert('Your browser does not support recording, please use Chrome or Firefox');
            return;
        }

        startExport();
    }

    function startExport() {
        isExporting = true;
        exportAnimationBtn.textContent = 'Exporting...';
        exportAnimationBtn.disabled = true;

        // 创建导出用的Canvas
        exportCanvas = document.createElement('canvas');
        exportCanvas.width = paperW;
        exportCanvas.height = paperH;
        exportCtx = exportCanvas.getContext('2d');

        // Get Canvas media stream
        exportStream = exportCanvas.captureStream(30); // 30fps

        // Create recorder
        exportRecorder = new MediaRecorder(exportStream, {
            mimeType: 'video/webm;codecs=vp9'
        });

        exportChunks = [];
        exportRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                exportChunks.push(event.data);
            }
        };

        exportRecorder.onstop = () => {
            const blob = new Blob(exportChunks, { type: 'video/webm' });
            const url = URL.createObjectURL(blob);
            
            // Create download link
            const a = document.createElement('a');
            a.href = url;
            a.download = `animation_${Math.round(paperW)}x${Math.round(paperH)}.webm`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            
            // Cleanup
            URL.revokeObjectURL(url);
            isExporting = false;
            exportAnimationBtn.textContent = 'Export Animation';
            exportAnimationBtn.disabled = false;
            
            alert('Animation export completed!');
        };

        // Start recording
        exportRecorder.start();

        // Reset animation time
        const originalStartTime = animationStartTime;
        animationStartTime = Date.now();

        // Start export animation loop
        exportAnimationLoop(0, originalStartTime);
    }

    function exportAnimationLoop(frameIndex, startTime) {
        if (!isExporting) return;

        // Calculate current time
        const elapsedTime = Date.now() - startTime;
        
        // If animation duration exceeded, stop recording
        if (elapsedTime >= animationDuration) {
            exportRecorder.stop();
            return;
        }

        // Render current frame to export Canvas
        renderExportFrame(frameIndex, startTime);

        // Continue to next frame
        setTimeout(() => {
            exportAnimationLoop(frameIndex + 1, startTime);
        }, 1000 / 30); // 30fps
    }

    function renderExportFrame(frameIndex, startTime) {
        // Clear Canvas
        exportCtx.fillStyle = '#fff';
        exportCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

        // Calculate current animation time
        const elapsedTime = Date.now() - startTime;
        const normalizedTime = (elapsedTime % animationDuration) / animationDuration;

        // Get valid keyframes
        const validKeyframes = keyframes.filter(kf => kf !== null);
        if (validKeyframes.length < 2) return;

        // Calculate which two keyframes we should be between
        const totalFrames = validKeyframes.length;
        const frameTime = 1 / totalFrames;
        const frame1Index = Math.floor(normalizedTime / frameTime) % totalFrames;
        const frame2Index = (frame1Index + 1) % totalFrames;

        const frame1 = validKeyframes[frame1Index];
        const frame2 = validKeyframes[frame2Index];

        // Calculate local progress between current two keyframes
        const localFrameTime = (normalizedTime % frameTime) / frameTime;
        const easingFunction = easingFunctions[currentEasing] || easingFunctions.linear;
        const easedProgress = easingFunction(localFrameTime);

        // Calculate current size
        const currentW = frame1.paperW + (frame2.paperW - frame1.paperW) * easedProgress;
        const currentH = frame1.paperH + (frame2.paperH - frame1.paperH) * easedProgress;

        // Render image
        const paperPadding = 24;
        const textBoxWidth = currentW - (paperPadding * 2);
        const requiredHeight = layoutAndRenderTextForExport(textBoxWidth);
        const textBoxHeight = requiredHeight + 10;
        const imageContainerHeight = currentH - (paperPadding * 2) - textBoxHeight - 10; // Allow 0
        const imageContainerTop = paperPadding;

        if (preloadedImages[currentImageIndex] && imageContainerHeight > 0 && showImageArea) {
            // Draw image
            const img = preloadedImages[currentImageIndex];
            exportCtx.save();
            exportCtx.beginPath();
            exportCtx.rect(paperPadding, imageContainerTop, textBoxWidth, imageContainerHeight);
            exportCtx.clip();
            exportCtx.drawImage(img, paperPadding, imageContainerTop, textBoxWidth, imageContainerHeight);
            exportCtx.restore();
        }

        // Draw text
        renderTextForExport(paperPadding, imageContainerTop + (imageContainerHeight > 0 && showImageArea ? imageContainerHeight : 0) + 20, textBoxWidth);

        // Check if image needs to be switched
        const widthChange = Math.abs(currentW - lastPaperW);
        const heightChange = Math.abs(currentH - lastPaperH);
        accumulatedWidthChange += widthChange;
        accumulatedHeightChange += heightChange;

        if (accumulatedWidthChange > sizeChangeThreshold || accumulatedHeightChange > sizeChangeThreshold) {
            currentImageIndex = (currentImageIndex + 1) % imageFiles.length;
            accumulatedWidthChange = 0;
            accumulatedHeightChange = 0;
        }

        lastPaperW = currentW;
        lastPaperH = currentH;
    }

    function layoutAndRenderTextForExport(boxWidth) {
        // Simplified text layout calculation, only returns height
        let totalHeight = 0;
        styledText.forEach(def => {
            const fontSize = def.styles.size;
            totalHeight += fontSize * 1.2; // Simplified line height calculation
        });
        return totalHeight;
    }

    function renderTextForExport(x, y, width) {
        // Simplified text rendering
        exportCtx.fillStyle = '#000';
        exportCtx.textAlign = 'left';
        
        let currentY = y;
        styledText.forEach(def => {
            exportCtx.fillStyle = def.styles.color;
            exportCtx.font = `${def.styles.size}px ${def.styles.family}`;
            exportCtx.fillText(def.text, x, currentY);
            currentY += def.styles.size * 1.2;
        });
    }

    // Image display control
    toggleImageAreaBtn.addEventListener('click', () => {
        showImageArea = !showImageArea;
        toggleImageAreaBtn.textContent = showImageArea ? 'Hide Image' : 'Show Image';
        updatePaper();
    });

    const trackingSlider = document.getElementById('tracking-slider');
    const trackingInput = document.getElementById('tracking-input');
    const lineheightSlider = document.getElementById('lineheight-slider');
    const lineheightInput = document.getElementById('lineheight-input');

    trackingSlider.addEventListener('input', (e) => {
        globalLetterSpacing = parseFloat(e.target.value);
        trackingInput.value = globalLetterSpacing;
        updatePaper();
    });

    trackingInput.addEventListener('input', (e) => {
        let val = parseFloat(e.target.value);
        if (isNaN(val)) return;
        if (val < -0.3) val = -0.3;
        if (val > 0.3) val = 0.3;
        globalLetterSpacing = val;
        trackingSlider.value = val;
        updatePaper();
    });

    lineheightSlider.addEventListener('input', (e) => {
        globalLineHeightMultiplier = parseFloat(e.target.value);
        lineheightInput.value = globalLineHeightMultiplier;
        updatePaper();
    });
    lineheightInput.addEventListener('input', (e) => {
        let val = parseFloat(e.target.value);
        if (isNaN(val)) return;
        if (val < 0.7) val = 0.7;
        if (val > 2.0) val = 2.0;
        globalLineHeightMultiplier = val;
        lineheightSlider.value = val;
        updatePaper();
    });
}); 