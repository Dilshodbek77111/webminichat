const dotenv = require('dotenv');
dotenv.config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*'
    }
});

app.get('/', (req, res) => {
    res.send('webSocket.io connected');
});

let users = {};
let sockets = {};

io.on('connection', (socket) => {
    console.log("Yangi foydalanuvchi ulandi:", socket.id);

    socket.on('register', (username) => {
        users[username] = socket.id;
        sockets[socket.id] = username;

        console.log(`${username}: ulandi`);
        io.emit('users', Object.keys(users))
    });

    socket.on('private_message', ({ to, message }) => {
        const targetId = users[to];
        const from = sockets[socket.id]
        if (targetId) {
            io.to(targetId).emit("private_message", { from, message });
            io.to(socket.id).emit("private_message", { from, message });
        }
    });

    socket.on('disconnect', () => {
        const username = sockets[socket.id];
        delete users[username];
        delete sockets[socket.id];
        io.emit('users', Object.keys(users));
        console.log(`${username} chiqib ketdi.`);
    })

})

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server is running on ${PORT}-port`);
})