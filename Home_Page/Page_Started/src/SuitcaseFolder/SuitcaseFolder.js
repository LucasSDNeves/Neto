
import { archivesData, clipColors } from '../SuitcaseFolder/ArchivesData.js';

// export function SuitcaseFolder() {
    
document.addEventListener('DOMContentLoaded', () => {
    const stackContainer = document.getElementById('archive-stack');
    
    const briefcaseWrapper = document.getElementById('briefcase-wrapper');
    const briefcaseLid = document.getElementById('briefcase-lid');
    const btnCloseBriefcase = document.getElementById('btn-close-briefcase');

    if (briefcaseLid && briefcaseWrapper) {
        briefcaseLid.addEventListener('click', () => {
            playPaperSound ('open');
            briefcaseWrapper.classList.add('is-briefcase-open');
        });
    }

    if (btnCloseBriefcase && briefcaseWrapper) {
        btnCloseBriefcase.addEventListener('click', (e) => {
            e.stopPropagation();
            playPaperSound('slide');
            briefcaseWrapper.classList.remove('is-briefcase-open');
        });
    }

    const stage = document.getElementById('folder-stage');
    const folder3d = document.getElementById('folder-3d');
    const instruction = document.getElementById('stage-instruction');

    const btnCornerClose = document.getElementById('btn-corner-close');
    const btnFlipBack = document.getElementById('btn-flip-back');
    const btnReopenFront = document.getElementById('btn-reopen-front');

    const sheetsStack = document.getElementById('sheets-stack');
    const sheetCounter = document.getElementById('sheet-counter');
    const btnPrevSheet = document.getElementById('btn-prev-sheet');
    const btnNextSheet = document.getElementById('btn-next-sheet');
    const paperclipMain = document.getElementById('paperclip-main');
    const paperclipSmall = document.getElementById('paperclip-small');

    const polaroidTrigger = document.getElementById('polaroid-trigger');
    const polaroidImg = document.getElementById('polaroid-img');
    const polaroidCaption = document.getElementById('polaroid-caption');
    const polaroidStamp = document.getElementById('polaroid-stamp');
    const polaroidClip = document.getElementById('polaroid-clip');

    const lightbox = document.getElementById('polaroid-lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxStamp = document.getElementById('lightbox-stamp');
    const btnCloseLightbox = document.getElementById('btn-close-lightbox');

    const btnFlipToFront = document.getElementById('btn-flip-to-front');
    const btnFrontFlipBack = document.getElementById('btn-front-flip-back');
    const btnFrontOpenAlt = document.getElementById('btn-front-open-alt');

    const btnBottomSave = document.getElementById('btn-bottom-save');

    if ( !stackContainer || !stage || !folder3d ) return;

    function randomizeLeftClipColor () {
        if (!paperclipSmall) return;
        const chosen = clipColors[Math.floor(Math.random() * clipColors.length)];
        paperclipSmall.style.setProperty('--clip-color', chosen.outer);
        paperclipSmall.style.setProperty('--clip-inner-color', chosen.inner);
    }

    let audioCtx = null;
    function playPaperSound (type = 'slide'){
        try {
            if (!audioCtx) {
                audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            }
            
            if (audioCtx.state === 'suspended') {
                audioCtx.resume();
            }

            const duration = type === 'hover' ? 0.08 : ( type === 'flip' ? 0.22 : 0.28 );
            const bufferSize = Math.floor(audioCtx.sampleRate * duration);
            const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
            const data = buffer.getChannelData(0);

            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
            }

            const noise = audioCtx.createBufferSource();
            noise.buffer = buffer;

            const filter = audioCtx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(
                type === 'hover' ? 1400 : (type === 'flip' ? 1850 : 950),
                audioCtx.currentTime
            );

            filter.Q.setValueAtTime(1.4, audioCtx.currentTime);

            const gain = audioCtx.createGain();
            const volume = type === 'hover' ? 0.04 : 0.12;
            gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(volume, audioCtx.currentTime + duration * 0.25);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(audioCtx.destination);

            noise.start();
        } catch (e) { }
    }

    const tabPositions = ['5%', '36%', '64%', '16%', '48%', '70%', '10%', '42%'];
    let activeFolderElement = null;
    let currentPages = [];
    let currentPageIndex = 0;
    let isAnimating = false;

    archivesData.forEach((item, index) => {
        const folderEl = document.createElement('div');
        folderEl.className = 'archive-folder-item ' + (item.colorClass || '');
        folderEl.style.zIndex = index + 2;
        const widthScale = 78 + (index/Math.max(1, archivesData.length - 1)) * 22;
        folderEl.style.width = widthScale + '%';
        const tabLeft = tabPositions[index % tabPositions.length];
        const tabEl = document.createElement('div');
        tabEl.className = 'folder-tab';
        tabEl.style.left = tabLeft;
        const codeSpan = document.createElement('span');
        codeSpan.textContent = item.code;
        const nameSpan = document.createElement('span');
        nameSpan.textContent = item.name;
        tabEl.appendChild(codeSpan);
        tabEl.appendChild(nameSpan);
        folderEl.appendChild(tabEl);
        folderEl.addEventListener('mouseenter', () => playPaperSound('hover'));
        folderEl.addEventListener('click', () => bringFolderToDesk(item, folderEl));
        stackContainer.appendChild(folderEl);
    });

    function renderSheets(item) {
        sheetsStack.innerHTML = '';
        currentPages = item.pages;
        currentPageIndex = 0;
        updatePaperClips();

        currentPages.forEach((page, idx) => {
            const wrapper = document.createElement('div');
            wrapper.className = 'doc-sheet-wrapper' + (idx === 0 ? ' is-active-sheet' : '');
            wrapper.dataset.index = idx;
            wrapper.dataset.offset = Math.min(idx, 2);
            wrapper.style.zIndex = currentPages.length - idx + 5;
            const backNoteText = page.backNote || '// Anotação de rascunho no verso.';

            const frontFace = document.createElement('div');
            frontFace.className = 'sheet-face-front';
            const docHeader = document.createElement('div');
            docHeader.className = 'doc-header';
            const codeLabel = document.createElement('span');
            codeLabel.textContent = 'ARQUIVO // ' + item.code;
            const pageLabel = document.createElement('span');
            pageLabel.textContent = 'PÁG. 0' + (idx +1);
            docHeader.appendChild(codeLabel);
            docHeader.appendChild(pageLabel);

            const docTitle = document.createElement('h3');
            docTitle.className = 'doc-title';
            docTitle.textContent = page.title;

            const docDivider = document.createElement('div');
            docDivider.className = 'doc-divider';

            const docBody = document.createElement('p');
            docBody.className = 'doc-body';
            docBody.textContent = page.text;

            const docStamp = document.createElement('div');
            docStamp.className = 'doc-stamp';
            docStamp.textContent = page.stamp;

            frontFace.appendChild(docHeader);
            frontFace.appendChild(docTitle);
            frontFace.appendChild(docDivider);
            frontFace.appendChild(docBody);
            frontFace.appendChild(docStamp);

            const backFace = document.createElement('div');
            backFace.className = 'sheet-face-back';

            const bleedGhost = document.createElement('div');
            bleedGhost.className = 'bleed-through-ghost';
            const ghostH4 = document.createElement('h4');
            ghostH4.textContent = page.title;
            const ghostP = document.createElement('p');
            ghostP.textContent = page.text;
            const ghostStamp = document.createElement('div');
            ghostStamp.className = 'bleed-stamp';
            ghostStamp.textContent = page.stamp;
            bleedGhost.appendChild(ghostH4);
            bleedGhost.appendChild(ghostP);
            bleedGhost.appendChild(ghostStamp);

            const backScribbles = document.createElement('div');
            backScribbles.className = 'back-scribbles';
            const scribbleHeader = document.createElement('div');
            scribbleHeader.className = 'scribble-header';
            scribbleHeader.textContent = 'VERSO // PÁG. 0' + (idx + 1) + ' - ANOTAÇÕES';
            const scribbleNote = document.createElement('div');
            scribbleNote.className = 'scribble-note';
            scribbleNote.textContent = backNoteText;

            const svgNS = 'http://www.w3.org/2000/svg';
            const svg = document.createElementNS(svgNS, 'svg');
            svg.setAttribute('class', 'scribble-svg');
            svg.setAttribute('viewBox', '0 0 260 110');
            const paths = [
                'M 15 25 Q 60 10, 110 28 T 210 22',
                'M 20 45 Q 80 55, 140 40 T 230 48',
                'M 85 80 L 165 80 M 158 74 L 166 80 L 158 86',
                'M 180 72 C 195 60, 215 95, 235 75'
            ];

            paths.forEach(d => {
                const p = document.createElementNS(svgNS, 'path');
                p.setAttribute('d', d);
                svg.appendChild(p);
            });

            const circle = document.createElementNS(svgNS, 'circle');
            circle.setAttribute('cx', '65');
            circle.setAttribute('cy', '80');
            circle.setAttribute('r', '16');
            circle.setAttribute('stroke-dasharray', '3 2');
            svg.appendChild(circle);

            backScribbles.appendChild(scribbleHeader);
            backScribbles.appendChild(scribbleNote);
            backScribbles.appendChild(svg);

            backFace.appendChild(bleedGhost);
            backFace.appendChild(backScribbles);

            wrapper.appendChild(frontFace);
            wrapper.appendChild(backFace);

            wrapper.addEventListener('click', (e) => {
                e.stopPropagation();
                if (!folder3d.classList.contains('state-open')) return;
                if (wrapper.classList.contains('is-flipped-left')) {
                    goToSheet(idx);
                } else {
                    goToSheet(idx + 1);
                }
            });

            sheetsStack.appendChild(wrapper);
        });

        updateSheetControls();
    }

    function goToSheet(targetIndex) {
        if (targetIndex < 0 || targetIndex > currentPages.length) return;
        currentPageIndex = targetIndex;
        playPaperSound('flip');
        updatePaperClips();

        const allWrappers = sheetsStack.querySelectorAll('.doc-sheet-wrapper');
        allWrappers.forEach((wrapper, idx) => {
            wrapper.classList.remove('is-active-sheet', 'is-flipped-left');
            wrapper.style.transform = '';

            if (idx < currentPageIndex) {
                wrapper.classList.add('is-flipped-left');
                const zLeft = 26 + (idx * 3);
                wrapper.style.transform = `translateX(-40) translateZ(${zLeft}px) rotateY(-180deg)`;
                wrapper.style.zIndex = 20 + idx;
            } else if (idx === currentPageIndex) {
                wrapper.classList.add('is-active-sheet');
                wrapper.style.zIndex = 15;
            } else {
                wrapper.dataset.offeset = Math.min(idx - currentPageIndex, 2);
                wrapper.style.zIndex = 15 - (idx - currentPageIndex);
            }
        });

        updateSheetControls();
    }

    function updatePaperClips() {
        if (!paperclipMain || !paperclipSmall) return;
        const total = currentPages.length;

        if (currentPageIndex === 0) {
            paperclipMain.classList.add('is-visible');
            paperclipMain.classList.remove('is-on-left');
            paperclipSmall.classList.remove('is-visible');
        } else if (currentPageIndex < total) {
            paperclipMain.classList.add('is-visible');
            paperclipMain.classList.remove('is-on-left');
            paperclipSmall.classList.add('is-visible');
        } else {
            paperclipSmall.classList.remove('is-visible');
            paperclipMain.classList.add('is-visible', 'is-on-left')
        }
    }

    function updateSheetControls() {
        if (currentPageIndex >= currentPages.length) {
            sheetCounter.textContent = 'VERSO';
        } else {
            sheetCounter.textContent = 'FOLHA' + (currentPageIndex + 1) + ' / ' + currentPages.length;
        }
        btnPrevSheet.disabled = currentPageIndex === 0;
        btnNextSheet.disabled = currentPageIndex >= currentPages.length;
    }

    btnPrevSheet.addEventListener('click', (e) => {
        e.stopPropagation();
        goToSheet(currentPageIndex - 1);
    });

    btnNextSheet.addEventListener('click', (e) => {
        e.stopPropagation();
        goToSheet(currentPageIndex + 1);
    });

    function bringFolderToDesk(item, folderEl) {
        if (isAnimating) return;
        isAnimating = true;
        activeFolderElement = folderEl;
        folderEl.classList.add('is-pulled-out');

        document.getElementById('cover-tab-label').textContent = item.code + ' // ' + item.year;
        document.getElementById('cover-serial').textContent = 'CÓDIGO: ' + item.code;
        document.getElementById('cover-title').textContent = item.name;
        document.getElementById('inner-left-notes').textContent = item.notes;

        const barcodeLink = document.getElementById('inner-barcode-link');
        const barcodeBars = document.getElementById('barcode-bars');
        const barcodeText = document.getElementById('barcode-serial-text');

        if (barcodeLink) {
            barcodeLink.href = item.url || '#';
            barcodeLink.title = 'Acessar: ' + item.name;
        }
        if (barcodeBars) {
            const uniqueSeed = item.code + '-' + item.year + '-' + item.name;
            barcodeBars.style.setProperty('--barcode-pattern', generateUniqueBarcodePattern(uniqueSeed));
        }
        if (barcodeText) {
            barcodeText.textContent = item.code + '//' + item.year;
        }
        const pData = item.polaroid || {};
        if (polaroidImg) {
            polaroidImg.src = pData.image || 'unsplash.com';
        }
        if (polaroidCaption) {
            polaroidCaption.textContent = pData.caption || (item.code + ' // ANEXO VISUAL');
        }
        if (polaroidStamp) {
            polaroidStamp.textContent = pData.stamp || 'ARQuIVADO';
        }
        if (polaroidClip) {
            polaroidClip.style.setProperty('--p-clip-color', pData.clipColor || '#e2b866');
            polaroidClip.style.setProperty('--p-clip-inner', pData.clipInner || '#b8893b');
            polaroidClip.style.setProperty('--p-clip-rotate', pData.clipRotate || '6deg');
            polaroidClip.style.setProperty('--p-clip-width', pData.clipWidth || '22px');
            polaroidClip.style.setProperty('--p-clip-height', pData.clipHeight || '64px');
        }
        folder3d.classList.remove('theme-dark', 'theme-blue', 'theme-red', 'state-back-view');
        if (item.themeClass) {
            folder3d.classList.add(item.themeClass);
        }

        randomizeLeftClipColor();
        renderSheets(item);

        folder3d.classList.remove('state-vertical', 'state-open');
        instruction.textContent = '[ CLIQUE EM ABRIR PARA VER O CONTEÚDO OU VERSO PARA GIRAR ]';
        stage.classList.add('active');
        playPaperSound('slide');
        requestAnimationFrame(() => {
            setTimeout(() => {
                folder3d.classList.add('state-vertical');
                setTimeout(() => { isAnimating = false; }, 650);
            }, 40);
        });
    }

    if (btnFrontOpenAlt) {
        btnFrontOpenAlt.addEventListener('click', (e) => {
            e.stopPropagation();
            if (isAnimating || folder3d.classList.contains('state-open')) return;
            playPaperSound('open');
            folder3d.classList.add('state-open');
            instruction.textContent = '[ CLIQUE NA FOLHA PARA VIRAR • CLIQUE EM "VERSO" PARA VER CONTRACAPA ]';
        });
    }
    if (btnFrontFlipBack) {
        btnFrontFlipBack.addEventListener('click', (e) => {
            e.stopPropagation();
            if (isAnimating) return;
            playPaperSound('open');
            folder3d.classList.remove('state-open');
            folder3d.classList.add('state-back-view');
            instruction.textContent = '[ CLIQUE NA FOTO PARA AMPLIAR • USE OS BOTÕES ABAIXO OU ESC PARA GUARDAR ]';
        });
    }
    if (btnFlipBack) {
        btnFlipBack.addEventListener('click', (e) => {
            e.stopPropagation();
            if (isAnimating) return;
            if (currentPageIndex > 0) {
                goToSheet(0);
            }
            playPaperSound('open');
            folder3d.classList.remove('state-open');
            folder3d.classList.add('state-back-view');
            instruction.textContent = '[ CLIQUE NA FOTO PARA AMPLIAR • USE OS BOTÕES ABAIXO OU ESC PARA GUARDAR ]';
        });
    }
    if (btnFlipToFront) {
        btnFlipToFront.addEventListener('click', (e) => {
            e.stopPropagation();
            if (isAnimating) return;
            if (currentPageIndex > 0) {
                goToSheet(0);
            }
            playPaperSound('open');
            folder3d.classList.remove('state-back-view', 'state-open');
            instruction.textContent = '[ CLIQUE EM ABRIR, VERSO OU GUARDAR (ESC) ]';
        })
    }
    if (btnBottomSave) {
        btnBottomSave.addEventListener('click', (e) => {
            e.stopPropagation();
            closeAndReturnFolder();
        });
    }
    if (btnReopenFront) {
        btnReopenFront.addEventListener('click', (e) => {
            e.stopPropagation();
            if (isAnimating) return;
            playPaperSound('open');
            folder3d.classList.remove('state-back-view');
            folder3d.classList.add('state-open');
            instruction.textContent = '[ CLIQUE NA FOLHA PARA VIRAR • CLIQUE NO CANTO ESQUERDO PARA FECHAR ]';
        });
    }

    if (polaroidTrigger && lightbox) {
        polaroidTrigger.addEventListener('click', (e) => {
            e.stopPropagation();
            if (lightboxImg && polaroidImg) lightboxImg.src = polaroidImg.src;
            if (lightboxCaption && polaroidCaption) lightboxCaption.textContent = polaroidCaption.textContent;
            if (lightboxStamp && polaroidStamp) lightboxStamp.textContent = polaroidStamp.textContent;
            lightbox.classList.add('active');
        });
    }
    function closeLightbox() {
        if (lightbox) lightbox.classList.remove('active');
    }
    if (btnCloseLightbox) {
        btnCloseLightbox.addEventListener('click', (e) => {
            e.stopPropagation();
            closeLightbox();
        })
    }
    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });
    }

    function closeAndReturnFolder() {
        if (isAnimating) return;
        isAnimating = true;
        closeLightbox();
        const wasOpen = folder3d.classList.contains('state-open');
        const wasBack = folder3d.classList.contains('state-back-view');
        if (wasOpen || wasBack) {
            if (currentPageIndex > 0) {
                goToSheet(0);
            }
            setTimeout(() => {
                playPaperSound('open');
                folder3d.classList.remove('state-open', 'state-back-view');
                instruction.textContent = '[ GUARDANDO PASTA NO ARQUIVO...]';
                setTimeout(() => {
                    playPaperSound('slide');
                    folder3d.classList.remove('state-vertical');
                    setTimeout(() => {
                        stage.classList.remove('active');
                        if (activeFolderElement) {
                            activeFolderElement.classList.remove('is-pulled-out');
                        }
                        isAnimating = false;
                    }, 700);
                }, 750);
            }, currentPageIndex > 0 ? 300 : 0);
        } else {
            playPaperSound('slide');
            folder3d.classList.remove('state-vertical');
            setTimeout(() => {
                stage.classList.remove('active');
                if (activeFolderElement) {
                    activeFolderElement.classList.remove('is-pulled-out');
                }
                isAnimating = false;
            }, 700);
        }
    }

    if (btnCornerClose) {
        btnCornerClose.addEventListener('click', (e) => {
            e.stopPropagation();
            if (isAnimating) return;
            if (currentPageIndex > 0) {
                goToSheet(0);
            }
            playPaperSound('open');
            folder3d.classList.remove('state-open', 'state-back-view');
            instruction.textContent = '[ CLIQUE EM ABRIR, VERSO OU USE A ABA INFERIOR PARA GUARDAR ]';
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (lightbox && lightbox.classList.contains('active')) {
                closeLightbox();
            } else if (stage.classList.contains('active')) {
                closeAndReturnFolder();
            }
        }
    });
});

    function generateUniqueBarcodePattern(seedString) {
        let hash = 0;
        for (let i = 0; i < seedString.length; i++) {
            hash = seedString.charCodeAt(i) + ((hash << 5) - hash);
        }
        let stops = [];
        let currentPos = 0;
        const totalWidth = 155;
        while (currentPos < totalWidth) {
            hash = (hash * 1664525 + 1013904223) % 4294967296;
            const barWidth = (Math.abs(hash) % 4) + 1; /* 1 2 3 4 */
            const gapWidth = ((Math.abs(hash >> 3)) % 4) + 2; /* 2 3 4 5 */
            stops.push(`currentColor ${currentPos}px, currentColor ${currentPos + barWidth}px`);
            currentPos += barWidth;
            stops.push(`transparent ${currentPos}px, transparent ${currentPos + gapWidth}px`);
            currentPos += gapWidth;
        }
        return `linear-gradient(90deg, ${stops.join(', ')})`;
    }



// };
