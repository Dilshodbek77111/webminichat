const socket = io('http://localhost:4000');

const registerDiv = document.getElementById('register');
const chatDiv = document.getElementById('chat');
const usernameInput = document.getElementById('username');
const registerBtn = document.getElementById('registerBtn');
const userList = document.getElementById('userList');
const welcome = document.getElementById('welcome');
const chatWith = document.getElementById('chatWith');
const messagesDiv = document.getElementById('messages');
const msgInput = document.getElementById('msgInput');
const sendBtn = document.getElementById('sendBtn');

let currentUser = null;
let selectedUser = null;

registerBtn.onclick = () => {
    const username = usernameInput.value.trim();
    if (!username) return alert('Ismingizni kiriting!');
    currentUser = username;
    socket.emit('register', username);
    registerDiv.style.display = 'none';
    chatDiv.style.display = 'block';
    welcome.textContent = `Xush kelibsiz, ${username}!`;
};

socket.on('users', (users) => {
    userList.innerHTML = '';
    users.forEach(user => {
        if (user !== currentUser) {
            const li = document.createElement('li');
            li.textContent = user;
            li.style.cursor = 'pointer';
            li.onclick = () => {
                selectedUser = user;
                chatWith.textContent = `${user} bilan suhbat`
            };
            userList.appendChild(li);
        }
    });
});

sendBtn.onclick = () => {
    if (!selectedUser) return alert('Avval foydalanuvchini tanlang!');
    const msg = msgInput.value.trim();
    if (!msg) return;
    socket.emit('private_message', { to: selectedUser, message: msg });
    msgInput.value = '';
};

socket.on('private_message', ({ from, message }) => {
  const msg = document.createElement('div');
  msg.textContent = `${from}: ${message}`;
  messagesDiv.appendChild(msg);
});