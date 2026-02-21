const WebSocket = require('ws');
const server = new WebSocket.Server({ port: process.env.PORT || 8080 });

// Stocker les connexions par utilisateur
const clients = new Map();

server.on('connection', (ws) => {
    console.log('🔌 Nouvelle connexion');
    
    ws.on('message', (message) => {
        const data = JSON.parse(message);
        console.log('📩 Message reçu:', data);
        
        if (data.type === 'register') {
            clients.set(data.userId, ws);
            ws.userId = data.userId;
            console.log(`✅ Utilisateur ${data.userId} enregistré`);
        }
        
        else if (data.type === 'message') {
            const targetWs = clients.get(data.to);
            if (targetWs && targetWs.readyState === WebSocket.OPEN) {
                targetWs.send(JSON.stringify({
                    type: 'message',
                    from: data.from,
                    text: data.text,
                    timestamp: data.timestamp
                }));
            }
        }
    });
    
    ws.on('close', () => {
        if (ws.userId) {
            clients.delete(ws.userId);
            console.log(`🔌 Utilisateur ${ws.userId} déconnecté`);
        }
    });
});

console.log('🚀 Serveur WebSocket prêt');