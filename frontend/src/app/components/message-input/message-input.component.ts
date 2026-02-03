import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-message-input',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './message-input.component.html'
})
export class MessageInputComponent {
  @Input() isLoading = false;
  @Output() sendMessage = new EventEmitter<string>();

  message = '';

  onSubmit(): void {
    if (this.message.trim() && !this.isLoading) {
      this.sendMessage.emit(this.message.trim());
      this.message = '';
    }
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.onSubmit();
    }
  }
}
