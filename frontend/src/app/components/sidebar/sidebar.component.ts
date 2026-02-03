import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { ChatService } from '../../services/chat.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sidebar.component.html'
})
export class SidebarComponent {
  constructor(
    public authService: AuthService,
    private chatService: ChatService
  ) {}

  newChat(): void {
    this.chatService.clearHistory().subscribe();
  }

  logout(): void {
    this.authService.logout().subscribe();
  }
}
