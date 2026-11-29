let stompClient = null;

const chatLineElementId = "chatLine";
const roomIdElementId = "roomId";
const messageElementId = "message";
const FORBIDDEN_ROOM_ID = "1408";

const isForbiddenRoom = (roomId) => roomId === FORBIDDEN_ROOM_ID;

const setConnected = (connected) => {
    const connectBtn = document.getElementById("connect");
    const disconnectBtn = document.getElementById("disconnect");

    connectBtn.disabled = connected;
    disconnectBtn.disabled = !connected;
    const chatLine = document.getElementById(chatLineElementId);
    chatLine.hidden = !connected;

    const roomId = document.getElementById(roomIdElementId).value;
    updateInputState(roomId);
}

const updateInputState = (roomId) => {
    const messageInput = document.getElementById(messageElementId);
    const forbidden = isForbiddenRoom(roomId);
    messageInput.disabled = forbidden;
    messageInput.placeholder = forbidden
        ? "В комнату 1408 нельзя писать сообщения"
        : "type a message...";
}

const connect = () => {
    stompClient = Stomp.over(new SockJS('/gs-guide-websocket'));
    stompClient.connect({}, (frame) => {
     clearChat();
        setConnected(true);
        const userName = frame.headers["user-name"];
        const roomId = document.getElementById(roomIdElementId).value;
        console.log(`Connected to roomId: ${roomId} frame:${frame}`);
        const topicName = `/topic/response.${roomId}`;
        const topicNameUser = `/user/${userName}${topicName}`;
        stompClient.subscribe(topicName, (message) => showMessage(JSON.parse(message.body).messageStr));
        stompClient.subscribe(topicNameUser, (message) => showMessage(JSON.parse(message.body).messageStr));
    });
}
const clearChat = () => {
    document.getElementById(chatLineElementId).innerHTML = "";
}

const disconnect = () => {
    if (stompClient !== null) {
        stompClient.disconnect();
    }
    clearChat();
    setConnected(false);
    console.log("Disconnected");
}

const sendMsg = () => {
    const roomId = document.getElementById(roomIdElementId).value;
    if (isForbiddenRoom(roomId)) {
        alert(`В комнату ${roomId} нельзя отправлять сообщения. Она доступна только для просмотра.`);
        return;
    }
    const message = document.getElementById(messageElementId).value;
    stompClient.send(`/app/message.${roomId}`, {}, JSON.stringify({'messageStr': message}))
}

const showMessage = (message) => {
    const chatLine = document.getElementById(chatLineElementId);
    let newRow = chatLine.insertRow(-1);
    let newCell = newRow.insertCell(0);
    let newText = document.createTextNode(message);
    newCell.appendChild(newText);
}