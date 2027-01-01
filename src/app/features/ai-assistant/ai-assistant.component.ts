import { isPlatformBrowser } from '@angular/common';
import {
  Component,
  DestroyRef,
  ElementRef,
  inject,
  OnInit,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { AiReply, findReply, STARTER_QUESTIONS } from './ai-assistant.data';

export interface ChatMessage {
  role: 'user' | 'ai';
  text: string;
  reply?: AiReply;
}

@Component({
  imports: [FormsModule],
  selector: 'app-ai-assistant',
  styleUrl: './ai-assistant.component.css',
  templateUrl: './ai-assistant.component.html',
})
export class AiAssistantComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  private readonly bottom = viewChild<ElementRef<HTMLElement>>('bottom');
  private timer: ReturnType<typeof setTimeout> | undefined;

  readonly starters = STARTER_QUESTIONS;

  messages = signal<ChatMessage[]>([]);
  isThinking = signal(false);
  draft = '';

  ngOnInit(): void {
    this.destroyRef.onDestroy(() => clearTimeout(this.timer));

    // Question coming from the home page (?q=...)
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const q = params.get('q')?.trim();
      if (q) this.ask(q);
    });
  }

  send(): void {
    const text = this.draft.trim();
    if (!text) return;
    this.draft = '';
    this.ask(text);
  }

  ask(question: string): void {
    if (this.isThinking()) return;

    this.messages.update((m) => [...m, { role: 'user', text: question }]);
    this.isThinking.set(true);
    this.scrollToBottom();

    // Simulate the assistant "thinking" before it answers
    this.timer = setTimeout(
      () => {
        const reply = findReply(question);
        this.messages.update((m) => [...m, { role: 'ai', text: reply.text, reply }]);
        this.isThinking.set(false);
        this.scrollToBottom();
      },
      1400 + Math.random() * 600,
    );
  }

  isLastAi(index: number): boolean {
    return index === this.messages().length - 1 && !this.isThinking();
  }

  matchColor(match: number): string {
    return match >= 95 ? '#2c21be' : match >= 90 ? '#5b4fd0' : '#7d77d4';
  }

  private scrollToBottom(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    setTimeout(() => this.bottom()?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'end' }));
  }
}
