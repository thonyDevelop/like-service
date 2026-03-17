import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({
  namespace: '/likes',
  cors: { origin: '*' },
})
export class LikesGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  handleConnection() {
    // opcional: log de conexión
  }

  handleDisconnect() {
    // opcional: log de desconexión
  }

  emitLikeUpdated(postId: string, likesCount: number) {
    this.server.emit('like.updated', { postId, likesCount });
  }
}
