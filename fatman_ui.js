
window.currentFatmanSubject = "geography";
window.getFatmanData = function() {
    if (window.currentFatmanSubject === "history") return window.fatmanHistory;
    if (window.currentFatmanSubject === "medieval") return window.fatmanMedieval;
    if (window.currentFatmanSubject === "modern") return window.fatmanModern;
    if (window.currentFatmanSubject === "polity") return window.polityData;
    if (window.currentFatmanSubject === "static") return window.fatmanStatic;
    if (window.currentFatmanSubject === "economics") return window.fatmanEconomics;
    if (window.currentFatmanSubject === "science") return window.fatmanScience;
    if (window.currentFatmanSubject === "environment") return window.fatmanEnvironment;
    if (window.currentFatmanSubject === "current_affairs") return window.caData;
    return window.fatmanGeography;
};
window.switchFatmanSubject = function(subject) {
window.currentFatmanSubject = subject;
window.currentFatmanTopic = 'All'; // Reset topic filter

const timelineBtn = document.getElementById('fatman-tab-timeline');
if (timelineBtn) {
    if (subject === 'history') {
        timelineBtn.style.display = 'inline-block';
    } else {
        timelineBtn.style.display = 'none';
        if (timelineBtn.classList.contains('active')) {
            timelineBtn.classList.remove('active');
            document.querySelector('.fatman-tab[data-target="fatman-notes"]').classList.add('active');
        }
    }
}

// Re-render the current tab
const tabs = document.querySelectorAll('.fatman-tab');
let activeTarget = 'fatman-notes';
tabs.forEach(t => { if(t.classList.contains('active')) activeTarget = t.getAttribute('data-target'); });
if(typeof window.stopFatmanAudio === 'function') window.stopFatmanAudio(); // Stop audio when changing tabs
if (activeTarget === 'fatman-notes') { if(typeof window.renderFatmanNotes === 'function') window.renderFatmanNotes(); }
if (activeTarget === 'fatman-flashcards') { if(typeof window.renderFatmanFlashcards === 'function') window.renderFatmanFlashcards(); }
if (activeTarget === 'fatman-mcqs') { if(typeof window.renderFatmanMCQMenu === 'function') window.renderFatmanMCQMenu(); }
if (activeTarget === 'fatman-timeline') { if(typeof window.renderFatmanTimeline === 'function') window.renderFatmanTimeline(); }
};
// Fatman Special UI Injector
// Eagerly load voices for Web Speech API
window.fatmanVoices = [];
if ('speechSynthesis' in window) {
    window.fatmanVoices = window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = () => {
        window.fatmanVoices = window.speechSynthesis.getVoices();
    };
}

(function() {
    // 1. Inject the Floating Action Button
    const fab = document.createElement('div');
    fab.innerHTML = `
        <div id="fatman-fab">
            <span>🔥</span> Fatman Special
        </div>
    `;
    document.body.appendChild(fab);

    // 2. Inject the Modal UI
    const modal = document.createElement('div');
    modal.id = 'fatman-modal';
    modal.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(15, 23, 42, 0.95);
        z-index: 10000;
        display: none;
        flex-direction: column;
        color: white;
        font-family: 'Inter', sans-serif;
    `;
    modal.innerHTML = `
        <div style="padding: 20px; border-bottom: 1px solid #334155; display: flex; justify-content: space-between; align-items: center; background: #0F172A;">
    <div style="display:flex; align-items:center; gap: 15px;">
        <h2 style="margin:0; font-family:'Outfit'; color:#FF4B2B;">Fatman Module</h2>
        <select id="fatman-subject-select" onchange="window.switchFatmanSubject(this.value)" style="background:#1E293B; color:white; border:1px solid #475569; padding:5px 10px; border-radius:5px; font-family:'Inter'; outline:none; cursor:pointer;">
            <option value="geography">Geography</option>
            <option value="history">Ancient History</option>
            <option value="medieval">Medieval History</option>
            <option value="modern">Modern History</option>
            <option value="polity">Polity</option>
        <option value="static">Static GK</option>
            <option value="economics">Economics</option>
            <option value="science">Science &amp; Technology</option>
            <option value="environment">Environment &amp; Ecology</option>
            <option value="current_affairs">Current Affairs</option>
        </select>
    </div>
    <button id="fatman-close" style="background:none; border:none; color:white; font-size:24px; cursor:pointer;">&times;</button>
</div>
        <div style="display:flex; gap: 10px; padding: 15px 20px; background: #1E293B; overflow-x: auto;">
            <button class="fatman-tab active" data-target="fatman-notes" style="padding: 8px 16px; border-radius: 20px; border:none; background:#FF4B2B; color:white; font-weight:bold; cursor:pointer;">📖 Bite-Sized Notes</button>
            <button class="fatman-tab" data-target="fatman-flashcards" style="padding: 8px 16px; border-radius: 20px; border:1px solid #475569; background:transparent; color:white; font-weight:bold; cursor:pointer;">🃏 Flashcards</button>
            <button class="fatman-tab" data-target="fatman-mcqs" style="padding: 8px 16px; border-radius: 20px; border:1px solid #475569; background:transparent; color:white; font-weight:bold; cursor:pointer;">🎯 GS Drills (MCQs)</button>
                            <button class="fatman-tab" id="fatman-tab-timeline" data-target="fatman-timeline" style="padding: 8px 16px; border-radius: 20px; border:1px solid #475569; background:transparent; color:white; font-weight:bold; cursor:pointer; display:none;">&#8987; Timeline</button>
        </div>
        <div id="fatman-content" style="flex: 1; overflow-y: auto; padding: 20px;">
            <!-- Content injects here -->
        </div>
    `;
    document.body.appendChild(modal);

    // Ensure CSS is loaded once
    if(!document.getElementById('fatman-css')) {
        const style = document.createElement('style');
        style.id = 'fatman-css';
        style.textContent = `
            .fatman-card.flipped { transform: rotateY(180deg); }
            #fatman-content ul { padding-left: 20px; }
            #fatman-content li { margin-bottom: 10px; color: #CBD5E1; }
            #fatman-content h3 { color: #F87171; margin-top: 25px; border-bottom: 1px solid #334155; padding-bottom: 8px;}
            .mock-opt.selected { background: #38BDF8 !important; color: white !important; border-color: #38BDF8 !important; }
            .mock-opt.correct { background: #10B981 !important; color: white !important; border-color: #10B981 !important; }
            .mock-opt.wrong { background: #EF4444 !important; color: white !important; border-color: #EF4444 !important; }
            #fatman-fab {
                position: fixed;
                bottom: 20px;
                right: 20px;
                background: linear-gradient(135deg, #FF416C 0%, #FF4B2B 100%);
                color: white;
                padding: 12px 20px;
                border-radius: 30px;
                font-family: 'Outfit', sans-serif;
                font-weight: bold;
                font-size: 14px;
                box-shadow: 0 4px 15px rgba(255, 65, 108, 0.4);
                cursor: pointer;
                z-index: 9999;
                display: flex;
                align-items: center;
                gap: 8px;
                transition: transform 0.2s, bottom 0.3s;
            }
            #fatman-fab:active {
                transform: scale(0.95);
            }
            @media (max-width: 768px) {
                #fatman-fab {
                    bottom: 85px; /* Floats above the mobile bottom nav bar */
                    right: 15px;
                    padding: 10px 16px;
                    font-size: 13px;
                }
            }

        `;
        document.head.appendChild(style);
    }

    // 3. Logic & Events
    document.getElementById('fatman-fab').onclick = () => {
        modal.style.display = 'flex';
        renderFatmanNotes(); // Default view
    };
    document.getElementById('fatman-close').onclick = () => {
        modal.style.display = 'none';
        if (window.mockTimerInterval) clearInterval(window.mockTimerInterval);
        if (typeof window.stopFatmanAudio === 'function') window.stopFatmanAudio();
    };

    const tabs = document.querySelectorAll('.fatman-tab');
    tabs.forEach(tab => {
        tab.onclick = (e) => {
            tabs.forEach(t => { t.style.background = 'transparent'; t.style.border = '1px solid #475569'; t.classList.remove('active'); });
            e.target.style.background = '#FF4B2B';
            e.target.style.border = 'none';
            e.target.classList.add('active');
            
            if (window.mockTimerInterval) clearInterval(window.mockTimerInterval); // clear timer if leaving tab
            
            const target = e.target.getAttribute('data-target');
            if (target === 'fatman-notes') renderFatmanNotes();
            if (target === 'fatman-flashcards') renderFatmanFlashcards();
            if (target === 'fatman-mcqs') renderFatmanMCQMenu();
            if (target === 'fatman-timeline') { if(typeof window.renderFatmanTimeline === 'function') window.renderFatmanTimeline(); }
        };
    });

    window.renderFatmanNotes = renderFatmanNotes;
function renderFatmanNotes() {
        const content = document.getElementById('fatman-content');
        window.currentFatmanTopic = window.currentFatmanTopic || 'All';
        if(!window.fatmanGeography && !window.fatmanHistory && !window.fatmanMedieval && !window.fatmanModern && !window.polityData) {
            content.innerHTML = "<p>Data not found. Did fatman_data.js load?</p>";
            return;
        }
        content.innerHTML = `
            <div style="max-width: 800px; margin: 0 auto; background: #1E293B; padding: 20px; border-radius: 12px; line-height: 1.6; position:relative;">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:15px; margin-bottom:15px;">
                    <h1 style="color:#38BDF8; margin:0; font-size:24px;">${window.getFatmanData().chapter}</h1>
                    <div style="display:flex; gap:10px;">
                        <button id="btn-listen" onclick="window.toggleFatmanAudio()" style="background:#10B981; color:white; border:none; padding:8px 15px; border-radius:8px; cursor:pointer; font-weight:bold; font-family:'Inter'; display:flex; align-items:center; gap:5px; min-width: 100px; justify-content: center;">
                            &#128266; Listen
                        </button>
                        <button id="btn-stop-audio" onclick="window.stopFatmanAudio()" style="display:none; background:#EF4444; color:white; border:none; padding:8px 15px; border-radius:8px; cursor:pointer; font-weight:bold; font-family:'Inter'; align-items:center; gap:5px;">
                            &#9209; Stop
                        </button>
                    </div>
                </div>
                <div id="fatman-notes-content">
                    ${window.getFatmanData().notes}
                </div>
            </div>
        `;
        
        // Prepare the clickable audio blocks
        const contentDiv = document.getElementById('fatman-notes-content');
        if (contentDiv) {
            window.prepareTeacherAudio(contentDiv, window.getFatmanData().chapter);
        }
    }

// ===== SMART TEACHER TTS ENGINE (CLICK-TO-PLAY) =====
window.fatmanAudioQueue = [];
window.fatmanAudioElements = [];
window.fatmanAudioCurrentIndex = 0;
window.fatmanAudioState = 'stopped'; // 'stopped', 'playing', 'paused'

window.updateAudioUI = function() {
    const btnListen = document.getElementById('btn-listen');
    const btnStop = document.getElementById('btn-stop-audio');
    if (!btnListen) return;

    if (window.fatmanAudioState === 'stopped') {
        btnListen.innerHTML = '&#128266; Listen';
        btnListen.style.background = '#10B981'; // Green
        if(btnStop) btnStop.style.display = 'none';
        
        // Remove highlights
        window.fatmanAudioElements.forEach(el => {
            if(el) {
                el.style.borderLeft = 'none';
                el.style.paddingLeft = '0';
            }
        });
    } else if (window.fatmanAudioState === 'playing') {
        btnListen.innerHTML = '&#9208; Pause';
        btnListen.style.background = '#F59E0B'; // Orange
        if(btnStop) btnStop.style.display = 'flex';
    } else if (window.fatmanAudioState === 'paused') {
        btnListen.innerHTML = '&#9654; Resume';
        btnListen.style.background = '#38BDF8'; // Blue
        if(btnStop) btnStop.style.display = 'flex';
    }
};

window.stopFatmanAudio = function() {
    if (window._fatmanKeepAliveTimer) {
        clearInterval(window._fatmanKeepAliveTimer);
        window._fatmanKeepAliveTimer = null;
    }
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
    }
    window.fatmanAudioState = 'stopped';
    window.updateAudioUI();
};

window.playFatmanAudioFromIndex = function(index) {
    if (!('speechSynthesis' in window)) return;
    
    // Temporarily set state to stopped so onend doesn't trigger a skip
    window.fatmanAudioState = 'stopped'; 
    window.speechSynthesis.cancel();
    window.fatmanAudioCurrentIndex = index;
    
    // Slight delay to allow cancel() to fully clear browser TTS queue
    setTimeout(() => {
        window.fatmanAudioState = 'playing'; // Re-engage state
        window.speakNextFatmanAudio();
    }, 100);
};

window.speakNextFatmanAudio = function() {
    if (window.fatmanAudioCurrentIndex >= window.fatmanAudioQueue.length) {
        window.fatmanAudioState = 'stopped';
        window.updateAudioUI();
        return;
    }
    
    // Highlight current element
    window.fatmanAudioElements.forEach((el, i) => {
        if (!el) return;
        if (i === window.fatmanAudioCurrentIndex) {
            el.style.borderLeft = '4px solid #10B981';
            el.style.paddingLeft = '10px';
            el.style.backgroundColor = 'rgba(16, 185, 129, 0.05)';
            // Scroll into view if needed smoothly
            el.scrollIntoView({behavior: "smooth", block: "center", inline: "nearest"});
        } else {
            el.style.borderLeft = 'none';
            el.style.paddingLeft = '0';
            el.style.backgroundColor = 'transparent';
        }
    });

    let textToRead = window.fatmanAudioQueue[window.fatmanAudioCurrentIndex];
    
    // Clean up LaTeX and symbols for better TTS pronunciation
    if (textToRead) {
        // Fix scientific notation like $9.46 \times 10^{12}$
        textToRead = textToRead.replace(/\$([\d\.]+)\s*\\times\s*10\^\{?(\d+)\}?\$/g, '$1 times 10 to the power of $2');
        textToRead = textToRead.replace(/\$/g, ''); 
        textToRead = textToRead.replace(/°C/g, ' degrees Celsius ');
        textToRead = textToRead.replace(/°/g, ' degrees ');
        textToRead = textToRead.replace(/g\/cm³/g, ' grams per cubic centimeter ');
        textToRead = textToRead.replace(/&/g, ' and ');
    }

    let utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    
    const voices = window.fatmanVoices.length > 0 ? window.fatmanVoices : window.speechSynthesis.getVoices();
    
    // Tier 1: Exact Indian English voices (en-IN locale)
    let preferredVoice = voices.find(v => v.lang === 'en-IN');
    
    // Tier 2: Known Indian voice names on different platforms
    if (!preferredVoice) {
        preferredVoice = voices.find(v =>
            v.name.toLowerCase().includes('raveena') ||   // Apple iOS Indian
            v.name.toLowerCase().includes('heera') ||     // Microsoft Indian
            v.name.toLowerCase().includes('veena') ||     // Apple macOS Indian
            v.name.toLowerCase().includes('priya') ||     // Common Indian name
            v.name.toLowerCase().includes('neerja') ||    // Indian voice
            v.name.toLowerCase().includes('google हिन्दी') === false && v.lang.includes('en-IN')
        );
    }
    
    // Tier 3: Any en-IN variant
    if (!preferredVoice) {
        preferredVoice = voices.find(v => v.lang.startsWith('en-IN'));
    }
    
    // Tier 4: Any non-US English (British, Australian etc.) - still better than robotic US
    if (!preferredVoice) {
        preferredVoice = voices.find(v =>
            v.lang.includes('en-') && !v.lang.includes('en-US')
        );
    }
    
    // Tier 5: Any English voice as last resort
    if (!preferredVoice) {
        preferredVoice = voices.find(v => v.lang.includes('en-'));
    }
    
    // Force Indian English locale on the utterance so the engine uses Indian accent rules
    utterance.lang = 'en-IN';
    if (preferredVoice) utterance.voice = preferredVoice;

    utterance.onend = function() {
        // Only proceed if we are still playing (not stopped or paused)
        if (window.fatmanAudioState === 'playing') {
            window.fatmanAudioCurrentIndex++;
            window.speakNextFatmanAudio();
        }
    };
    
    utterance.onerror = function(e) {
        if(e.error !== 'canceled') {
            console.error("SpeechSynthesis error:", e);
            window.fatmanAudioState = 'stopped';
            window.updateAudioUI();
        }
    };

    window.speechSynthesis.speak(utterance);
    window.fatmanAudioState = 'playing';
    window.updateAudioUI();
};

window.toggleFatmanAudio = function() {
    if (!('speechSynthesis' in window)) {
        alert("Sorry, your browser doesn't support text-to-speech!");
        return;
    }

    if (window.fatmanAudioState === 'playing') {
        window.speechSynthesis.pause();
        window.fatmanAudioState = 'paused';
        window.updateAudioUI();
        return;
    } 
    
    if (window.fatmanAudioState === 'paused') {
        window.speechSynthesis.resume();
        window.fatmanAudioState = 'playing';
        window.updateAudioUI();
        return;
    }

    // If stopped, start from the beginning
    window.playFatmanAudioFromIndex(0);
};

window.prepareTeacherAudio = function(contentDiv, chapterName) {
    window.fatmanAudioQueue = [];
    window.fatmanAudioElements = [];
    
    // First item is the welcome message (we map it to the title or first element)
    const elements = Array.from(contentDiv.querySelectorAll('h2, h3, h4, p, li, tr'));
    
    if(elements.length === 0) return;

    elements.forEach((el, index) => {
        let script = "";
        
        // Add welcome message to the very first element
        if (index === 0) {
            script += "Alright, let's master " + chapterName + ". I'll highlight the key points. Click any sentence to jump around. Here we go. ... ";
        }

        if (el.tagName.match(/^H[1-6]$/)) {
            script += " Moving on to topic: " + el.innerText + ". ";
        } else if (el.tagName === 'P') {
            script += el.innerText + ". ";
        } else if (el.tagName === 'LI') {
            let strongEl = el.querySelector('strong, b');
            if (strongEl) {
                let concept = strongEl.innerText.replace(/:/g, '').trim();
                let detail = el.innerText.replace(strongEl.innerText, '').replace(/^[:\-\s]+/, '').trim();
                
                script += " Key point: " + concept + ". Let me repeat. " + concept + ". ";
                if (detail.length > 0) {
                    script += detail + ". Again, " + detail + ". ";
                }
            } else {
                let txt = el.innerText.trim();
                if (txt.length > 0) {
                    script += " Note this: " + txt + ". I repeat. " + txt + ". ";
                }
            }
        } else if (el.tagName === 'TR') {
            // Handle table rows
            let ths = el.querySelectorAll('th');
            if (ths.length > 0) {
                script += " Table headers: " + el.innerText.replace(/\s+/g, ' ').trim() + ". ";
            } else {
                let tds = el.querySelectorAll('td');
                if (tds.length === 2) {
                    let col1 = tds[0].innerText.replace(/:/g, '').trim();
                    let col2 = tds[1].innerText.trim();
                    script += col1 + ": " + col2 + ". ";
                } else {
                    let txt = el.innerText.replace(/\s+/g, ' ').trim();
                    if (txt.length > 0) {
                        script += " Fact: " + txt + ". ";
                    }
                }
            }
        }
        
        window.fatmanAudioQueue.push(script);
        window.fatmanAudioElements.push(el);
        
        // Make it clickable
        el.style.cursor = 'pointer';
        el.title = 'Click to read from here';
        el.style.transition = 'all 0.2s';
        
        el.addEventListener('mouseenter', function() {
            if (window.fatmanAudioCurrentIndex !== index || window.fatmanAudioState === 'stopped') {
                this.style.backgroundColor = 'rgba(16, 185, 129, 0.2)'; // Brighter green highlight
                this.style.borderLeft = '4px solid #10B981';
                this.style.paddingLeft = '10px';
            }
        });
        
        el.addEventListener('mouseleave', function() {
            if (window.fatmanAudioCurrentIndex !== index || window.fatmanAudioState === 'stopped') {
                this.style.backgroundColor = 'transparent';
                this.style.borderLeft = 'none';
                this.style.paddingLeft = '0';
            }
        });
        
        el.addEventListener('click', function(e) {
            e.stopPropagation();
            if (window.fatmanAudioCurrentIndex === index && window.fatmanAudioState === 'playing') {
                // Clicking the currently speaking element -> Pause
                window.toggleFatmanAudio();
            } else if (window.fatmanAudioCurrentIndex === index && window.fatmanAudioState === 'paused') {
                // Clicking the currently paused element -> Resume
                window.toggleFatmanAudio();
            } else {
                // Clicking any other element -> always start playing from HERE immediately
                window.playFatmanAudioFromIndex(index);
                // Visual feedback: show a small toast
                const toast = document.createElement('div');
                toast.textContent = '\u25B6 Playing from here...';
                toast.style.cssText = 'position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:#10B981;color:white;padding:8px 18px;border-radius:20px;font-size:0.85em;z-index:9999;pointer-events:none;opacity:1;transition:opacity 0.5s;';
                document.body.appendChild(toast);
                setTimeout(() => { toast.style.opacity = '0'; }, 1500);
                setTimeout(() => { toast.remove(); }, 2100);
            }
        });
        
        // Visual cursor hint so users know they can click
        el.style.cursor = 'pointer';
        el.title = '\u25B6 Click to start reading from here';
    });
};



// ===== SPACED REPETITION SYSTEM =====
window.getFatmanSRSKey = function() {
    return 'fatman_srs_' + (window.currentFatmanSubject || 'geography');
};
window.getFatmanSRS = function() {
    try { return JSON.parse(localStorage.getItem(window.getFatmanSRSKey()) || '{}'); } catch(e) { return {}; }
};
window.saveFatmanSRS = function(srs) {
    localStorage.setItem(window.getFatmanSRSKey(), JSON.stringify(srs));
};
window.getSRSScore = function(cardFront) {
    const srs = window.getFatmanSRS();
    return srs[cardFront] || { interval: 1, ease: 2.5, due: 0, streak: 0 };
};
window.updateSRSCard = function(cardFront, quality) {
    // quality: 0=Again, 3=Hard, 4=Good, 5=Easy (SM-2 algorithm simplified)
    const srs = window.getFatmanSRS();
    let card = srs[cardFront] || { interval: 1, ease: 2.5, due: 0, streak: 0 };
    
    if (quality < 3) {
        card.interval = 1;
        card.streak = 0;
    } else {
        if (card.streak === 0) card.interval = 1;
        else if (card.streak === 1) card.interval = 6;
        else card.interval = Math.round(card.interval * card.ease);
        card.ease = Math.max(1.3, card.ease + 0.1 - (5 - quality) * 0.08);
        card.streak++;
    }
    card.due = Date.now() + card.interval * 86400000;
    srs[cardFront] = card;
    window.saveFatmanSRS(srs);
};
// Sort flashcards by SRS due date (overdue first, new first, well-spaced last)
window.getSRSSortedFlashcards = function(cards) {
    const now = Date.now();
    return [...cards].sort((a, b) => {
        const cardA = a.card || a;
        const cardB = b.card || b;
        const sa = window.getSRSScore(cardA.front || cardA.question || '');
        const sb = window.getSRSScore(cardB.front || cardB.question || '');
        const aDue = sa.due - now;
        const bDue = sb.due - now;
        return aDue - bDue; // Overdue cards first
    });
};

    window.renderFatmanFlashcards = renderFatmanFlashcards;
    function renderFatmanFlashcards() {
    const content = document.getElementById('fatman-content');
        window.currentFatmanTopic = window.currentFatmanTopic || 'All';
    const allCards = window.getFatmanData().flashcards;
    let uniqueTopics = ['All', ...new Set(allCards.map(c => c.topic))];
    
    // Load mastered cards from localStorage
    let masteredStr = localStorage.getItem(`fatman_mastered_cards_${window.currentFatmanSubject}`);
    let mastered = masteredStr ? JSON.parse(masteredStr) : [];
    
    // Filter to get only unmastered cards
    let deck = [];
    allCards.forEach((c, idx) => {
        if (!mastered.includes(idx)) {
            if (window.currentFatmanTopic === 'All' || c.topic === window.currentFatmanTopic) {
                deck.push({ card: c, originalIndex: idx });
            }
        }
    });

    if (deck.length === 0) {
        content.innerHTML = `
            <div style="max-width:600px; margin: 40px auto; text-align:center; background:#1E293B; padding:30px; border-radius:12px; border:1px solid #334155;">
                <h2 style="color:#10B981; font-family:'Outfit';">🎉 Deck Conquered!</h2>
                <p style="color:#CBD5E1; margin-bottom:20px;">You have successfully mastered all ${allCards.length} facts in this section.</p>
                <button onclick="window.resetFatmanDeck()" style="background:#38BDF8; color:white; border:none; padding:12px 24px; border-radius:8px; font-weight:bold; cursor:pointer;">🔄 Reset Deck & Practice Again</button>
            </div>
        `;
        return;
    }

    // Sort deck by SRS logic instead of purely random
    if (typeof window.getSRSSortedFlashcards === 'function') {
        deck = window.getSRSSortedFlashcards(deck);
    } else {
        deck.sort(() => 0.5 - Math.random());
    }
    
    // Render the first card in the deck
    const activeCard = deck[0];
    const totalLeft = deck.length;
    const progress = Math.round((mastered.length / allCards.length) * 100);

    let html = `
        <div style="max-width:600px; margin: 0 auto; text-align:center;">
            
            
            <!-- Topic Filter -->
            <div style="margin-bottom: 20px; text-align: left;">
                <label style="color:#94A3B8; font-size:14px; margin-right:10px;">Filter Topic:</label>
                <select id="fc-topic-filter" onchange="window.currentFatmanTopic = this.value; window.renderFatmanFlashcards()" style="background:#334155; color:white; border:1px solid #475569; padding:8px; border-radius:8px; outline:none; font-family:'Inter'; width:200px;">
                    ${uniqueTopics.map(t => `<option value="${t}" ${window.currentFatmanTopic === t ? 'selected' : ''}>${t}</option>`).join('')}
                </select>
            </div>
            
            <!-- Progress Bar -->

            <div style="display:flex; justify-content:space-between; color:#94A3B8; font-size:14px; margin-bottom:8px;">
                <span>Mastered: ${mastered.length} / ${allCards.length}</span>
                <span>Remaining: ${totalLeft}</span>
            </div>
            <div style="width:100%; background:#334155; border-radius:10px; height:8px; margin-bottom: 25px; overflow:hidden;">
                <div style="width:${progress}%; background:#10B981; height:100%; transition: width 0.3s;"></div>
            </div>

            <!-- The Card -->
            <div id="active-fc-container" style="perspective: 1000px; height: 250px; cursor: pointer;" onclick="this.querySelector('.fatman-card').classList.toggle('flipped'); document.getElementById('fc-actions').style.display='flex';">
                <div class="fatman-card" style="width: 100%; height: 100%; transition: transform 0.6s; transform-style: preserve-3d; position: relative;">
                    <!-- FRONT -->
                    <div style="position: absolute; width: 100%; height: 100%; backface-visibility: hidden; background: #1E293B; border-radius: 16px; display:flex; flex-direction:column; align-items:center; justify-content:center; padding: 30px; box-sizing: border-box; font-size: 22px; border: 2px solid #475569; color: white;">
                        <span style="font-size:12px; color:#94A3B8; position:absolute; top:15px;">Tap to Flip</span>
                        ${activeCard.card.front}
                    </div>
                    <!-- BACK -->
                    <div style="position: absolute; width: 100%; height: 100%; backface-visibility: hidden; background: #38BDF8; color: white; border-radius: 16px; display:flex; flex-direction:column; align-items:center; justify-content:center; padding: 30px; box-sizing: border-box; font-size: 22px; font-weight: bold; transform: rotateY(180deg); box-shadow: 0 10px 25px rgba(56,189,248,0.3);">
                        ${activeCard.card.back}
                    </div>
                </div>
            </div>

            <!-- Action Buttons (Hidden until flipped) -->
            <div id="fc-actions" style="display:none; justify-content:center; gap:10px; margin-top:30px; flex-wrap:wrap;">
                <button onclick="event.stopPropagation(); window.updateSRSCard(String.raw\`${activeCard.card.front.replace(/`/g, '\\`')}\`, 0); window.nextFatmanCard();" style="flex:1; min-width:80px; padding: 12px 10px; border-radius: 8px; border:none; background:#EF4444; color:white; cursor:pointer; font-weight:bold; font-size:13px; line-height:1.4;">
                    &#128257; Again<br><span style="font-size:10px; opacity:0.8;">&lt;1 d</span>
                </button>
                <button onclick="event.stopPropagation(); window.updateSRSCard(String.raw\`${activeCard.card.front.replace(/`/g, '\\`')}\`, 3); window.nextFatmanCard();" style="flex:1; min-width:80px; padding: 12px 10px; border-radius: 8px; border:none; background:#F59E0B; color:white; cursor:pointer; font-weight:bold; font-size:13px; line-height:1.4;">
                    &#128165; Hard<br><span style="font-size:10px; opacity:0.8;">~1 d</span>
                </button>
                <button onclick="event.stopPropagation(); window.updateSRSCard(String.raw\`${activeCard.card.front.replace(/`/g, '\\`')}\`, 4); window.nextFatmanCard();" style="flex:1; min-width:80px; padding: 12px 10px; border-radius: 8px; border:none; background:#10B981; color:white; cursor:pointer; font-weight:bold; font-size:13px; line-height:1.4;">
                    &#128077; Good<br><span style="font-size:10px; opacity:0.8;">+3 d</span>
                </button>
                <button onclick="event.stopPropagation(); window.updateSRSCard(String.raw\`${activeCard.card.front.replace(/`/g, '\\`')}\`, 5); window.markFatmanGotIt(${activeCard.originalIndex}); window.nextFatmanCard();" style="flex:1; min-width:80px; padding: 12px 10px; border-radius: 8px; border:none; background:#38BDF8; color:#0F172A; cursor:pointer; font-weight:bold; font-size:13px; line-height:1.4;">
                    &#9889; Easy<br><span style="font-size:10px; opacity:0.8;">Master</span>
                </button>
            </div>
            
            <button onclick="window.resetFatmanDeck()" style="margin-top:40px; background:transparent; color:#94A3B8; border:1px solid #475569; padding:8px 16px; border-radius:8px; cursor:pointer; font-size:12px;">Reset Deck Progress</button>

        </div>
    `;
    content.innerHTML = html;
}

window.markFatmanGotIt = function(originalIndex) {
    let masteredStr = localStorage.getItem(`fatman_mastered_cards_${window.currentFatmanSubject}`);
    let mastered = masteredStr ? JSON.parse(masteredStr) : [];
    
    if(!mastered.includes(originalIndex)) {
        mastered.push(originalIndex);
        localStorage.setItem(`fatman_mastered_cards_${window.currentFatmanSubject}`, JSON.stringify(mastered));
    }
    
    // Re-render to show next card
    renderFatmanFlashcards();
};

window.markFatmanReview = function() {
    // Doesn't add to mastered list. Just re-renders to pull another random unmastered card.
    renderFatmanFlashcards();
};

window.resetFatmanDeck = function() {
    if(confirm("Are you sure you want to reset your flashcard progress?")) {
        localStorage.removeItem(`fatman_mastered_cards_${window.currentFatmanSubject}`);
        renderFatmanFlashcards();
    }
};

window.renderFatmanMCQMenu = renderFatmanMCQMenu;
    function renderFatmanMCQMenu() {
        const content = document.getElementById('fatman-content');
        window.currentFatmanTopic = window.currentFatmanTopic || 'All';
        const allMcqs = window.getFatmanData().mcqs;
        
        // Get unique topics
        const topics = ['All', ...new Set(allMcqs.map(q => q.topic).filter(Boolean))].sort();
        
        const topicPills = topics.map(t => `
            <button onclick="window.currentFatmanTopic='${t}'; renderFatmanMCQMenu();" 
                style="padding: 6px 14px; border-radius: 20px; border: 1px solid ${t === window.currentFatmanTopic ? 'none' : '#475569'}; 
                background: ${t === window.currentFatmanTopic ? '#FF4B2B' : '#1E293B'}; 
                color:white; cursor:pointer; font-size:13px; font-family:'Inter'; white-space:nowrap;">
                ${t}
            </button>`).join('');
        
        const filteredCount = window.currentFatmanTopic === 'All' ? allMcqs.length : allMcqs.filter(q => q.topic === window.currentFatmanTopic).length;
        
        content.innerHTML = `
            <div style="max-width:800px; margin: 0 auto; margin-top: 20px;">
                <h2 style="color:white; margin-bottom:8px; text-align:center;">&#127919; GS Drills</h2>
                <p style="color:#94A3B8; margin-bottom: 15px; text-align:center;">Filter by topic, then choose mode.</p>
                
                <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom: 20px; padding: 12px; background:#1E293B; border-radius:12px;">
                    ${topicPills}
                </div>
                
                <p style="color:#38BDF8; text-align:center; font-size:14px; margin-bottom:20px;">
                    <strong>${filteredCount}</strong> questions ${window.currentFatmanTopic !== 'All' ? 'in <strong style=color:#F59E0B>' + window.currentFatmanTopic + '</strong>' : 'total'}
                </p>
                
                <div style="display:flex; gap:15px; flex-direction:column; align-items:center;">
                    <button onclick="window.startFatmanPractice()" style="background:#334155; border:1px solid #475569; color:white; padding: 15px 30px; font-size:18px; border-radius:12px; width: 100%; max-width: 400px; cursor:pointer; font-family:'Outfit';">
                        &#128218; Practice Mode (${filteredCount} Qs)
                    </button>
                    <button onclick="window.startFatmanMock()" style="background: linear-gradient(135deg, #FF416C 0%, #FF4B2B 100%); border:none; color:white; padding: 15px 30px; font-size:18px; font-weight:bold; border-radius:12px; width: 100%; max-width: 400px; cursor:pointer; font-family:'Outfit'; box-shadow: 0 4px 15px rgba(255, 65, 108, 0.4);">
                        &#9889; Grand Test (25 Qs, 5 Mins)
                    </button>
                    <button onclick="window.renderFatmanMistakeNotebook()" style="background: #0F172A; border:1px solid #EF4444; color:#FCA5A5; padding: 15px 30px; font-size:18px; border-radius:12px; width: 100%; max-width: 400px; cursor:pointer; font-family:'Outfit'; margin-top:10px;">
                        &#128211; Mistake Notebook
                    </button>
                </div>
            </div>
        `;
    }

    window.startFatmanPractice = function(topicFilter) {
        const content = document.getElementById('fatman-content');
        window.currentFatmanTopic = topicFilter || window.currentFatmanTopic || 'All';
        let mcqs = window.getFatmanData().mcqs;
        if (window.currentFatmanTopic !== 'All') {
            mcqs = mcqs.filter(q => q.topic === window.currentFatmanTopic);
        }
        let html = '<div style="max-width:800px; margin: 0 auto;">';
        
        mcqs.forEach((q, qidx) => {
            html += `
                <div style="background: #1E293B; margin-bottom: 20px; padding: 20px; border-radius: 12px; border: 1px solid #334155;">
                    <h3 style="margin-top:0; color:#F1F5F9; font-size: 16px; font-weight:600;">Q${qidx+1}: ${q.question}</h3>
                    <div style="display:flex; flex-direction:column; gap:10px; margin-top:15px;">
            `;
            q.options.forEach((opt, optidx) => {
                const isCorrect = (optidx === q.correct);
                html += `
                    <button onclick="window.logFatmanMistake(window.getFatmanData().mcqs.indexOf(q), ${isCorrect}); this.parentElement.nextElementSibling.style.display='block'; this.style.background='${isCorrect ? '#10B981' : '#EF4444'}'; this.style.color='white';" style="padding: 12px; text-align: left; background: #334155; color: #CBD5E1; border: none; border-radius: 8px; cursor: pointer; transition: 0.2s;">
                        ${String.fromCharCode(65+optidx)}. ${opt}
                    </button>
                `;
            });
            html += `
                    </div>
                    <div style="display:none; margin-top: 15px; padding: 15px; background: rgba(16, 185, 129, 0.1); border-left: 4px solid #10B981; color: #A7F3D0; font-size: 14px; border-radius: 0 8px 8px 0;">
                        <strong>Explanation:</strong> ${q.explanation}
                    </div>
                </div>
            `;
        });
        html += '</div>';
        content.innerHTML = html;
    };

    window.startFatmanMock = function() {
        // Randomly select 20 questions
        let allQs = [...window.getFatmanData().mcqs];
        allQs.sort(() => 0.5 - Math.random());
        window.mockQs = allQs.slice(0, 25);
        window.mockAnswers = new Array(25).fill(-1); // -1 means unattempted
        
        const content = document.getElementById('fatman-content');
        window.currentFatmanTopic = window.currentFatmanTopic || 'All';
        let html = `
            <div id="mock-header" style="position: sticky; top: -20px; background: #0F172A; padding: 15px; border-bottom: 2px solid #334155; z-index: 10; display:flex; justify-content: space-between; align-items:center; border-radius: 0 0 12px 12px; margin-bottom:20px;">
                <div style="font-weight:bold; color: #F87171; font-size: 18px;">Grand Test</div>
                <div id="mock-timer" style="font-weight:bold; color: #10B981; font-size: 20px; font-family: monospace;">05:00</div>
                <button onclick="window.submitFatmanMock()" style="background:#38BDF8; color:white; border:none; padding:8px 16px; border-radius:8px; font-weight:bold; cursor:pointer;">Submit</button>
            </div>
            <div style="max-width:800px; margin: 0 auto;" id="mock-questions-container">
        `;
        
        window.mockQs.forEach((q, qidx) => {
            html += `
                <div class="mock-q-card" id="mock-q-${qidx}" style="background: #1E293B; margin-bottom: 20px; padding: 20px; border-radius: 12px; border: 1px solid #334155;">
                    <h3 style="margin-top:0; color:#F1F5F9; font-size: 16px; font-weight:600;">Q${qidx+1}: ${q.question}</h3>
                    <div style="display:flex; flex-direction:column; gap:10px; margin-top:15px;">
            `;
            q.options.forEach((opt, optidx) => {
                html += `
                    <button class="mock-opt mock-opt-${qidx}" onclick="window.selectMockAnswer(${qidx}, ${optidx})" style="padding: 12px; text-align: left; background: #334155; color: #CBD5E1; border: 2px solid transparent; border-radius: 8px; cursor: pointer; transition: 0.2s;">
                        ${String.fromCharCode(65+optidx)}. ${opt}
                    </button>
                `;
            });
            html += `
                    </div>
                    <div class="mock-exp" id="mock-exp-${qidx}" style="display:none; margin-top: 15px; padding: 15px; background: rgba(16, 185, 129, 0.1); border-left: 4px solid #10B981; color: #A7F3D0; font-size: 14px; border-radius: 0 8px 8px 0;">
                        <strong>Explanation:</strong> ${q.explanation}
                    </div>
                </div>
            `;
        });
        html += '</div>';
        content.innerHTML = html;

        // Start Timer (wall-clock anchored)
        let timeRemaining = 300; // 5 minutes in seconds
        const mockEndMs = Date.now() + timeRemaining * 1000;
        window.mockTimerInterval = setInterval(() => {
            timeRemaining = Math.max(0, Math.ceil((mockEndMs - Date.now()) / 1000));
            const timerEl = document.getElementById('mock-timer');
            if (!timerEl) { clearInterval(window.mockTimerInterval); return; }
            let m = Math.floor(timeRemaining / 60).toString().padStart(2, '0');
            let s = (timeRemaining % 60).toString().padStart(2, '0');
            timerEl.innerText = `${m}:${s}`;
            
            if(timeRemaining <= 60) timerEl.style.color = '#EF4444';
            
            if(timeRemaining <= 0) {
                clearInterval(window.mockTimerInterval);
                window.submitFatmanMock();
            }
        }, 500);
    };

    window.selectMockAnswer = function(qidx, optidx) {
        // Unselect others
        const btns = document.querySelectorAll(`.mock-opt-${qidx}`);
        btns.forEach(b => b.classList.remove('selected'));
        
        // Select current
        btns[optidx].classList.add('selected');
        window.mockAnswers[qidx] = optidx;
    };

    window.submitFatmanMock = function() {
        if(window.mockTimerInterval) clearInterval(window.mockTimerInterval);
        document.getElementById('mock-timer').innerText = "TEST OVER";
        
        let correct = 0;
        let incorrect = 0;
        let unattempted = 0;

        window.mockQs.forEach((q, qidx) => {
            const btns = document.querySelectorAll(`.mock-opt-${qidx}`);
            const userAns = window.mockAnswers[qidx];
            
            // Show correct answer explicitly (guard against malformed questions)
            if (btns[q.correct]) btns[q.correct].classList.add('correct');
            
            if(userAns === -1) {
                unattempted++;
            } else if(userAns === q.correct) {
                correct++;
                window.logFatmanMistake(window.getFatmanData().mcqs.indexOf(q), true);
            } else {
                incorrect++;
                if (btns[userAns]) btns[userAns].classList.add('wrong');
                window.logFatmanMistake(window.getFatmanData().mcqs.indexOf(q), false);
            }
            
            // Show explanation
            document.getElementById(`mock-exp-${qidx}`).style.display = 'block';
            
            // Disable buttons
            btns.forEach(b => { b.style.pointerEvents = 'none'; });
        });

        // SSC CGL Marking: +2 for correct, -0.5 for wrong
        let score = (correct * 2) - (incorrect * 0.5);
        let maxScore = 50;
        let accuracy = correct + incorrect > 0 ? Math.round((correct / (correct + incorrect)) * 100) : 0;

        const resultHtml = `
            <div style="background: linear-gradient(135deg, #1E293B 0%, #0F172A 100%); padding: 30px; border-radius: 12px; border: 2px solid #38BDF8; margin-bottom: 30px; text-align: center;">
                <h2 style="color:white; margin:0 0 10px 0;">Test Results</h2>
                <div style="font-size: 36px; font-weight: 800; color: #38BDF8; margin-bottom: 20px;">Score: ${score} / ${maxScore}</div>
                <div style="display:flex; justify-content: center; gap: 20px; font-size: 14px; color: #CBD5E1;">
                    <div>✅ Correct: <span style="color:#10B981; font-weight:bold;">${correct}</span></div>
                    <div>❌ Wrong: <span style="color:#EF4444; font-weight:bold;">${incorrect}</span></div>
                    <div>⚪ Skipped: <span style="font-weight:bold;">${unattempted}</span></div>
                </div>
                <div style="margin-top: 15px; font-size: 14px; color: #94A3B8;">Accuracy: ${accuracy}%</div>
            </div>
        `;
        
        document.getElementById('mock-questions-container').insertAdjacentHTML('afterbegin', resultHtml);
        document.getElementById('fatman-content').scrollTo(0, 0);
    };

})();


window.renderFatmanTimeline = function() {
    if (window.currentFatmanSubject !== 'history') return;
    
    let html = `
        <div style="max-width:800px; margin: 0 auto; color: white;">
            <h3 style="color:#F59E0B; text-align:center; margin-bottom: 30px; font-size: 1.8rem; font-family: 'Outfit';">Ancient India Chronology</h3>
            <div class="timeline-container" style="padding-bottom: 50px;">
    `;

    const timelineData = [
        { period: "2500 BC - 1750 BC", title: "Indus Valley Civilization", desc: "Bronze Age civilization. Major sites: Harappa, Mohenjo-Daro, Lothal, Dholavira. Known for urban planning and drainage." },
        { period: "1500 BC - 1000 BC", title: "Early Vedic Age", desc: "Rig Veda composed. Pastoral society. Sapta Sindhu region." },
        { period: "1000 BC - 600 BC", title: "Later Vedic Age", desc: "Sama, Yajur, Atharva Vedas. Iron discovered. Shift to Gangetic plains. Varna system rigidifies." },
        { period: "6th Century BC", title: "Age of Mahajanapadas & Religious Reforms", desc: "16 Mahajanapadas emerge (Magadha most powerful). Birth of Buddhism (Gautama Buddha) and Jainism (Mahavira)." },
        { period: "544 BC - 412 BC", title: "Haryanka Dynasty", desc: "Bimbisara, Ajatashatru, Udayin. Capital shifted from Rajgir to Pataliputra." },
        { period: "412 BC - 344 BC", title: "Shishunaga Dynasty", desc: "Shishunaga and Kalashoka. 2nd Buddhist Council held." },
        { period: "344 BC - 322 BC", title: "Nanda Dynasty", desc: "Founded by Mahapadma Nanda. Alexander's invasion (326 BC) during Dhana Nanda's reign." },
        { period: "322 BC - 185 BC", title: "Mauryan Empire", desc: "Founded by Chandragupta Maurya (defeated Seleucus Nicator). Ashoka (268-232 BC) embraces Buddhism after Kalinga War." },
        { period: "300 BC - 300 AD", title: "Sangam Age", desc: "Three early kingdoms in South India: Cheras (Kerala), Cholas (Tamil Nadu), Pandyas (Madurai)." },
        { period: "185 BC - 300 AD", title: "Post-Mauryan & Foreign Invasions", desc: "Shungas, Kanvas, Satavahanas (Deccan). Indo-Greeks (Menander), Shakas (Rudradaman), Parthians, Kushanas (Kanishka)." },
        { period: "319 AD - 540 AD", title: "Gupta Empire (Golden Age)", desc: "Founded by Sri Gupta. Chandragupta I (started Gupta Era). Samudragupta (Napoleon of India). Chandragupta II (Navaratnas, Fa-Hien). Kalidasa, Aryabhata." },
        { period: "550 AD - 750 AD", title: "Chalukyas & Pallavas", desc: "Chalukyas of Badami (Pulakesin II). Pallavas of Kanchi (Narasimhavarman). Dravidian temple architecture begins." },
        { period: "606 AD - 647 AD", title: "Harshavardhana (Pushyabhuti)", desc: "Capital at Kannauj. Hiuen Tsang visits India. Defeated by Pulakesin II on Narmada banks." }
    ];

    timelineData.forEach((item, index) => {
        const isLast = index === timelineData.length - 1;
        html += `
            <div style="display:flex; margin-bottom: 0px; position: relative; min-height: 80px;">
                <div style="width: 150px; text-align: right; padding-right: 20px; font-weight: bold; color: #38BDF8; font-size: 1.1rem; flex-shrink: 0;">${item.period}</div>
                <div style="width: 16px; height: 16px; border-radius: 50%; background: #F59E0B; position: relative; z-index: 2; margin-top: 3px; flex-shrink: 0; box-shadow: 0 0 10px rgba(245, 158, 11, 0.5);"></div>
                ${!isLast ? '<div style="border-left: 2px dashed #475569; position: absolute; left: 157px; top: 19px; bottom: -3px; z-index: 1;"></div>' : ''}
                <div style="flex: 1; padding-left: 30px; padding-bottom: 30px; margin-top: -3px;">
                    <h4 style="margin: 0 0 8px 0; color: #F1F5F9; font-size: 1.25rem;">${item.title}</h4>
                    <p style="margin: 0; color: #94A3B8; font-size: 1rem; line-height: 1.5;">${item.desc}</p>
                </div>
            </div>
        `;
    });

    html += `
            </div>
        </div>
    `;
    
    document.getElementById("fatman-content").innerHTML = html;
};

window.nextFatmanCard = function() { window.renderFatmanFlashcards(); };

// --- MISTAKE NOTEBOOK ENGINE ---
window.logFatmanMistake = function(qIndex, isCorrect) {
    if (qIndex === -1 || qIndex === undefined) return;
    const key = 'fatman_mistakes_' + window.currentFatmanSubject;
    let mistakes = JSON.parse(localStorage.getItem(key) || '{}');
    
    if (!isCorrect) {
        mistakes[qIndex] = 0; 
    } else {
        if (mistakes[qIndex] !== undefined) {
            mistakes[qIndex]++;
            if (mistakes[qIndex] >= 3) {
                delete mistakes[qIndex];
            }
        }
    }
    localStorage.setItem(key, JSON.stringify(mistakes));
};

window.renderFatmanMistakeNotebook = function() {
    const content = document.getElementById('fatman-content');
    const key = 'fatman_mistakes_' + window.currentFatmanSubject;
    const mistakes = JSON.parse(localStorage.getItem(key) || '{}');
    const allMcqs = window.getFatmanData().mcqs;
    
    const mistakeIndices = Object.keys(mistakes).map(Number);
    
    if (mistakeIndices.length === 0) {
        content.innerHTML = `
            <div style="text-align:center; padding: 50px 20px;">
                <div style="font-size:48px; margin-bottom:20px;">🎉</div>
                <h2 style="color:#10B981;">Notebook Empty!</h2>
                <p style="color:#94A3B8;">You have no active mistakes. Keep smashing those Grand Tests!</p>
                <button onclick="window.renderFatmanMCQMenu()" style="margin-top:20px; background:#38BDF8; color:white; border:none; padding:10px 20px; border-radius:8px; font-weight:bold; cursor:pointer;">Back to Drills</button>
            </div>
        `;
        return;
    }
    
    let html = `
        <div style="max-width:800px; margin: 0 auto; position:relative;">
            <button onclick="window.renderFatmanMCQMenu()" style="position:absolute; top:0; left:0; background:#334155; color:white; border:none; padding:8px 12px; border-radius:8px; cursor:pointer;">← Back</button>
            <div style="text-align:center; margin-bottom: 20px; padding-top:10px;">
                <h2 style="color:#EF4444; margin-bottom:5px;">Mistake Notebook</h2>
                <p style="color:#94A3B8;">Get a question right 3 times in a row to banish it.</p>
            </div>
    `;
    
    mistakeIndices.forEach(idx => {
        const q = allMcqs[idx];
        if(!q) return;
        const streak = mistakes[idx];
        html += `
            <div style="background: #1E293B; margin-bottom: 20px; padding: 20px; border-radius: 12px; border: 1px solid #EF4444; position:relative;">
                <div style="position:absolute; top: 10px; right: 10px; font-size:12px; background:#EF4444; padding: 2px 8px; border-radius:10px; color:white; font-weight:bold;">Streak: ${streak}/3</div>
                <h3 style="margin-top:0; color:#F1F5F9; font-size: 16px; font-weight:600; padding-right:60px;">${q.question}</h3>
                <div style="display:flex; flex-direction:column; gap:10px; margin-top:15px;">
        `;
        q.options.forEach((opt, optidx) => {
            const isCorrect = (optidx === q.correct);
            // On correct answer, we wait 1 second then re-render to update the streak or remove it
            const clickLogic = `window.logFatmanMistake(${idx}, ${isCorrect}); this.parentElement.nextElementSibling.style.display='block'; this.style.background='${isCorrect ? '#10B981' : '#EF4444'}'; this.style.color='white'; if(${isCorrect}) setTimeout(window.renderFatmanMistakeNotebook, 1000);`;
            
            html += `
                <button onclick="${clickLogic}" style="padding: 12px; text-align: left; background: #334155; color: #CBD5E1; border: none; border-radius: 8px; cursor: pointer; transition: 0.2s;">
                    ${String.fromCharCode(65+optidx)}. ${opt}
                </button>
            `;
        });
        html += `
                </div>
                <div style="display:none; margin-top: 15px; padding: 15px; background: rgba(16, 185, 129, 0.1); border-left: 4px solid #10B981; color: #A7F3D0; font-size: 14px; border-radius: 0 8px 8px 0;">
                    <strong>Explanation:</strong> ${q.explanation}
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    content.innerHTML = html;
};
