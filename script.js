document.addEventListener('DOMContentLoaded', () => {
    const tabButtons = document.querySelectorAll('.tablinks');
    const tabPanels = document.querySelectorAll('.tab-panel');
    const sendBtn = document.getElementById('sendBtn');
    const messageInput = document.getElementById('messageInput');
    const messageTab = document.getElementById('messageTab');

    function getCurrentTime() {
        const now = new Date();
        return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    function activateTab(tabId) {
        tabButtons.forEach(btn => btn.classList.remove('active'));
        tabPanels.forEach(panel => panel.classList.remove('active'));

        const targetButton = document.querySelector(`.tablinks[data-tab="${tabId}"]`);
        const targetPanel = document.getElementById(tabId);

        if (targetButton) targetButton.classList.add('active');
        if (targetPanel) targetPanel.classList.add('active');
    }

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            activateTab(button.getAttribute('data-tab'));
        });
    });

    const homeButton = document.querySelector('.button.active');
    if (homeButton) {
        homeButton.addEventListener('click', () => {
            const defaultTabId = homeButton.getAttribute('data-tab');
            if (defaultTabId) activateTab(defaultTabId);
        });
    }


    // helper to scroll after DOM paints
    function scrollToBottom() {
        requestAnimationFrame(() => {
           const lastMessage = messageTab.lastElementChild;
            if (lastMessage) {
            lastMessage.scrollIntoView({ behavior: "smooth", block: "end" });
            }
        });
    }

    function createUserBlock(message) {
        const chatDiv = document.createElement('div');
        chatDiv.className = 'chat';
        chatDiv.innerHTML = `
            <div class="chatopen">
                <p>${message}</p>
                <span class="user-timestamp">${getCurrentTime()}</span>
            </div>
            <div class="open"><i class="bi bi-person"></i></div>
        `;
        messageTab.appendChild(chatDiv);
        scrollToBottom();
    }

    function createBotBlock(reply) {
        const chatDiv = document.createElement('div');
        chatDiv.className = 'close';
        chatDiv.innerHTML = `
            <div class="robot"><i class="bi bi-robot"></i></div>
            <div class="chatreply">
                <p>${reply}</p>
                <span class="bot-timestamp">${getCurrentTime()}</span>
            </div>
        `;
        messageTab.appendChild(chatDiv);
        scrollToBottom();
    }

    function createTypingBlock() {
        const chatDiv = document.createElement('div');
        chatDiv.className = 'close typing';
        chatDiv.innerHTML = `
            <div class="robot"><i class="bi bi-robot"></i></div>
            <div class="chatreply">
                <p>Typing...</p>
            </div>
        `;
        messageTab.appendChild(chatDiv);
        scrollToBottom();
        return chatDiv;
    }

    async function sendMessage() {
        const message = messageInput.value.trim();
        if (!message) return;

        activateTab('messageTab');
        createUserBlock(message);
        messageInput.value = '';

        const typingBlock = createTypingBlock();

        try {
            const res = await fetch('http://localhost:5678/webhook-test/274d4c93-a8b7-4a60-acd7-0302073e3bf3', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ question: message })
            });
            const data = await res.json();
            typingBlock.remove();
            let formatted = (data.answer || "Sorry, I couldn't get an answer.")
            // ✅ Decode common HTML entities
            .replace(/&nbsp;/g, " ")
            .replace(/&amp;/g, "&")
            .replace(/&#8230;/g, "…")
            .replace(/&#9642;/g, "•")     // black square bullet
            .replace(/&#10146;/g, "➤")    // arrow bullet
            // ✅ Normalize newlines
            .replace(/\\n/g, "\n")
            .replace(/\r\n/g, "\n")
            .replace(/\r/g, "\n")
            // ✅ Collapse excessive spaces
            .replace(/\s\s+/g, " ")
            .trim();

            // ✅ Protect bullets and steps (mark their newlines so they don’t collapse)
            formatted = formatted
            .replace(/(\n)(?=\s*(Question:))/gi, "§KEEPQ§")     // before Question
            .replace(/(\n)(?=\s*(Answer:))/gi, "§KEEPA§")       // before Answer
            .replace(/(\n)(?=\s*(Description:))/gi, "§KEEPD§")  // before Description
            .replace(/(\n)(?=\s*Kindly note:)/gi, "§KEEPNOTE§") // before Kindly note
            .replace(/(\n)(?=\s*Password Reset Instructions)/gi, "§KEEPPRI§") // before Password Reset Instructions
            .replace(/(\n)(?=\s*Instructions)/gi, "§KEEPINST§") // before Instructions
            .replace(/(\n)(?=\s*[•➤])/g, "§KEEP§")        // before bullets
            .replace(/(\n)(?=\s*Step\s*\d+:)/gi, "§KEEP§") // before steps
            .replace(/(\n)(?=\s*<img\b)/gi, "§BR_IMG§");   // before HTML images

            // ✅ Turn all other newlines into spaces (fix inline breaks)
            formatted = formatted.replace(/\n+/g, " ");

            // ✅ Restore bullets as <li>
            formatted = formatted.replace(/§KEEP§\s*[•➤]\s*(.+?)(?=(§KEEP§|$))/g, "<li>$1</li>");

            // ✅ Wrap <li> groups in <ul>
            if (formatted.includes("<li>")) {
            formatted = formatted.replace(/(<li>[\s\S]+<\/li>)/g, "<ul>$1</ul>");
            }

            // ✅ Restore steps with <br> + bold
            formatted = formatted.replace(/§KEEP§\s*(Step\s*\d+:)/gi, "<br><strong>$1</strong>");

            // ✅ Restore Question/Answer/Description with line breaks
            formatted = formatted
            .replace(/§KEEPQ§\s*(Question:)/gi, "<br><strong>$1</strong>")
            .replace(/§KEEPA§\s*(Answer:)/gi, "<br><strong>$1</strong>")
            .replace(/§KEEPD§\s*(Description:)/gi, "<br><strong>$1</strong>");

            // ✅ Restore Kindly note/Password Reset Instructions/Instructions with line breaks
            formatted = formatted
            .replace(/§KEEPNOTE§\s*(Kindly note:)/gi, "<br><strong>$1</strong>")
            .replace(/§KEEPPRI§\s*(Password Reset Instructions)/gi, "<br><strong>$1</strong>")
            .replace(/§KEEPINST§\s*(Instructions)/gi, "<br><strong>$1</strong>");

            // ✅ Clean up markers
            formatted = formatted
            .replace(/§KEEP§/g, "<br>")
            .replace(/§BR_IMG§/g, "<br>");

            // ✅ Final fallback: if anything else remains with \n, make them <br>
            formatted = formatted.replace(/\n/g, "<br>");

            createBotBlock(formatted);


        } catch (err) {
            typingBlock.remove();
            createBotBlock("Sorry, there was an error contacting the server.");
            console.error(err);
        }
    }

    sendBtn.addEventListener('click', e => {
        e.preventDefault();
        sendMessage();
    });

    messageInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
            e.preventDefault();
            sendMessage();
        }
    });
});
