document.addEventListener('DOMContentLoaded', () => {
    const tabButtons = document.querySelectorAll('.tablinks');
    const tabPanels = document.querySelectorAll('.tab-panel');
    const sendBtn = document.getElementById('sendBtn');
    const messageInput = document.getElementById('messageInput');
    const messageTab = document.getElementById('messageTab');
    const chatOpen = document.querySelector('.chatopen');
    const chatReply = document.querySelector('.chatreply');

    const botResponses = [
        "I'm a bot, but I'm here to help!",
        "Can you explain that a bit more?",
        "Thanks for your message!",
        "Let's figure this out together."
    ];

    // ✅ Helper to format timestamp
    function getCurrentTime() {
        const now = new Date();
        return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    // ✅ Tab activation logic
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
            const tabId = button.getAttribute('data-tab');
            activateTab(tabId);
        });
    });

    const homeButton = document.querySelector('.button.active');
    if (homeButton) {
        homeButton.addEventListener('click', () => {
            const defaultTabId = homeButton.getAttribute('data-tab');
            if (defaultTabId) activateTab(defaultTabId);
        });
    }

    // ✅ Add message bubble with timestamp
    function createUserBlock(message) {
        const chatDiv = document.createElement('div');
        chatDiv.className = 'chat';

        const chatOpen = document.createElement('div');
        chatOpen.className = 'chatopen';
        chatOpen.innerHTML = `<p>${message}</p><span class="user-timestamp">${getCurrentTime()}</span>`;

        const openIcon = document.createElement('div');
        openIcon.className = 'open';
        openIcon.innerHTML = '<i class="bi bi-person"></i>';

        chatDiv.appendChild(chatOpen);
        chatDiv.appendChild(openIcon);
        messageTab.appendChild(chatDiv);
    }

    function createBotBlock(reply) {
        const closeDiv = document.createElement('div');
        closeDiv.className = 'close';

        const robotIcon = document.createElement('div');
        robotIcon.className = 'robot';
        robotIcon.innerHTML = '<i class="bi bi-robot"></i>';

        const chatReply = document.createElement('div');
        chatReply.className = 'chatreply';
        chatReply.innerHTML = `<p>${reply}</p><span class="bot-timestamp">${getCurrentTime()}</span>`;

        closeDiv.appendChild(robotIcon);
        closeDiv.appendChild(chatReply);
        messageTab.appendChild(closeDiv);
    }


    // ✅ Send logic
    function sendMessage() {
        const message = messageInput.value.trim();
        if (message === '') return;

        activateTab('messageTab');
        createUserBlock(message, true); // User message
        messageInput.value = '';

        setTimeout(() => {
            const randomResponse = botResponses[Math.floor(Math.random() * botResponses.length)];
            createBotBlock(randomResponse); // Bot reply
        }, 1000);
    }

    // ✅ Button click
    sendBtn.addEventListener('click', (e) => {
        e.preventDefault();
        sendMessage();
    });

    // ✅ Press Enter to send
    messageInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            sendMessage();
        }
    });
});
