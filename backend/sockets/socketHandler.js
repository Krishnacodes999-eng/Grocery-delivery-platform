module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    socket.on('joinOrderRoom', (orderId) => {
      socket.join(orderId);
      console.log(`📦 Socket [${socket.id}] joined order room: ${orderId}`);
    });

    socket.on('updateOrderStatus', ({ orderId, updatedStatus }) => {
      console.log(`📋 Order [${orderId}] status → ${updatedStatus}`);
      io.to(orderId).emit('orderStatusChanged', {
        orderId,
        status: updatedStatus,
        updatedAt: new Date(),
      });
    });

    socket.on('inventoryUpdate', (data) => {
      io.emit('stockChanged', data);
    });

    socket.on('disconnect', () => {
      console.log(`❌ Socket disconnected: ${socket.id}`);
    });
  });
};
