import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';
import { MessageListComponent } from '../../components/message-list/message-list.component';
import { MessageInputComponent } from '../../components/message-input/message-input.component';
import { ChatService } from '../../services/chat.service';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, SidebarComponent, MessageListComponent, MessageInputComponent],
  templateUrl: './chat.component.html'
})
export class ChatComponent {
  constructor(public chatService: ChatService) {}

  onSendMessage(message: string): void {
    this.chatService.sendMessage(message).subscribe({
      error: (err) => console.error('Failed to send message:', err)
    });
  }
}
