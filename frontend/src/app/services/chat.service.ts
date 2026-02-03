import { Injectable, signal } from '@angular/core';
import { Observable, tap, finalize } from 'rxjs';
import { ApiService } from './api.service';
import { ChatMessage, ChatRequest, ChatResponse } from '../models/message.model';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private messagesSignal = signal<ChatMessage[]>([]);
  private loadingSignal = signal<boolean>(false);

  readonly messages = this.messagesSignal.asReadonly();
  readonly isLoading = this.loadingSignal.asReadonly();

  constructor(private api: ApiService) {}

  sendMessage(content: string): Observable<ChatResponse> {
    // Add user message immediately
    const userMessage: ChatMessage = {
      id: this.generateId(),
      role: 'user',
      content,
      timestamp: new Date()
    };

    // Add loading indicator
    const loadingMessage: ChatMessage = {
      id: this.generateId(),
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      isLoading: true
    };

    this.messagesSignal.update(messages => [...messages, userMessage, loadingMessage]);
    this.loadingSignal.set(true);

    const request: ChatRequest = { message: content };

    return this.api.post<ChatResponse>('/chat', request).pipe(
      tap(response => {
        // Replace loading message with actual response
        this.messagesSignal.update(messages => {
          const filtered = messages.filter(m => !m.isLoading);
          return [...filtered, {
            id: this.generateId(),
            role: 'assistant',
            content: response.response,
            timestamp: new Date(),
            toolCalls: response.toolCalls
          }];
        });
      }),
      finalize(() => {
        this.loadingSignal.set(false);
        // Remove any remaining loading messages on error
        this.messagesSignal.update(messages => messages.filter(m => !m.isLoading));
      })
    );
  }

  clearHistory(): Observable<{ success: boolean }> {
    return this.api.delete<{ success: boolean }>('/chat/history').pipe(
      tap(() => {
        this.messagesSignal.set([]);
      })
    );
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2, 15);
  }
}
